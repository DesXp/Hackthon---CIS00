import { test, expect, type Page } from "@playwright/test";

const VIEWPORTS = [
  { name: "mobile-360", width: 360, height: 800 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "desktop-1280", width: 1280, height: 800 },
] as const;

async function assertNoHorizontalOverflow(page: Page, contextLabel: string) {
  const metrics = await page.evaluate(() => {
    const cw = document.documentElement.clientWidth;
    const sw = document.documentElement.scrollWidth;
    let culprit = "";
    if (sw > cw + 1) {
      const els = Array.from(document.querySelectorAll("*"));
      for (const el of els) {
        const rect = el.getBoundingClientRect();
        if (rect.right > cw + 2 && rect.width > 0 && rect.height > 0) {
          culprit = `<${el.tagName.toLowerCase()} class="${String(el.className).slice(0, 60)}" right=${Math.round(rect.right)} text="${(el.textContent || "").trim().slice(0, 40)}">`;
          break;
        }
      }
    }
    return { scrollWidth: sw, clientWidth: cw, culprit };
  });
  expect(
    metrics.scrollWidth,
    `Desborde horizontal en ${contextLabel}: scrollWidth=${metrics.scrollWidth} > clientWidth=${metrics.clientWidth} | culpable: ${metrics.culprit}`
  ).toBeLessThanOrEqual(metrics.clientWidth + 1);
}

async function assertNoCardOverlap(
  page: Page,
  selector: string,
  contextLabel: string
) {
  const boxes = await page.evaluate((sel) => {
    const els = Array.from(document.querySelectorAll(sel)).slice(0, 12);
    const out: { index: number; x: number; y: number; width: number; height: number }[] = [];
    els.forEach((el, index) => {
      const style = window.getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden") return;
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        out.push({
          index,
          x: rect.x,
          y: rect.y,
          width: rect.width,
          height: rect.height,
        });
      }
    });
    return out;
  }, selector);

  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i];
      const b = boxes[j];
      const overlapX = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
      const overlapY = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
      expect(
        overlapX > 2 && overlapY > 2,
        `Solapamiento detectado en ${contextLabel} entre tarjeta #${a.index} y #${b.index} (overlapX=${Math.round(overlapX)}px, overlapY=${Math.round(overlapY)}px)`
      ).toBe(false);
    }
  }
}

async function assertNavbarAndFooterVisible(page: Page, contextLabel: string) {
  const header = page.locator("header").first();
  const footer = page.locator("footer").first();
  await expect(header, `Header faltante en ${contextLabel}`).toBeVisible();
  await expect(footer, `Footer faltante en ${contextLabel}`).toBeVisible();
}

