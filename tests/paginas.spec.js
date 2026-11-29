// Revisiones generales que aplican a todas las páginas,
// en celular y en escritorio.
const { test, expect } = require("@playwright/test");
const fs = require("fs");
const path = require("path");
const { RAIZ, url, vigilarErrores, PAGINAS } = require("./ayuda");

for (const pagina of PAGINAS) {
  test.describe(pagina, () => {

    test("carga sin errores de JavaScript", async ({ page }) => {
      const errores = vigilarErrores(page);
      await page.goto(url(pagina));
      await page.waitForLoadState("load");
      expect(errores).toEqual([]);
    });

    test("no tiene enlaces ni imágenes rotos", async ({ page }) => {
      await page.goto(url(pagina));
      const rutas = await page.evaluate(() => [
        ...[...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")),
        ...[...document.querySelectorAll("img")].map((i) => i.getAttribute("src"))
      ]);
      for (const ruta of rutas) {
        expect(ruta, "hay un enlace vacío (#)").not.toBe("#");
        if (ruta.startsWith("#") || /^https?:/.test(ruta)) continue;
        const archivo = decodeURIComponent(ruta.split("?")[0]);
        expect(fs.existsSync(path.join(RAIZ, archivo)), `no existe "${archivo}"`).toBe(true);
      }
      const rotas = await page.evaluate(() =>
        [...document.querySelectorAll("img")].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src));
      expect(rotas, "imágenes que no cargaron").toEqual([]);
    });

    test("tiene un solo h1 y los títulos no saltan de nivel", async ({ page }) => {
      await page.goto(url(pagina));
      const niveles = await page.evaluate(() =>
        [...document.querySelectorAll("h1, h2, h3, h4, h5, h6")]
          .filter((h) => !h.closest("[hidden]"))
          .map((h) => Number(h.tagName[1])));
      expect(niveles.filter((n) => n === 1)).toHaveLength(1);
      for (let i = 1; i < niveles.length; i++) {
        expect(niveles[i], `salto de h${niveles[i - 1]} a h${niveles[i]}`).toBeLessThanOrEqual(niveles[i - 1] + 1);
      }
    });

    test("no se desborda a lo ancho", async ({ page }) => {
      await page.goto(url(pagina));
      const { ancho, contenido } = await page.evaluate(() => ({
        ancho: window.innerWidth,
        contenido: document.documentElement.scrollWidth
      }));
      expect(contenido).toBeLessThanOrEqual(ancho);
    });
  });
}

test("en celulares de 320px el logo y el carrito caben en la misma fila", async ({ page }, info) => {
  test.skip(info.project.name !== "celular");
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto(url("index.html"));
  const logo = await page.locator(".logo").boundingBox();
  const carrito = await page.locator(".carrito-enlace").boundingBox();
  expect(Math.abs(logo.y - carrito.y)).toBeLessThan(20);
});

test("sin JavaScript, el carrito muestra un aviso", async ({ browser }) => {
  // El carrito es la única parte que necesita JavaScript
  const contexto = await browser.newContext({ javaScriptEnabled: false });
  const page = await contexto.newPage();
  await page.goto(url("carrito.html"));
  await expect(page.locator(".aviso")).toContainText("activar JavaScript");
  await contexto.close();
});
