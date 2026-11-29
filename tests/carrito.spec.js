// Carrito de compras: agregar, cantidades, quitar, envío y datos dañados.
// Cada prueba empieza con el navegador limpio, sin nada en el carrito.
const { test, expect } = require("@playwright/test");
const { url } = require("./ayuda");

const CLAVE = "dls-carrito";

// Guarda un carrito ya armado, para no tener que hacer clic en todo
async function prepararCarrito(page, lineas) {
  await page.goto(url("carrito.html"));
  await page.evaluate(([clave, datos]) => localStorage.setItem(clave, datos), [CLAVE, JSON.stringify(lineas)]);
  await page.reload();
}

const contador = (page) => page.locator("[data-carrito-cantidad]");
const linea = (page, n) => page.locator(".linea").nth(n);

test("el contador empieza oculto", async ({ page }) => {
  await page.goto(url("index.html"));
  await expect(contador(page)).toBeHidden();
  await expect(page.locator("[data-carrito-enlace]")).toHaveAttribute("aria-label", "Carrito, vacío");
});

test("agregar desde la ficha actualiza el contador y muestra un mensaje", async ({ page }) => {
  await page.goto(url("producto.html?id=camisa-lino-blanco"));

  // Sin talla, el navegador no deja agregar
  await page.locator("button[type=submit]").click();
  await expect(contador(page)).toBeHidden();

  await page.locator("label[for=talla-M]").click();
  await page.locator("button[type=submit]").click();
  await expect(page.locator("[data-mensaje-carrito]")).toContainText("Camisa Lino Blanco, talla M");
  await expect(contador(page)).toHaveText("1");
  // La página no se recarga
  expect(page.url()).toContain("producto.html?id=camisa-lino-blanco");

  await page.locator("button[type=submit]").click();
  await expect(contador(page)).toHaveText("2");
  await expect(page.locator("[data-carrito-enlace]")).toHaveAttribute("aria-label", "Carrito, 2 productos");
});

test("la misma prenda en dos tallas son dos líneas distintas", async ({ page }) => {
  await page.goto(url("producto.html?id=camisa-lino-blanco"));
  await page.locator("label[for=talla-M]").click();
  await page.locator("button[type=submit]").click();
  await page.locator("label[for=talla-L]").click();
  await page.locator("button[type=submit]").click();
  await page.goto(url("carrito.html"));
  await expect(page.locator(".linea")).toHaveCount(2);
});

test("cambiar cantidades y quitar recalcula el resumen", async ({ page }) => {
  await prepararCarrito(page, [
    { id: "camisa-lino-blanco", talla: "M", cantidad: 1 },
    { id: "bolso-siena", talla: null, cantidad: 1 }
  ]);
  await expect(page.locator("[data-resumen-subtotal]")).toHaveText("$779.800");

  await linea(page, 0).locator("[data-accion=sumar]").click();
  await expect(linea(page, 0).locator(".cantidad__valor")).toHaveText("2");
  await expect(linea(page, 0).locator(".linea__subtotal")).toHaveText("$499.800");
  await expect(page.locator("[data-resumen-subtotal]")).toHaveText("$1.029.700");
  await expect(contador(page)).toHaveText("3");

  // El foco vuelve al mismo botón para poder seguir con el teclado
  await expect(linea(page, 0).locator("[data-accion=sumar]")).toBeFocused();

  await linea(page, 1).locator("[data-accion=quitar]").click();
  await expect(page.locator(".linea")).toHaveCount(1);
  await expect(page.locator("[data-carrito-anuncio]")).toHaveText("Bolso Siena se quitó del carrito.");
  await expect(page.locator("[data-carrito-titulo]")).toBeFocused();
});

test("la cantidad va de 1 a 10", async ({ page }) => {
  await prepararCarrito(page, [{ id: "reloj-clasico", talla: null, cantidad: 9 }]);
  await expect(linea(page, 0).locator("[data-accion=sumar]")).toBeEnabled();
  await linea(page, 0).locator("[data-accion=sumar]").click();
  await expect(linea(page, 0).locator(".cantidad__valor")).toHaveText("10");
  await expect(linea(page, 0).locator("[data-accion=sumar]")).toBeDisabled();

  await prepararCarrito(page, [{ id: "reloj-clasico", talla: null, cantidad: 1 }]);
  await expect(linea(page, 0).locator("[data-accion=restar]")).toBeDisabled();
});

test("envío gratis desde $300.000", async ({ page }) => {
  await prepararCarrito(page, [{ id: "cinturon-cuero", talla: "95", cantidad: 1 }]);
  await expect(page.locator("[data-resumen-envio]")).toHaveText("Se calcula al pagar");
  await expect(page.locator("[data-resumen-falta]")).toHaveText("Te faltan $140.100 para el envío gratis.");

  await linea(page, 0).locator("[data-accion=sumar]").click();
  await expect(page.locator("[data-resumen-envio]")).toHaveText("Gratis");
});

test("el carrito sigue ahí al recargar y al vaciarlo muestra el aviso", async ({ page }) => {
  await prepararCarrito(page, [{ id: "gafas-marea", talla: null, cantidad: 1 }]);
  await page.reload();
  await expect(page.locator(".linea")).toHaveCount(1);
  await linea(page, 0).locator("[data-accion=quitar]").click();
  await expect(page.locator("[data-carrito-vacio]")).toBeVisible();
  await expect(page.locator("[data-carrito-contenido]")).toBeHidden();
  await expect(contador(page)).toBeHidden();
});

test("el precio se toma de productos.js, no del carrito guardado", async ({ page }) => {
  // Aunque alguien guarde un precio en el carrito, se ignora
  await prepararCarrito(page, [{ id: "bolso-siena", talla: null, cantidad: 1, precio: 1 }]);
  await expect(page.locator("[data-resumen-subtotal]")).toHaveText("$529.900");
});

for (const [descripcion, guardado] of [
  ["texto que no es JSON", "no es json"],
  ["un objeto en vez de una lista", '{"a":1}'],
  ["productos inexistentes y cantidades inválidas", '[{"id":"no-existe","cantidad":1},{"id":"bolso-siena","cantidad":99},{"id":"reloj-clasico","talla":null,"cantidad":2}]']
]) {
  test(`datos guardados dañados (${descripcion}) no rompen la página`, async ({ page }) => {
    const errores = [];
    page.on("pageerror", (e) => errores.push(e.message));
    await page.goto(url("carrito.html"));
    await page.evaluate(([clave, datos]) => localStorage.setItem(clave, datos), [CLAVE, guardado]);
    await page.reload();
    expect(errores).toEqual([]);
    const lineasValidas = descripcion.startsWith("productos") ? 1 : 0;
    await expect(page.locator(".linea")).toHaveCount(lineasValidas);
  });
}
