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
      // Se compara con el ancho de la PANTALLA, no con window.innerWidth:
      // un celular se aleja para mostrar una página demasiado ancha, y
      // entonces innerWidth crece junto con ella y el desborde no se ve.
      const ancho = page.viewportSize().width;
      const contenido = await page.evaluate(() => document.documentElement.scrollWidth);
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

// Muchas personas agrandan la letra del celular. Con la letra al 200 %,
// nada debe salirse de la pantalla (criterio 1.4.4 de accesibilidad WCAG).
for (const pagina of PAGINAS) {
  test(`${pagina}: con la letra al 200 % no se desborda`, async ({ page }, info) => {
    test.skip(info.project.name !== "celular", "Se revisa en tamaño celular");
    await page.goto(url(pagina));
    if (pagina === "carrito.html") {
      await page.evaluate(() => localStorage.setItem("dls-carrito", JSON.stringify([{ id: "chaqueta-montana", talla: "M", cantidad: 2 }])));
      await page.reload();
    }
    await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
    const ancho = page.viewportSize().width;   // ancho de la pantalla (ver "no se desborda a lo ancho")
    const { contenido, salidos } = await page.evaluate((ancho) => ({
      contenido: document.documentElement.scrollWidth,
      salidos: [...document.querySelectorAll("body *")]
        .filter((e) => e.getBoundingClientRect().right > ancho + 1 && getComputedStyle(e).position !== "absolute")
        .map((e) => e.tagName.toLowerCase() + (e.className ? "." + String(e.className).split(" ")[0] : ""))
        .slice(0, 5)
    }), ancho);
    expect(contenido, `se salen: ${salidos.join(", ")}`).toBeLessThanOrEqual(ancho);
  });
}

test("con la letra al 200 % la bolsa del carrito sigue al lado del logo", async ({ page }, info) => {
  test.skip(info.project.name !== "celular");
  await page.goto(url("index.html"));
  await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
  const logo = await page.locator(".logo").boundingBox();
  const carrito = await page.locator(".carrito-enlace").boundingBox();
  // La bolsa empieza antes de que termine el logo (misma fila)
  expect(carrito.y).toBeLessThan(logo.y + logo.height);
});

test("si la persona pidió movimiento reducido, no hay transiciones", async ({ browser }) => {
  const contexto = await browser.newContext({ reducedMotion: "reduce" });
  const page = await contexto.newPage();
  await page.goto(url("index.html"));
  const duracion = await page.locator(".boton").first().evaluate((e) => parseFloat(getComputedStyle(e).transitionDuration));
  expect(duracion).toBeLessThan(0.001);
  await contexto.close();
});
