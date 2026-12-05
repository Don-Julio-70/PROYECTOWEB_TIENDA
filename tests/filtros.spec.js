// Barra de "Ordenar / Marca / Talla" en las páginas de categoría.
// Los resultados esperados se calculan con los mismos datos del catálogo,
// así las pruebas siguen sirviendo aunque cambien los productos.
const { test, expect } = require("@playwright/test");
const { url, catalogo } = require("./ayuda");

const deCategoria = (id) => catalogo.productos.filter((p) => p.categoria === id);
const disponibles = (p) => p.tallas.filter((t) => !(p.agotadas || []).includes(t));
const visibles = (page) => page.locator(".producto-tarjeta:not([hidden]) .producto-tarjeta__nombre").allTextContents();

test("ordenar por precio y por nombre", async ({ page }) => {
  await page.goto(url("zapatos.html"));
  const productos = deCategoria("zapatos");

  await page.selectOption("#filtro-orden", "precio-asc");
  expect(await visibles(page)).toEqual([...productos].sort((a, b) => a.precio - b.precio).map((p) => p.nombre));
  await expect(page.locator("[data-filtros-resultado]")).toHaveText("Productos ordenados de menor a mayor precio.");

  await page.selectOption("#filtro-orden", "precio-desc");
  expect(await visibles(page)).toEqual([...productos].sort((a, b) => b.precio - a.precio).map((p) => p.nombre));

  await page.selectOption("#filtro-orden", "nombre");
  expect(await visibles(page)).toEqual(productos.map((p) => p.nombre).sort((a, b) => a.localeCompare(b, "es")));

  // "Recomendados" vuelve al orden del catálogo
  await page.selectOption("#filtro-orden", "");
  expect(await visibles(page)).toEqual(productos.map((p) => p.nombre));
});

test("filtrar por marca", async ({ page }) => {
  await page.goto(url("ropa.html"));
  const productos = deCategoria("ropa");
  const marcas = [...new Set(productos.map((p) => p.marca))];
  for (const marca of marcas) {
    await page.selectOption("#filtro-marca", marca);
    const esperados = productos.filter((p) => p.marca === marca).map((p) => p.nombre);
    expect(await visibles(page), marca).toEqual(esperados);
    await expect(page.locator("[data-filtros-resultado]")).toHaveText(`Mostrando ${esperados.length} de ${productos.length} productos.`);
  }
});

test("filtrar por talla muestra solo productos con esa talla disponible", async ({ page }) => {
  await page.goto(url("zapatos.html"));
  const productos = deCategoria("zapatos");
  // La 38 está agotada en las Zapatillas Aurora: no deben aparecer
  await page.selectOption("#filtro-talla", "38");
  const esperados = productos.filter((p) => disponibles(p).includes("38")).map((p) => p.nombre);
  expect(await visibles(page)).toEqual(esperados);
  expect(esperados).not.toContain("Zapatillas Aurora");
});

test("las opciones de marca y talla salen del catálogo", async ({ page }) => {
  for (const categoria of catalogo.categorias) {
    await page.goto(url(categoria.id + ".html"));
    const productos = deCategoria(categoria.id);
    const marcas = (await page.locator("#filtro-marca option").allTextContents()).slice(1);
    expect(marcas.sort(), categoria.id).toEqual([...new Set(productos.map((p) => p.marca))].sort());

    // El filtro de talla solo aparece si al menos 2 productos tienen tallas
    const conTallas = productos.filter((p) => p.tallas.length > 0).length;
    await expect(page.locator("#filtro-talla"), categoria.id).toHaveCount(conTallas >= 2 ? 1 : 0);
    if (conTallas >= 2) {
      const tallas = (await page.locator("#filtro-talla option").allTextContents()).slice(1);
      expect(tallas.sort(), categoria.id).toEqual([...new Set(productos.flatMap(disponibles))].sort());
    }
  }
});

test("sin coincidencias muestra un aviso, y Quitar filtros restablece todo", async ({ page }) => {
  await page.goto(url("zapatos.html"));
  // Una combinación que no existe: una marca con una talla que ninguno de sus productos tiene
  const productos = deCategoria("zapatos");
  const marca = productos[0].marca;
  const todas = [...new Set(productos.flatMap(disponibles))];
  const talla = todas.find((t) => !productos.some((p) => p.marca === marca && disponibles(p).includes(t)));
  expect(talla, "no hay combinación vacía para probar").toBeTruthy();

  await page.selectOption("#filtro-marca", marca);
  await page.selectOption("#filtro-talla", talla);
  expect(await visibles(page)).toEqual([]);
  await expect(page.locator("[data-filtros-vacio]")).toBeVisible();

  await page.locator("[data-filtros-vacio] button").click();
  expect(await visibles(page)).toHaveLength(productos.length);
  await expect(page.locator("[data-filtros-vacio]")).toBeHidden();
  await expect(page.locator("[data-filtros-resultado]")).toHaveText("");
  await expect(page.locator("#filtro-orden")).toBeFocused();
  expect(page.url()).toMatch(/zapatos\.html$/);
});

test("los filtros quedan en la dirección y se recuperan al recargar", async ({ page }) => {
  await page.goto(url("ropa.html"));
  await page.selectOption("#filtro-orden", "precio-desc");
  await page.selectOption("#filtro-marca", "Nórdika");
  expect(page.url()).toContain("orden=precio-desc");
  const antes = await visibles(page);

  await page.reload();
  await expect(page.locator("#filtro-orden")).toHaveValue("precio-desc");
  await expect(page.locator("#filtro-marca")).toHaveValue("Nórdika");
  expect(await visibles(page)).toEqual(antes);
});

test("un valor inválido en la dirección se ignora", async ({ page }) => {
  await page.goto(url("ropa.html?talla=XXXL&marca=NoExiste&orden=raro"));
  await expect(page.locator("#filtro-talla")).toHaveValue("");
  await expect(page.locator("#filtro-marca")).toHaveValue("");
  await expect(page.locator("#filtro-orden")).toHaveValue("");
  expect(await visibles(page)).toHaveLength(deCategoria("ropa").length);
});

test("sin JavaScript no aparece la barra y se ven todos los productos", async ({ browser }) => {
  const contexto = await browser.newContext({ javaScriptEnabled: false });
  const page = await contexto.newPage();
  await page.goto(url("zapatos.html?marca=Vellani"));
  await expect(page.locator("[data-filtros]")).toBeHidden();
  await expect(page.locator(".producto-tarjeta")).toHaveCount(deCategoria("zapatos").length);
  await contexto.close();
});

test("el orden de la página cambia de verdad (lector de pantalla y teclado)", async ({ page }) => {
  // Se reordena el HTML, no solo el dibujo: lo primero que se lee es lo primero que se ve
  await page.goto(url("zapatos.html"));
  await page.selectOption("#filtro-orden", "precio-asc");
  const primero = deCategoria("zapatos").sort((a, b) => a.precio - b.precio)[0];
  await expect(page.locator(".productos > li").first()).toHaveAttribute("data-nombre", primero.nombre);
});
