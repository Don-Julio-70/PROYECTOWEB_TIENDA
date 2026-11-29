// Listados de productos y fichas.
const { test, expect } = require("@playwright/test");
const { url } = require("./ayuda");

test("la portada muestra los productos destacados", async ({ page }) => {
  await page.goto(url("index.html"));
  const esperados = await page.evaluate(() => PRODUCTOS.filter((p) => p.destacado).length);
  await expect(page.locator("[data-destacados] .producto-tarjeta")).toHaveCount(esperados);
  // En la portada van bajo el h2 "Destacados": deben ser h3
  await expect(page.locator("[data-destacados] h3.producto-tarjeta__nombre")).toHaveCount(esperados);
});

for (const categoria of ["ropa", "zapatos", "accesorios"]) {
  test(`la categoría ${categoria} muestra sus productos y el contador`, async ({ page }) => {
    await page.goto(url(categoria + ".html"));
    const esperados = await page.evaluate((c) => PRODUCTOS.filter((p) => p.categoria === c).length, categoria);
    await expect(page.locator(".producto-tarjeta")).toHaveCount(esperados);
    await expect(page.locator("h2.producto-tarjeta__nombre")).toHaveCount(esperados);
    await expect(page.locator("[data-contador]")).toHaveText(esperados === 1 ? "1 producto" : `${esperados} productos`);
    await expect(page.locator(`.menu a[href="${categoria}.html"]`)).toHaveAttribute("aria-current", "page");
  });
}

test("todas las fichas cargan con su nombre, precio, imagen y ruta", async ({ page }, info) => {
  test.skip(info.project.name !== "celular", "Basta revisarlas una vez");
  await page.goto(url("index.html"));
  const productos = await page.evaluate(() => PRODUCTOS.map((p) => ({
    id: p.id, nombre: p.nombre, categoria: p.categoria, precio: formatearPrecio(p.precio)
  })));

  for (const p of productos) {
    await page.goto(url("producto.html?id=" + p.id));
    await expect(page.locator("[data-ficha]"), p.id).toBeVisible();
    await expect(page.locator("[data-ficha-nombre]"), p.id).toHaveText(p.nombre);
    await expect(page.locator("[data-ficha-precio]"), p.id).toHaveText(p.precio);
    await expect(page.locator("[data-ficha-categoria]"), p.id).toHaveAttribute("href", p.categoria + ".html");
    await expect(page).toHaveTitle(new RegExp("^" + p.nombre));
    const cargo = await page.locator("[data-ficha-imagen]").evaluate((img) => img.complete && img.naturalWidth > 0);
    expect(cargo, `${p.id}: la imagen no cargó`).toBe(true);
  }
});

test("las tallas agotadas no se pueden elegir", async ({ page }) => {
  await page.goto(url("producto.html?id=zapatillas-aurora"));
  await expect(page.locator("#talla-38")).toBeDisabled();
  await page.locator("label[for=talla-40]").click();
  await expect(page.locator("#talla-40")).toBeChecked();
  await expect(page.locator("[data-tallas-ayuda]")).toContainText("38 está agotada");
});

test("un producto sin tallas no muestra el selector", async ({ page }) => {
  await page.goto(url("producto.html?id=bolso-siena"));
  await expect(page.locator("[data-ficha]")).toBeVisible();
  await expect(page.locator("[data-tallas]")).toBeHidden();
});

for (const busqueda of ["?id=no-existe", "", "?id=<img src=x onerror=alert(1)>"]) {
  test(`muestra "no encontrado" con la dirección producto.html${busqueda}`, async ({ page }) => {
    let hubo_alerta = false;
    page.on("dialog", (d) => { hubo_alerta = true; d.dismiss(); });
    await page.goto(url("producto.html" + busqueda));
    await expect(page.locator("[data-no-encontrado]")).toBeVisible();
    await expect(page.locator("[data-ficha]")).toBeHidden();
    expect(hubo_alerta, "se ejecutó código metido en la dirección").toBe(false);
  });
}
