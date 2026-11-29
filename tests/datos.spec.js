// Revisa que js/productos.js no tenga errores de datos.
// Es la prueba más útil cuando agregas o editas productos: te dice
// exactamente qué producto y qué campo están mal.
const { test, expect } = require("@playwright/test");
const fs = require("fs");
const path = require("path");
const { RAIZ, url } = require("./ayuda");

const CATEGORIAS = ["ropa", "zapatos", "accesorios"];

let productos;
let notas;

test.beforeAll(async ({ browser }, info) => {
  // Los datos no dependen del tamaño de pantalla: basta revisarlos una vez
  test.skip(info.project.name !== "celular", "Los datos se revisan una sola vez");

  // productos.js no es un módulo de Node: lo cargamos en el navegador y leemos la lista
  const page = await browser.newPage();
  await page.goto(url("index.html"));
  productos = await page.evaluate(() => PRODUCTOS);
  notas = await page.evaluate(() => NOTAS_TALLAS);
  await page.close();
});

test("hay productos en cada categoría", () => {
  for (const categoria of CATEGORIAS) {
    const cantidad = productos.filter((p) => p.categoria === categoria).length;
    expect(cantidad, `la categoría "${categoria}" no tiene productos`).toBeGreaterThan(0);
  }
});

test("los id son únicos y sin espacios, tildes ni mayúsculas", () => {
  const vistos = new Set();
  for (const p of productos) {
    expect(p.id, `id inválido: "${p.id}"`).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    expect(vistos.has(p.id), `id repetido: "${p.id}"`).toBe(false);
    vistos.add(p.id);
  }
});

test("cada producto tiene todos los campos obligatorios", () => {
  for (const p of productos) {
    const donde = `producto "${p.id}"`;
    for (const campo of ["nombre", "marca", "resumen", "descripcion"]) {
      expect(typeof p[campo] === "string" && p[campo].trim() !== "", `${donde}: falta "${campo}"`).toBe(true);
    }
    expect(CATEGORIAS, `${donde}: categoría desconocida "${p.categoria}"`).toContain(p.categoria);
    expect(Number.isInteger(p.precio) && p.precio > 0, `${donde}: el precio debe ser un número entero sin puntos, como 389900`).toBe(true);
    expect(Array.isArray(p.materiales) && p.materiales.length > 0, `${donde}: "materiales" debe ser una lista con al menos un elemento`).toBe(true);
    expect(Array.isArray(p.tallas), `${donde}: "tallas" debe ser una lista (vacía [] si no tiene tallas)`).toBe(true);
  }
});

test("las imágenes existen", () => {
  for (const p of productos) {
    expect(fs.existsSync(path.join(RAIZ, p.imagen)), `producto "${p.id}": no existe la imagen "${p.imagen}"`).toBe(true);
  }
});

test("las tallas agotadas están en la lista de tallas", () => {
  for (const p of productos) {
    for (const talla of p.agotadas || []) {
      expect(p.tallas, `producto "${p.id}": la talla agotada "${talla}" no está en "tallas"`).toContain(talla);
    }
    expect(new Set(p.tallas).size, `producto "${p.id}": hay tallas repetidas`).toBe(p.tallas.length);
    if (p.tallas.length > 0) {
      expect(p.agotadas?.length ?? 0, `producto "${p.id}": todas las tallas están agotadas`).toBeLessThan(p.tallas.length);
    }
  }
});

test("los productos con tallas tienen un texto de ayuda", () => {
  for (const p of productos.filter((p) => p.tallas.length > 0)) {
    expect(Boolean(p.notaTallas || notas[p.categoria]), `producto "${p.id}": tiene tallas pero no "notaTallas" ni nota de su categoría`).toBe(true);
  }
});

test("hay al menos un producto destacado para la portada", () => {
  expect(productos.some((p) => p.destacado)).toBe(true);
});
