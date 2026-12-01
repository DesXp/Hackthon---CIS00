param(
  [switch]$DiffOnly,
  [ValidateSet("low", "medium", "high")]
  [string]$Effort = "medium",
  [string]$Model = "",
  [string]$OutFile = ""
)

$ErrorActionPreference = "Stop"

$schemaPath = Join-Path $PSScriptRoot "agy-ui-audit.schema.json"
if (-not (Test-Path $schemaPath)) {
  Write-Error "No se encontró el esquema JSON en $schemaPath"
  exit 1
}

if (-not (Get-Command agy -ErrorAction SilentlyContinue)) {
  Write-Error "No se encontró el binario 'agy' en PATH. Instala o configura Antigravity CLI primero."
  exit 1
}

$targetList = @("src/app", "src/components")
if ($DiffOnly) {
  $gitStatus = git status --porcelain -- src/app src/components 2>$null
  $changed = @()
  foreach ($line in $gitStatus) {
    if ($line.Length -gt 3) {
      $candidate = $line.Substring(3).Trim().Trim('"')
      if ($candidate -match '\.(tsx|css)$' -and (Test-Path $candidate)) {
        $changed += $candidate
      }
    }
  }
  if ($changed.Count -eq 0) {
    Write-Host "✅ Sin cambios UI pendientes en src/app ni src/components. Nada que auditar." -ForegroundColor Green
    exit 0
  }
  $targetList = $changed
}

$targetsText = ($targetList -join ", ")
$prompt = @"
Audita de forma estricta y concisa la calidad UI/UX de los siguientes archivos de Rumbo Vocacional IA: $targetsText.
Contrastalos contra DESIGN.md, docs/UI-REQUIREMENTS.md y docs/UI-GOVERNANCE.md.
Verifica únicamente defectos reales en código (cero falsos positivos):
1. Accesibilidad WCAG 2.1 AA (contraste >=4.5:1 en botones y texto, labels/aria-label, foco visible, zonas táctiles >=44px).
2. Responsive mobile-first (360px/768px/1280px, opciones de sesión y 'Borrar sesión' disponibles en móvil).
3. Tipografía (cuerpo >=16px, nada <12px, tabular-nums en soles S/).
4. Cero jerga técnica en UI pública (sin Zero-PII, Motor determinista, Catálogo CSV ni rutas internas).
5. Integridad de navegación, orden de secciones del Landing y ausencia de solapamientos.
Establece pass=true solo si p0_count es 0. Responde estrictamente con el JSON solicitado por el esquema.
"@

$agyArgs = @(
  "--print", $prompt,
  "--mode", "plan",
  "--effort", $Effort,
  "--output-format", "json",
  "--json-schema", $schemaPath,
  "--disable-slash-commands"
)

if ($Model -ne "") {
  $agyArgs += @("--model", $Model)
}

Write-Host "🔎 Ejecutando auditoría UI/UX headless con agy CLI ($targetsText)..." -ForegroundColor Cyan
$rawOutput = & agy @agyArgs
$exitCode = $LASTEXITCODE

if ($exitCode -ne 0) {
  Write-Error "agy CLI falló con código $exitCode.`n$rawOutput"
  exit $exitCode
}

$jsonText = ($rawOutput -join "`n").Trim()
if ($OutFile -ne "") {
  Set-Content -Path $OutFile -Value $jsonText -Encoding UTF8
  Write-Host "💾 Reporte JSON guardado en $OutFile" -ForegroundColor DarkCyan
}

try {
  $parsed = $jsonText | ConvertFrom-Json
  $report = if ($null -ne $parsed.structured_output) {
    $parsed.structured_output
  } elseif ($null -ne $parsed.result -and ($parsed.result -is [string])) {
    $parsed.result | ConvertFrom-Json
  } else {
    $parsed
  }
} catch {
  Write-Host $jsonText
  Write-Error "No se pudo parsear el JSON devuelto por agy CLI."
  exit 1
}

Write-Host ""
Write-Host ("📊 Score UI/UX: {0}/20 | P0: {1} | P1: {2} | Pass: {3}" -f $report.audit_score_over_20, $report.p0_count, $report.p1_count, $report.pass) -ForegroundColor $(if ($report.pass) { "Green" } else { "Red" })
Write-Host "📝 $($report.summary)"

if ($report.findings -and $report.findings.Count -gt 0) {
  Write-Host ""
  $report.findings | Select-Object severity, category, file, line, issue | Format-Table -AutoSize
}

if (-not $report.pass -or $report.p0_count -gt 0) {
  exit 1
}
exit 0
