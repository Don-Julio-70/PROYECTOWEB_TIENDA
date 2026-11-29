// Etiquetas para Google y redes sociales, mapa del sitio y datos
// estructurados. Revisan los archivos ya generados en _site/: no
// necesitan navegador.
const { test, expect } = require("@playwright/test");
const fs = require("fs");
const path = require("path");
const { RAIZ, catalogo } = require("./ayuda");
const sitio = require("../src/_data/sitio.js");

// Los filtros de eleventy.config.js, para probarlos directamente
const filtros = {};
require("../eleventy.config.js")({
  addPassthroughCopy() {},
  addGlobalData() {},
  addFilter(nombre, funcion) { filtros[nombre] = funcion; }
});

const leer = (archivo) => fs.readFileSync(path.join(RAIZ, archivo), "utf8");
const meta = (html, atributo, nombre) => {
  const encontrado = html.match(new RegExp(`<meta ${atributo}="${nombre.replace(/[:]/g, "\\:")}" content="([^"]*)">`));
  return encontrado ? encontrado[1] : null;
};
const decodificar = (texto) => texto.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");

// Páginas públicas: portada, categorías y productos
const PUBLICAS = [
  "index.html",
  ...catalogo.categorias.map((c) => c.id + ".html"),
  ...catalogo.productos.map((p) => `producto-${p.id}.html`)
];
const PRIVADAS = ["carrito.html", "404.html", "producto.html"];

const direccion = (archivo) => sitio.url + "/" + (archivo === "index.html" ? "" : archivo);

test.beforeEach(({}, info) => {
  test.skip(info.project.name !== "celular", "Los archivos se revisan una sola vez");
});

test("la dirección del sitio no termina en /", () => {
  expect(sitio.url).toMatch(/^https:\/\/[^ ]+[^/]$/);
});

test("las páginas públicas tienen dirección canónica y etiquetas para compartir", () => {
  for (const archivo of PUBLICAS) {
    const html = leer(archivo);
    const titulo = decodificar(html.match(/<title>(.*?)<\/title>/)[1]);
    const descripcion = meta(html, "name", "description");

    expect(html, `${archivo}: no debe tener noindex`).not.toContain('name="robots"');
    expect(html, `${archivo}: falta o está mal la dirección canónica`).toContain(`<link rel="canonical" href="${direccion(archivo)}">`);
    expect(meta(html, "property", "og:url"), archivo).toBe(direccion(archivo));
    expect(decodificar(meta(html, "property", "og:title")), archivo).toBe(titulo);
    expect(meta(html, "property", "og:description"), archivo).toBe(descripcion);
    expect(descripcion && descripcion.length >= 30, `${archivo}: la descripción es muy corta`).toBe(true);

    // La imagen para compartir existe y no es SVG
    const imagen = meta(html, "property", "og:image");
    expect(imagen.startsWith(sitio.url + "/"), `${archivo}: og:image debe ser una dirección completa`).toBe(true);
    expect(imagen.toLowerCase().endsWith(".svg"), `${archivo}: las redes no muestran SVG`).toBe(false);
    const archivoImagen = imagen.slice(sitio.url.length + 1);
    expect(fs.existsSync(path.join(RAIZ, archivoImagen)), `${archivo}: no existe ${archivoImagen}`).toBe(true);
  }
});

test("los títulos y descripciones no se repiten entre páginas", () => {
  const titulos = new Map();
  const descripciones = new Map();
  for (const archivo of PUBLICAS) {
    const html = leer(archivo);
    const titulo = html.match(/<title>(.*?)<\/title>/)[1];
    const descripcion = meta(html, "name", "description");
    expect(titulos.get(titulo), `${archivo} repite el título de ${titulos.get(titulo)}`).toBeUndefined();
    expect(descripciones.get(descripcion), `${archivo} repite la descripción de ${descripciones.get(descripcion)}`).toBeUndefined();
    titulos.set(titulo, archivo);
    descripciones.set(descripcion, archivo);
  }
});

test("las páginas privadas no se indexan ni tienen etiquetas para compartir", () => {
  for (const archivo of PRIVADAS) {
    const html = leer(archivo);
    expect(html, archivo).toContain('<meta name="robots" content="noindex">');
    expect(html, archivo).not.toContain('rel="canonical"');
  }
});

test("sitemap.xml tiene exactamente las páginas públicas", () => {
  const xml = leer("sitemap.xml");
  const direcciones = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]).sort();
  expect(direcciones).toEqual(PUBLICAS.map(direccion).sort());
});

test("cada ficha tiene datos estructurados de producto correctos", () => {
  for (const p of catalogo.productos) {
    const html = leer(`producto-${p.id}.html`);
    const bloque = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    expect(bloque, `producto-${p.id}.html: faltan los datos estructurados`).not.toBeNull();
    const [producto, migas] = JSON.parse(bloque[1])["@graph"];

    expect(producto["@type"]).toBe("Product");
    expect(producto.name).toBe(p.nombre);
    expect(producto.brand.name).toBe(p.marca);
    expect(producto.offers.price).toBe(p.precio);
    expect(producto.offers.priceCurrency).toBe("COP");
    expect(producto.offers.url).toBe(direccion(`producto-${p.id}.html`));
    expect(migas.itemListElement.map((m) => m.name)).toEqual([
      "Inicio",
      catalogo.categorias.find((c) => c.id === p.categoria).nombre,
      p.nombre
    ]);
  }
});

test("un producto con todas sus tallas agotadas aparece sin existencias", () => {
  const agotado = { ...catalogo.productos[0], tallas: ["S"], agotadas: ["S"] };
  const datos = JSON.parse(filtros.datosProducto(agotado, catalogo.categorias[0]));
  expect(datos["@graph"][0].offers.availability).toBe("https://schema.org/OutOfStock");
});

test("un texto con </script> no puede romper los datos estructurados", () => {
  const peligroso = { ...catalogo.productos[0], nombre: "Bolso </script><script>alert(1)</script>" };
  const json = filtros.datosProducto(peligroso, catalogo.categorias[0]);
  expect(json).not.toContain("</");
  expect(JSON.parse(json)["@graph"][0].name).toBe(peligroso.nombre);
});

test("la imagen general para compartir mide 1200 × 630", () => {
  const png = fs.readFileSync(path.join(RAIZ, sitio.imagenCompartir));
  expect(png.readUInt32BE(16)).toBe(sitio.imagenCompartirAncho);
  expect(png.readUInt32BE(20)).toBe(sitio.imagenCompartirAlto);
});

test("la portada tiene la verificación de Google Search Console", () => {
  // Si esta etiqueta desaparece, Google deja de reconocer al dueño del sitio
  expect(sitio.verificacionGoogle, "falta verificacionGoogle en src/_data/sitio.js").toBeTruthy();
  expect(leer("index.html")).toContain(`<meta name="google-site-verification" content="${sitio.verificacionGoogle}">`);
});
