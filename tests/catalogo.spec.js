// Listados de productos y fichas, generados por Eleventy.
const { test, expect } = require("@playwright/test");
const { url, catalogo } = require("./ayuda");

const precio = (valor) => "$" + valor.toLocaleString("es-CO");

test("la portada muestra los productos destacados", async ({ page }) => {
  await page.goto(url("index.html"));
  const esperados = catalogo.productos.filter((p) => p.destacado).length;
  await expect(page.locator(".productos--destacados .producto-tarjeta")).toHaveCount(esperados);
  // En la portada van bajo el h2 "Destacados": deben ser h3
  await expect(page.locator(".productos--destacados h3.producto-tarjeta__nombre")).toHaveCount(esperados);
});

for (const categoria of catalogo.categorias) {
  test(`la categoría ${categoria.id} muestra sus productos y el contador`, async ({ page }) => {
    await page.goto(url(categoria.id + ".html"));
    const productos = catalogo.productos.filter((p) => p.categoria === categoria.id);
    await expect(page.locator("h1")).toHaveText(categoria.nombre);
    await expect(page.locator(".producto-tarjeta")).toHaveCount(productos.length);
    await expect(page.locator("h2.producto-tarjeta__nombre")).toHaveCount(productos.length);
    await expect(page.locator(".categoria-encabezado p")).toHaveText(productos.length === 1 ? "1 producto" : `${productos.length} productos`);
    await expect(page.locator(`.menu a[href="${categoria.id}.html"]`)).toHaveAttribute("aria-current", "page");
    // Cada tarjeta lleva a la página de su producto
    for (const p of productos) {
      await expect(page.locator(`.producto-tarjeta a[href="producto-${p.id}.html"]`)).toHaveCount(1);
    }
  });
}

test("cada producto tiene su página con nombre, precio, imagen, ruta y tallas", async ({ page }, info) => {
  test.skip(info.project.name !== "celular", "Basta revisarlas una vez");
  for (const p of catalogo.productos) {
    await page.goto(url(`producto-${p.id}.html`));
    await expect(page.locator("h1"), p.id).toHaveText(p.nombre);
    await expect(page.locator(".ficha__precio"), p.id).toHaveText(precio(p.precio));
    await expect(page.locator(".migas a").nth(1), p.id).toHaveAttribute("href", p.categoria + ".html");
    await expect(page).toHaveTitle(`${p.nombre} · ${p.marca} | DIAMOND LUXURY STORE`);
    await expect(page.locator(".tallas input"), p.id).toHaveCount(p.tallas.length);
    const cargo = await page.locator(".ficha__imagen img").evaluate((img) => img.complete && img.naturalWidth > 0);
    expect(cargo, `${p.id}: la imagen no cargó`).toBe(true);
  }
});

test("las tallas agotadas no se pueden elegir", async ({ page }) => {
  await page.goto(url("producto-zapatillas-aurora.html"));
  await expect(page.locator("#talla-38")).toBeDisabled();
  await page.locator("label[for=talla-40]").click();
  await expect(page.locator("#talla-40")).toBeChecked();
  await expect(page.locator(".tallas__ayuda")).toHaveText("Numeración europea (EU). La talla 38 está agotada.");
});

test("un producto sin tallas no muestra el selector", async ({ page }) => {
  await page.goto(url("producto-bolso-siena.html"));
  await expect(page.locator("h1")).toHaveText("Bolso Siena");
  await expect(page.locator(".tallas")).toHaveCount(0);
});

test("sin JavaScript se ven los productos y las fichas completas", async ({ browser }) => {
  // Esta es la ventaja de generar el HTML con Eleventy
  const contexto = await browser.newContext({ javaScriptEnabled: false });
  const page = await contexto.newPage();
  await page.goto(url("zapatos.html"));
  await expect(page.locator(".producto-tarjeta")).toHaveCount(catalogo.productos.filter((p) => p.categoria === "zapatos").length);
  await page.goto(url("producto-pantalon-sastre.html"));
  await expect(page.locator("h1")).toHaveText("Pantalón Sastre");
  await expect(page.locator(".tallas input")).toHaveCount(5);
  await expect(page.locator(".tallas__ayuda")).toHaveText("Talla según la medida de cintura en pulgadas. La talla 28 está agotada.");
  await contexto.close();
});

test("la dirección antigua producto.html?id=... lleva a la página nueva", async ({ page }) => {
  await page.goto(url("producto.html?id=bolso-siena"));
  await expect(page).toHaveURL(/producto-bolso-siena\.html$/);
  await expect(page.locator("h1")).toHaveText("Bolso Siena");
});

for (const busqueda of ["?id=no-existe", "", "?id=<img src=x onerror=alert(1)>"]) {
  test(`la dirección antigua producto.html${busqueda} muestra "no encontrado"`, async ({ page }) => {
    let huboAlerta = false;
    page.on("dialog", (d) => { huboAlerta = true; d.dismiss(); });
    await page.goto(url("producto.html" + busqueda));
    await expect(page.locator("[data-no-encontrado]")).toBeVisible();
    await expect(page.locator("[data-buscando]")).toBeHidden();
    expect(huboAlerta, "se ejecutó código metido en la dirección").toBe(false);
  });
}

test("existe la página 404", async ({ page }) => {
  await page.goto(url("404.html"));
  await expect(page.locator("h1")).toHaveText("Página no encontrada");
  await expect(page.locator(".aviso-pagina a")).toHaveAttribute("href", "index.html");
});

test("las imágenes principales se piden primero y las de abajo después", async ({ page }) => {
  // Categoría: la primera con prioridad; desde la cuarta, carga diferida
  await page.goto(url("zapatos.html"));
  const imagenes = page.locator(".producto-tarjeta img");
  await expect(imagenes.first()).toHaveAttribute("fetchpriority", "high");
  await expect(imagenes.nth(1)).not.toHaveAttribute("loading", "lazy");
  await expect(imagenes.nth(2)).not.toHaveAttribute("loading", "lazy");
  await expect(imagenes.nth(3)).toHaveAttribute("loading", "lazy");

  // Ficha: la foto del producto es lo principal
  await page.goto(url("producto-bolso-siena.html"));
  await expect(page.locator(".ficha__imagen img")).toHaveAttribute("fetchpriority", "high");

  // Portada: la primera categoría con prioridad; los destacados, abajo, diferidos
  await page.goto(url("index.html"));
  await expect(page.locator(".categoria-tarjeta img").first()).toHaveAttribute("fetchpriority", "high");
  const destacados = page.locator(".productos--destacados img");
  const total = await destacados.count();
  for (let i = 0; i < total; i++) {
    await expect(destacados.nth(i)).toHaveAttribute("loading", "lazy");
  }

  // Ninguna imagen puede ser a la vez prioritaria y diferida
  for (const archivo of ["index.html", "zapatos.html", "producto-bolso-siena.html"]) {
    await page.goto(url(archivo));
    await expect(page.locator('img[fetchpriority="high"][loading="lazy"]'), archivo).toHaveCount(0);
  }
});
