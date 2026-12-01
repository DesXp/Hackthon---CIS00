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
  const locator = page.locator(selector);
  const count = await locator.count();
  const boxes: { index: number; x: number; y: number; width: number; height: number }[] = [];

  for (let i = 0; i < Math.min(count, 12); i++) {
    const el = locator.nth(i);
    if (!(await el.isVisible())) continue;
    const box = await el.boundingBox();
    if (box && box.width > 0 && box.height > 0) {
      boxes.push({ index: i, ...box });
    }
  }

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
    await page.goto("/");
    await page.getByRole("button", { name: "Abrir Agente IA Rumbo" }).click();
    await expect(page.getByRole("complementary", { name: "Agente Orientador IA Rumbo" })).toBeVisible();
    await expect(page.getByRole("region", { name: "Ideas para iniciar una consulta" })).toBeVisible();
    await expect(page.getByRole("button", { name: /No sé qué estudiar/i })).toBeVisible();
    await expect(page.getByRole("button", { name: "Dictar por voz" })).toBeVisible();
    await expect(page.getByLabel("Pregúntale a Rumbo")).toBeEnabled();
    await page.getByRole("button", { name: "Privacidad y uso del chat" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page.getByText(/No escribas tu nombre, DNI, colegio/i)).toBeVisible();
    await expect(page.getByRole("link", { name: /TUNI\.PE/i })).toBeVisible();
    await page.getByRole("button", { name: "Entendido" }).click();
    await expect(page.getByRole("dialog")).toBeHidden();
  });

  test("Navegación del landing: guías, evidencia y FAQ accesibles en escritorio y móvil", async ({ page }) => {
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

    await page.getByText("Guías", { exact: true }).click();
    await page.getByRole("link", { name: "Estudios y método" }).click();
    await expect(page).toHaveURL(/#evidencia$/);
    // El menú Guías debe cerrarse automáticamente tras elegir un enlace
    await expect(page.getByRole("link", { name: "Estudios y método" })).toBeHidden();

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await page.getByRole("button", { name: /Abrir menú de navegación/i }).click();
    await expect(page.getByRole("button", { name: /Borrar sesión/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /Recuperar con código/i })).toBeVisible();
    await page.getByRole("link", { name: "Preguntas frecuentes" }).click();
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
    await page.getByRole("button", { name: /Empezar gratis \(3 min\)/i }).click();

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
});
