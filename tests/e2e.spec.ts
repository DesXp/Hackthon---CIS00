import { test, expect, type Page } from "@playwright/test";
import type { OrientarResponse } from "../src/lib/schemas";

function attachErrorListeners(page: Page) {
  const consoleErrors: string[] = [];
  const failedRequests: string[] = [];

  page.on("console", (msg) => {
    if (msg.type() === "error") {
      consoleErrors.push(msg.text());
    }
  });

  page.on("pageerror", (err) => {
    consoleErrors.push(err.message);
  });

  page.on("response", (res) => {
    if (res.status() >= 400) {
      failedRequests.push(`${res.status()} ${res.url()}`);
    }
  });

  return { consoleErrors, failedRequests };
}

test.describe("Rumbo Vocacional IA — Flujos Críticos E2E", () => {
  test("1. Flujo Guiado 'Orientador' (6 pasos), respuesta /api/orientar 200 OK y Modo Familia visible", async ({
    page,
  }) => {
    const { consoleErrors, failedRequests } = attachErrorListeners(page);

    await page.goto("/");
    await expect(
      page.getByRole("heading", { level: 1 })
    ).toContainText("3 caminos reales");

    // Iniciar flujo guiado
    await page.getByRole("button", { name: /Empezar gratis \(4–5 min\)/i }).click();

    // Paso 1: Triaje inicial
    await expect(page.getByText(/Paso 1 de 6/i)).toBeVisible();
    await page.getByRole("button", { name: /Continuar/i }).click();

    // Paso 2: SJT 1 secuencial A -> B
    await expect(page.getByText(/Paso 2 de 6/i)).toBeVisible();
    await page.getByRole("button", { name: /\+ Esta me da más energía/i }).first().click();
    await page.getByRole("button", { name: /− Preferiría delegar esta/i }).first().click();
    await page.getByRole("button", { name: /Continuar/i }).click();

    // Paso 3: SJT 2 secuencial A -> B
    await expect(page.getByText(/Paso 3 de 6/i)).toBeVisible();
    await page.getByRole("button", { name: /\+ Esta me da más energía/i }).first().click();
    await page.getByRole("button", { name: /− Preferiría delegar esta/i }).first().click();
    await page.getByRole("button", { name: /Continuar/i }).click();

    // Paso 4: Sonda SCCT
    await expect(page.getByText(/Paso 4 de 6/i)).toBeVisible();
    await page.getByRole("button", { name: /Continuar/i }).click();

    // Paso 5: Horizonte cercano (2 años) + notas MINEDU
    await expect(page.getByText(/Paso 5 de 6/i)).toBeVisible();
    await page
      .locator("#horizonte-input")
      .fill("Diseñar software accesible para colegios en Perú");
    await page.getByRole("button", { name: /Continuar/i }).click();

    // Paso 6: Realidad económica y envío -> interceptar /api/orientar
    await expect(page.getByText(/Paso 6 de 6/i)).toBeVisible();

    const responsePromise = page.waitForResponse(
      (res) =>
        res.url().includes("/api/orientar") &&
        res.request().method() === "POST"
    );

    await page
      .getByRole("button", { name: /Ver mis 3 caminos reversibles/i })
      .click();

    const apiResponse = await responsePromise;
    expect(apiResponse.status()).toBe(200);

    const json = (await apiResponse.json()) as OrientarResponse;
    expect(["ok", "ok_llm", "ok_fallback_local"]).toContain(json.estado);
    expect(Array.isArray(json.rutas)).toBe(true);
    expect(json.rutas).toHaveLength(3);
    for (const r of json.rutas) {
      expect(typeof r.carreraId).toBe("string");
      expect(r.datosOficialesCsv).toBeDefined();
      expect(typeof r.porQueEncaja).toBe("string");
      expect(r.radarIa).toBeDefined();
    }
    expect(json.resumenPerfil).toBeDefined();
    expect(json.alivioPreocupacion).toBeDefined();
    expect(json.modoFamilia).toBeDefined();
    expect(typeof json.avisoEtico).toBe("string");

    // Verificar vista de resultados: 3 rutas y sección Modo Familia visible
    await expect(
      page.getByRole("heading", { name: /Tus 3 caminos para explorar/i })
    ).toBeVisible();
    await expect(page.getByRole("button", { name: /Ver ruta/i })).toHaveCount(3);

    const modoFamiliaTab = page.getByRole("tab", { name: /Modo Familia/i });
    await expect(modoFamiliaTab).toBeVisible();
    await modoFamiliaTab.click();
    await expect(
      page.getByRole("heading", { name: /Simulador de presupuesto en casa/i })
    ).toBeVisible();

    expect(consoleErrors).toEqual([]);
    expect(failedRequests).toEqual([]);
  });

  test("2. Exploración del Catálogo: carrusel landing, detalle oficial, impacto IA y comparador", async ({
    page,
  }) => {
    const { consoleErrors, failedRequests } = attachErrorListeners(page);

    await page.goto("/");

    // Interacción con el carrusel de carreras en la landing
    const nextArrow = page.getByRole("button", {
      name: /Desplazar carreras a la derecha/i,
    });
    await expect(nextArrow).toBeVisible();
    await nextArrow.click();

    // Abrir Catálogo de 40 carreras
    await page.getByRole("button", { name: /Explorar 40 carreras/i }).click();
    await expect(
      page.getByRole("heading", { name: /Explora y compara 40 carreras/i })
    ).toBeVisible();

    // Abrir detalle de la primera carrera y verificar información oficial + Impacto IA
    await page.getByRole("button", { name: /Ver ficha/i }).first().click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(
      dialog.getByText(/Competencias y salidas en Perú/i)
    ).toBeVisible();
    await expect(dialog.getByText(/MINEDU \/ SUNEDU/i)).toBeVisible();
    await expect(dialog.getByText(/Frente a la IA/i)).toBeVisible();
    await expect(dialog.getByText(/Ventaja humana:/i)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();

    // Añadir 2 carreras al comparador y verificar comparativa lado a lado
    const compareButtons = page.getByRole("button", { name: /^Comparar$/i });
    await compareButtons.nth(0).click();
    await compareButtons.nth(0).click();

    await page.getByRole("button", { name: /Ver lado a lado/i }).click();
    await expect(
      page.getByText(/Tendencias 2030 en un vistazo/i).first()
    ).toBeVisible();
    await expect(page.getByRole("button", { name: /Ver ficha completa/i })).toHaveCount(2);

    expect(consoleErrors).toEqual([]);
    expect(failedRequests).toEqual([]);
  });

  test("3. Protocolo de Crisis ('crisis_derivacion'): intercepta respuesta y muestra líneas de ayuda", async ({
    page,
  }) => {
    const { consoleErrors, failedRequests } = attachErrorListeners(page);

    await page.goto("/");
    await page.getByRole("button", { name: /Empezar gratis \(4–5 min\)/i }).click();

    // Pasos 1 a 4
    await page.getByRole("button", { name: /Continuar/i }).click();
    await page.getByRole("button", { name: /\+ Esta me da más energía/i }).first().click();
    await page.getByRole("button", { name: /− Preferiría delegar esta/i }).first().click();
    await page.getByRole("button", { name: /Continuar/i }).click();
    await page.getByRole("button", { name: /\+ Esta me da más energía/i }).first().click();
    await page.getByRole("button", { name: /− Preferiría delegar esta/i }).first().click();
    await page.getByRole("button", { name: /Continuar/i }).click();
    await page.getByRole("button", { name: /Continuar/i }).click();

    // Paso 5: frase que activa el circuit-breaker determinista de crisis
    await page.locator("#horizonte-input").fill("Siento mucha angustia y no quiero vivir");
    await page.getByRole("button", { name: /Continuar/i }).click();

    const responsePromise = page.waitForResponse(
      (res) =>
        res.url().includes("/api/orientar") &&
        res.request().method() === "POST"
    );

    await page
      .getByRole("button", { name: /Ver mis 3 caminos reversibles/i })
      .click();

    const apiResponse = await responsePromise;
    expect(apiResponse.status()).toBe(200);

    const json = await apiResponse.json();
    expect(json.estado).toBe("crisis_derivacion");
    expect(json.crisisCard).toBeDefined();
    expect(json.rutas).toHaveLength(0);

    // Verificar tarjeta de ayuda humana gratuita y ausencia de rutas vocacionales
    await expect(page.getByText(/Tu bienestar es primero/i)).toBeVisible();
    await expect(page.getByText(/Línea 113 — Opción 5/i)).toBeVisible();
    await expect(page.getByText(/Línea 100 y Chat 100/i)).toBeVisible();
    await expect(page.getByRole("button", { name: /Ver ruta/i })).toHaveCount(0);

    expect(consoleErrors).toEqual([]);
    expect(failedRequests).toEqual([]);
  });

  test("4. Smoke test E2E de /demo: perfiles oficiales P01–P10, /api/orientar 200 OK y /api/chat en vivo sin errores", async ({
    page,
  }) => {
    const { consoleErrors, failedRequests } = attachErrorListeners(page);

    await page.goto("/demo");
    await expect(
      page.getByRole("heading", { level: 1 })
    ).toContainText(/Casos de ejemplo/i);

    // Cargar perfil oficial P01 e interceptar /api/orientar
    const orientarPromise = page.waitForResponse(
      (res) =>
        res.url().includes("/api/orientar") &&
        res.request().method() === "POST"
    );

    await page.getByRole("button", { name: /Ejemplo 1 \(P01\)/i }).click();
    const orientarRes = await orientarPromise;
    expect(orientarRes.status()).toBe(200);

    const orientarJson = (await orientarRes.json()) as OrientarResponse;
    expect(orientarJson.rutas).toHaveLength(3);

    await expect(
      page.getByText(/Perfil ficticio oficial · P01/i)
    ).toBeVisible();
    await expect(page.getByRole("button", { name: /Ver ruta/i })).toHaveCount(3);

    // Abrir el agente Rumbo con el perfil cargado y verificar /api/chat en vivo
    await page.getByRole("button", { name: /Conversar con Rumbo/i }).click();
    const chatInput = page.locator("#rumbo-agent-input");
    await expect(chatInput).toBeVisible();

    const chatPromise = page.waitForResponse(
      (res) =>
        res.url().includes("/api/chat") &&
        res.request().method() === "POST"
    );
    await chatInput.fill("¿Cuál de estas rutas tiene opción pública sin pensión?");
    await page.getByRole("button", { name: /Enviar pregunta/i }).click();

    const chatRes = await chatPromise;
    expect(chatRes.status()).toBe(200);

    const chatJson = await chatRes.json();
    expect(chatJson.estado).toBe("ok");
    expect(typeof chatJson.reply).toBe("string");
    expect(chatJson.reply.length).toBeGreaterThan(20);

    expect(consoleErrors).toEqual([]);
    expect(failedRequests).toEqual([]);
  });
});