test.describe("Auditoría Global de Layout, Solapamiento y Consistencia UI", () => {
  test("Chat de Rumbo: consulta libre, ideas de inicio y aviso de privacidad comprensible", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript(() => {
      type SpeechResult = { results: ArrayLike<ArrayLike<{ transcript: string }>> };
      type FakeRecognition = {
        onresult: ((event: SpeechResult) => void) | null;
        onerror: ((event: { error: string }) => void) | null;
        onend: (() => void) | null;
      };
      const target = window as unknown as {
        SpeechRecognition?: new () => FakeRecognition & { start: () => void; stop: () => void };
        webkitSpeechRecognition?: new () => FakeRecognition & { start: () => void; stop: () => void };
        __rumboFakeRecognition?: FakeRecognition;
      };
      class FakeSpeechRecognition implements FakeRecognition {
        onresult: FakeRecognition["onresult"] = null;
        onerror: FakeRecognition["onerror"] = null;
        onend: FakeRecognition["onend"] = null;
        start() { target.__rumboFakeRecognition = this; }
        stop() { this.onend?.(); }
      }
      target.SpeechRecognition = FakeSpeechRecognition;
      target.webkitSpeechRecognition = FakeSpeechRecognition;
    });
    const response = await page.goto("/");
    expect(response?.headers()["permissions-policy"]).toContain("microphone=(self)");
    await page.getByRole("button", { name: "Abrir Agente IA Rumbo" }).click();
    await expect(page.getByRole("complementary", { name: "Agente Orientador IA Rumbo" })).toBeVisible();
    await expect(page.getByRole("region", { name: "Ideas para iniciar una consulta" })).toBeVisible();
    await expect(page.getByRole("button", { name: /No sé qué estudiar/i })).toBeVisible();
    await expect(page.getByRole("button", { name: "Dictar por voz" })).toBeVisible();
    await expect(page.getByLabel("Pregúntale a Rumbo")).toBeEnabled();

    await page.getByRole("button", { name: "Hablar con Rumbo" }).click();
    await expect(page.getByText("Escuchando tu consulta...")).toBeVisible();
    await page.evaluate(() => {
      const target = window as unknown as {
        __rumboFakeRecognition?: {
          onresult?: (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
          onend?: () => void;
        };
      };
      target.__rumboFakeRecognition?.onresult?.({
        results: [[{ transcript: "Quiero explorar carreras de tecnología" }]],
      });
      target.__rumboFakeRecognition?.onend?.();
    });
    await expect(page.getByLabel("Pregúntale a Rumbo")).toHaveValue(
      "Quiero explorar carreras de tecnología"
    );
    await page.getByRole("button", { name: "Hablar con Rumbo" }).click();
    await page.evaluate(() => {
      const target = window as unknown as {
        __rumboFakeRecognition?: { onerror?: (event: { error: string }) => void };
      };
      target.__rumboFakeRecognition?.onerror?.({ error: "not-allowed" });
    });
    await expect(page.getByText(/Permite el micrófono para este sitio/i)).toBeVisible();

    await page.getByRole("button", { name: "Privacidad y uso del chat" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page.getByText(/No escribas tu nombre, DNI, colegio/i)).toBeVisible();
    await expect(page.getByRole("link", { name: /TUNI\.PE/i })).toBeVisible();
    await page.getByRole("button", { name: "Entendido" }).click();
    await expect(page.getByRole("dialog")).toBeHidden();
  });

  test("Navegación del landing: orden coherente, estados activos, evidencia y FAQ accesibles en escritorio y móvil", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    await expect(page.getByRole("heading", { name: /¿Cómo construimos estas rutas\?/i })).toBeAttached();
    await expect(page.locator("#preguntas-frecuentes details")).toHaveCount(4);
    await expect(page.locator("body")).not.toContainText("docs/evidencia-investigacion.md");

    // Verificar orden visual correcto: Hero (#inicio) -> Cómo funciona -> Familias -> Evidencia
    const sectionOrder = await page.evaluate(() => {
      const ids = ["inicio", "como-funciona", "para-familias", "evidencia"];
      return ids.map((id) => {
        const el = document.getElementById(id);
        return el ? Math.round(el.getBoundingClientRect().top + window.scrollY) : -1;
      });
    });
    expect(sectionOrder[0]).toBeGreaterThanOrEqual(0);
    expect(sectionOrder[1]).toBeGreaterThan(sectionOrder[0]);
    expect(sectionOrder[2]).toBeGreaterThan(sectionOrder[1]);
    expect(sectionOrder[3]).toBeGreaterThan(sectionOrder[2]);

    // Verificar navbar consistente: sin botón duplicado "Orientador" y Catálogo después de Modo Familia
    const header = page.locator("header").first();
    await expect(header.getByRole("button", { name: /^Orientador$/i })).toHaveCount(0);
    const familyBox = await header.getByRole("button", { name: /^Modo Familia$/i }).boundingBox();
    const catalogBox = await header.getByRole("button", { name: /Catálogo \(40\)/i }).boundingBox();
    expect(familyBox).not.toBeNull();
    expect(catalogBox).not.toBeNull();
    expect(catalogBox!.x).toBeGreaterThan(familyBox!.x);

    // Estado activo inicial en Inicio
    await expect(header.getByRole("button", { name: /^Inicio$/i })).toHaveAttribute("aria-current", "location");

    // Ir a Estudios y FAQ desde el navbar (mantiene estado activo claro)
    await header.getByRole("button", { name: /^Estudios y FAQ$/i }).click();
    await expect(page).toHaveURL(/#evidencia$/);
    await expect(header.getByRole("button", { name: /^Estudios y FAQ$/i })).toHaveAttribute("aria-current", "location");

    // Ir a Catálogo: los mismos enlaces permanecen visibles (nada desaparece) y Catálogo queda activo
    await header.getByRole("button", { name: /Catálogo \(40\)/i }).click();
    await expect(page.locator("#explorador-carreras")).toBeVisible();
    await expect(header.getByRole("button", { name: /Catálogo \(40\)/i })).toHaveAttribute("aria-current", "page");
    await expect(header.getByRole("button", { name: /^Estudios y FAQ$/i })).toBeVisible();
    await expect(header.getByRole("button", { name: /^Modo Familia$/i })).toBeVisible();

    // Volver a Modo Familia desde Catálogo mantiene el distintivo activo
    await header.getByRole("button", { name: /^Modo Familia$/i }).click();
    await expect(page).toHaveURL(/#para-familias$/);
    await expect(header.getByRole("button", { name: /^Modo Familia$/i })).toHaveAttribute("aria-current", "location");

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await page.getByRole("button", { name: /Abrir menú de navegación/i }).click();
    await expect(page.getByRole("button", { name: /Borrar sesión/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /Recuperar con código/i })).toBeVisible();
    await page.getByRole("button", { name: /^Preguntas frecuentes$/i }).click();
    await expect(page).toHaveURL(/#preguntas-frecuentes$/);
  });

  test("1. Landing y Catálogo (40 carreras + Comparador): 0 desborde y 0 solapamiento en 360px, 768px y 1280px", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (m) => {
      if (m.type() === "error") consoleErrors.push(m.text());
    });
    page.on("pageerror", (e) => consoleErrors.push(e.message));

    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/");
      await assertNavbarAndFooterVisible(page, `Landing ${vp.name}`);
      await assertNoHorizontalOverflow(page, `Landing ${vp.name}`);

      // Ir al Catálogo
      const catalogBtn = page
        .getByRole("button", { name: /Catálogo/i })
        .first();
      if (await catalogBtn.isVisible()) {
        await catalogBtn.click();
      } else {
        await page.getByRole("button", { name: /Abrir menú de navegación/i }).click();
        await page.getByRole("button", { name: /Catálogo/i }).first().click();
      }

      await expect(page.locator("#explorador-carreras")).toBeVisible();
      await assertNavbarAndFooterVisible(page, `Catálogo ${vp.name}`);
      await assertNoHorizontalOverflow(page, `Catálogo ${vp.name}`);
      await assertNoCardOverlap(
        page,
        "#explorador-carreras article",
        `Catálogo cards ${vp.name}`
      );
    }

    expect(consoleErrors).toEqual([]);
  });

  test("2. Orientador (Pasos 1-6, barra superior clicable) y Resultados (4 pestañas): 0 solapamiento y 0 desborde", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (m) => {
      if (m.type() === "error") consoleErrors.push(m.text());
    });
    page.on("pageerror", (e) => consoleErrors.push(e.message));

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    await page.getByRole("button", { name: /Empezar gratis \(4–5 min\)/i }).click();

    // Paso 1
    await expect(page.getByText(/Paso 1 de 6/i)).toBeVisible();
    await assertNavbarAndFooterVisible(page, "Orientador Paso 1");
    await assertNoHorizontalOverflow(page, "Orientador Paso 1");
    await page.getByRole("button", { name: /Continuar/i }).click();

    // Paso 2 (SJT 1)
    await expect(page.getByText(/Paso 2 de 6/i)).toBeVisible();
    await assertNoHorizontalOverflow(page, "Orientador Paso 2");
    // Probar retroceso clicando la barra superior (Volver al paso 1)
    await page.getByRole("button", { name: /Volver al paso 1/i }).click();
    await expect(page.getByText(/Paso 1 de 6/i)).toBeVisible();
    await page.getByRole("button", { name: /Continuar/i }).click();

    await page.getByRole("button", { name: /\+ Esta me da más energía/i }).first().click();
    await page.getByRole("button", { name: /− Preferiría delegar esta/i }).first().click();
    await page.getByRole("button", { name: /Continuar/i }).click();

    // Paso 3 (SJT 2)
    await expect(page.getByText(/Paso 3 de 6/i)).toBeVisible();
    await assertNoHorizontalOverflow(page, "Orientador Paso 3");
    await page.getByRole("button", { name: /\+ Esta me da más energía/i }).first().click();
    await page.getByRole("button", { name: /− Preferiría delegar esta/i }).first().click();
    await page.getByRole("button", { name: /Continuar/i }).click();

    // Paso 4
    await expect(page.getByText(/Paso 4 de 6/i)).toBeVisible();
    await assertNoHorizontalOverflow(page, "Orientador Paso 4");
    await page.getByRole("button", { name: /Continuar/i }).click();

    // Paso 5
    await expect(page.getByText(/Paso 5 de 6/i)).toBeVisible();
    await assertNoHorizontalOverflow(page, "Orientador Paso 5");
    await page.locator("#horizonte-input").fill("Crear aplicaciones educativas en Perú");
    await page.getByRole("button", { name: /Continuar/i }).click();

    // Paso 6
    await expect(page.getByText(/Paso 6 de 6/i)).toBeVisible();
    await assertNoHorizontalOverflow(page, "Orientador Paso 6");
    await page.getByRole("button", { name: /Ver mis 3 caminos reversibles/i }).click();

    // Resultados: auditar las 4 pestañas en 1280px, 768px y 360px
    await expect(
      page.getByRole("heading", { name: /Tus 3 caminos para explorar/i })
    ).toBeVisible({ timeout: 20000 });

    for (const vp of [
      { name: "desktop-1280", width: 1280, height: 800 },
      { name: "tablet-768", width: 768, height: 1024 },
      { name: "mobile-360", width: 360, height: 800 },
    ]) {
      await page.setViewportSize({ width: vp.width, height: vp.height });

      // Pestaña 1: Tus 3 caminos
      await page.getByRole("tab", { name: /Tus 3 caminos/i }).click();
      await assertNoHorizontalOverflow(page, `Resultados Caminos ${vp.name}`);
      await assertNoCardOverlap(
        page,
        'section[aria-label="Panel de resultados vocacionales"] article',
        `Resultados RouteCards ${vp.name}`
      );

      // Pestaña 2: Comparar
      await page.getByRole("tab", { name: /Comparar/i }).click();
      await assertNoHorizontalOverflow(page, `Resultados Comparar ${vp.name}`);

      // Pestaña 3: Modo Familia
      await page.getByRole("tab", { name: /Modo Familia/i }).click();
      await assertNoHorizontalOverflow(page, `Resultados Modo Familia ${vp.name}`);

      // Pestaña 4: Mi plan 7 días
      await page.getByRole("tab", { name: /Mi plan 7 días/i }).click();
      await assertNoHorizontalOverflow(page, `Resultados Plan 7 días ${vp.name}`);
    }

    // Verificar que pulsar "Modo Familia" en el navbar desde Resultados abre la pestaña Modo Familia
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.getByRole("tab", { name: /Tus 3 caminos/i }).click();
    await page.locator("header").getByRole("button", { name: /^Modo Familia$/i }).click();
    await expect(page.getByRole("tab", { name: /Modo Familia/i })).toHaveAttribute(
      "aria-selected",
      "true"
    );

    expect(consoleErrors).toEqual([]);
  });

  test("3. Página /demo (10 perfiles oficiales + 3 sintéticos): 0 desborde y 0 solapamiento", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (m) => {
      if (m.type() === "error") consoleErrors.push(m.text());
    });
    page.on("pageerror", (e) => consoleErrors.push(e.message));

    for (const vp of [
      { name: "desktop-1280", width: 1280, height: 800 },
      { name: "mobile-360", width: 360, height: 800 },
    ]) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/demo");
      await assertNoHorizontalOverflow(page, `/demo ${vp.name}`);
    }

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.getByRole("button", { name: /^Ejemplo 1\b/i }).click();
    await expect(
      page.getByRole("heading", { name: /Tus 3 caminos para explorar/i })
    ).toBeVisible({ timeout: 20000 });
    await assertNoHorizontalOverflow(page, "/demo P01 results");
    await assertNoCardOverlap(
      page,
      'section[aria-label="Panel de resultados vocacionales"] article',
      "/demo P01 RouteCards"
    );

    expect(consoleErrors).toEqual([]);
  });

  test("4. Sección #evidencia: búsqueda, filtros por interés/habilidad, panorama Perú y comparador sin desborde", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (m) => {
      if (m.type() === "error") consoleErrors.push(m.text());
    });
    page.on("pageerror", (e) => consoleErrors.push(e.message));

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/#evidencia");

    const evidencia = page.locator("#evidencia");
    await expect(evidencia).toBeVisible();
    await assertNoHorizontalOverflow(page, "#evidencia desktop-1280");
    await assertNoCardOverlap(page, "#evidencia article", "#evidencia cards desktop-1280");

    // Filtrar por interés + habilidad y probar búsqueda
    await evidencia.getByRole("button", { name: "Tecnología y apps" }).click();
    await evidencia.getByRole("button", { name: "Resolver problemas" }).click();
    await expect(evidencia.getByText(/coincide|coinciden/i)).toBeVisible();

    // Abrir ficha oficial en modal desde #evidencia
    await evidencia.getByRole("button", { name: /Ver ficha/i }).first().click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();

    // Comparar 2 carreras lado a lado sin salir de #evidencia
    const compareButtons = evidencia.getByRole("button", { name: /^Comparar$/i });
    await compareButtons.nth(0).click();
    await compareButtons.nth(0).click();
    await evidencia.getByRole("button", { name: /Comparar lado a lado/i }).click();
    await expect(page.getByRole("dialog")).toContainText("Comparador de Carreras (2)");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();

    // Pestaña Panorama Perú y salto desde un área a sus carreras
    await evidencia.getByRole("tab", { name: /Panorama Perú y áreas/i }).click();
    await expect(evidencia.getByText("91% vs. 40% / 19%")).toBeVisible();
    await assertNoHorizontalOverflow(page, "#evidencia panorama desktop-1280");
    await evidencia.getByRole("button", { name: /^Ver \d+ carreras$/i }).first().click();
    await expect(
      evidencia.getByRole("tab", { name: /Explorar por interés y habilidades/i })
    ).toHaveAttribute("aria-selected", "true");

    // Pestaña Técnica vs. Universitaria
    await evidencia.getByRole("tab", { name: /Técnica vs\. Universitaria/i }).click();
    await expect(evidencia.getByText(/14 opciones en catálogo/i)).toBeVisible();
    await expect(evidencia.getByText(/26 opciones en catálogo/i)).toBeVisible();
    await assertNoHorizontalOverflow(page, "#evidencia comparativa desktop-1280");

    // Verificar en móvil 360px
    await page.setViewportSize({ width: 360, height: 800 });
    await assertNoHorizontalOverflow(page, "#evidencia mobile-360");
    await evidencia.getByRole("tab", { name: /Explorar por interés y habilidades/i }).click();
    await assertNoHorizontalOverflow(page, "#evidencia explorer mobile-360");

    expect(consoleErrors).toEqual([]);
  });
});
