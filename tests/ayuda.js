// Funciones que comparten todas las pruebas.
const path = require("path");
const { pathToFileURL } = require("url");

// Las pruebas revisan el sitio YA GENERADO por Eleventy (carpeta _site),
// que es exactamente lo que se publica. "npm test" lo genera antes de probar.
const RAIZ = path.join(__dirname, "..", "_site");

// "zapatos.html" → dirección file:// de ese archivo, igual que al abrirlo con doble clic.
// La parte después de "?" (por ejemplo ?id=bolso-siena) se agrega aparte:
// si no, se convertiría en parte del nombre del archivo.
function url(archivo) {
  const [ruta, ...resto] = archivo.split("?");
  const busqueda = resto.length ? "?" + resto.join("?") : "";
  return pathToFileURL(path.join(RAIZ, ruta)).href + busqueda;
}

// Guarda cualquier error de JavaScript que ocurra en la página.
// Al final de cada prueba revisamos que la lista esté vacía.
function vigilarErrores(page) {
  const errores = [];
  page.on("pageerror", (error) => errores.push(error.message));
  page.on("console", (mensaje) => {
    if (mensaje.type() === "error") errores.push(mensaje.text());
  });
  return errores;
}

// Los mismos datos con los que Eleventy genera el sitio
const catalogo = require("../src/_data/catalogo.js");

const PAGINAS = [
  "index.html",
  ...catalogo.categorias.map((categoria) => categoria.id + ".html"),
  "producto-zapatillas-aurora.html",
  "producto-bolso-siena.html",
  "carrito.html",
  "404.html",
  "producto.html?id=no-existe"
];

module.exports = { RAIZ, url, vigilarErrores, PAGINAS, catalogo };
