// Configuración de Eleventy: el programa que arma el sitio.
// Toma los archivos de src/, les pone la plantilla común
// (src/_includes/base.njk), crea las páginas de productos con los
// datos de src/_data/catalogo.js y deja el sitio terminado en _site/.
// Documentación: https://www.11ty.dev/docs/config/
const sitio = require("./src/_data/sitio.js");

module.exports = function (eleventyConfig) {
  // Estas carpetas se copian tal cual, sin procesar
  eleventyConfig.addPassthroughCopy("src/css");
  eleventyConfig.addPassthroughCopy("src/js");
  eleventyConfig.addPassthroughCopy("src/img");

  // Cada página conserva su nombre: src/carrito.html → _site/carrito.html
  // (sin esto, Eleventy crearía _site/carrito/index.html).
  // Las páginas que definen su propio "permalink" (categorías y
  // productos) usan el suyo.
  eleventyConfig.addGlobalData("permalink", () => (data) =>
    `${data.page.filePathStem}.${data.page.outputFileExtension}`);

  /* ---------- Filtros: funciones que se usan en las plantillas ----------
     En una plantilla se escriben así: {{ producto.precio | precio }} */

  // 389900 → "$389.900"
  eleventyConfig.addFilter("precio", (valor) => "$" + valor.toLocaleString("es-CO"));

  // Productos de una categoría: catalogo.productos | deCategoria("ropa")
  eleventyConfig.addFilter("deCategoria", (productos, categoria) =>
    productos.filter((producto) => producto.categoria === categoria));

  // Busca una categoría por su id: catalogo.categorias | buscarCategoria("ropa")
  eleventyConfig.addFilter("buscarCategoria", (categorias, id) =>
    categorias.find((categoria) => categoria.id === id));

  // Texto de ayuda bajo las tallas: el del producto o el de su
  // categoría, más las tallas agotadas
  eleventyConfig.addFilter("ayudaTallas", (producto, notas) => {
    const agotadas = producto.agotadas || [];
    let ayuda = producto.notaTallas || notas[producto.categoria] || "";
    if (agotadas.length === 1) {
      ayuda += " La talla " + agotadas[0] + " está agotada.";
    } else if (agotadas.length > 1) {
      ayuda += " Tallas agotadas: " + agotadas.join(", ") + ".";
    }
    return ayuda.trim();
  });

  /* ---------- Filtros para la barra de "Ordenar / Marca / Talla" ---------- */

  // Tallas de un producto que NO están agotadas
  const tallasDisponibles = (producto) =>
    producto.tallas.filter((talla) => !(producto.agotadas || []).includes(talla));
  eleventyConfig.addFilter("tallasDisponibles", tallasDisponibles);

  // Cuántos productos de una lista tienen tallas
  eleventyConfig.addFilter("contarConTallas", (productos) =>
    productos.filter((producto) => producto.tallas.length > 0).length);

  // Marcas de una lista de productos, sin repetir y en orden alfabético
  eleventyConfig.addFilter("marcasDe", (productos) =>
    [...new Set(productos.map((producto) => producto.marca))]
      .sort((a, b) => a.localeCompare(b, "es")));

  // Tallas disponibles en una lista de productos, sin repetir y en un
  // orden lógico: primero letras (XS, S, M, L, XL, XXL), luego números
  const ORDEN_LETRAS = ["XS", "S", "M", "L", "XL", "XXL"];
  eleventyConfig.addFilter("tallasDe", (productos) =>
    [...new Set(productos.flatMap(tallasDisponibles))].sort((a, b) => {
      const letraA = ORDEN_LETRAS.indexOf(a);
      const letraB = ORDEN_LETRAS.indexOf(b);
      if (letraA !== -1 || letraB !== -1) {
        if (letraA === -1) return 1;
        if (letraB === -1) return -1;
        return letraA - letraB;
      }
      return Number(a) - Number(b);
    }));

  /* ---------- Filtros para Google y redes sociales ---------- */

  // "/ropa.html" o "img/compartir.png" → dirección completa con https://
  // La portada usa la dirección del sitio con "/" final, no "/index.html".
  eleventyConfig.addFilter("urlAbsoluta", (ruta) => {
    if (ruta === "/index.html") {
      return sitio.url + "/";
    }
    return sitio.url + "/" + ruta.replace(/^\//, "");
  });

  // Las redes sociales no muestran SVG: si la imagen del producto es
  // SVG, se devuelve vacío y se usa la imagen general del sitio.
  eleventyConfig.addFilter("imagenCompartible", (imagen) =>
    imagen && !imagen.toLowerCase().endsWith(".svg") ? imagen : "");

  // Datos estructurados (schema.org) de una ficha de producto:
  // le dicen a Google, en un formato que entiende, qué se vende,
  // a qué precio y si hay existencias. Incluye la ruta de navegación.
  // Documentación: https://developers.google.com/search/docs/appearance/structured-data/product
  eleventyConfig.addFilter("datosProducto", (producto, categoria) => {
    const url = (ruta) => sitio.url + "/" + ruta;
    const pagina = url("producto-" + producto.id + ".html");
    const tallasDisponibles = producto.tallas.length - (producto.agotadas || []).length;
    const hayExistencias = producto.tallas.length === 0 || tallasDisponibles > 0;

    const datos = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Product",
          "name": producto.nombre,
          "description": producto.descripcion,
          "image": url(producto.imagen),
          "sku": producto.id,
          "brand": { "@type": "Brand", "name": producto.marca },
          "category": categoria.nombre,
          "offers": {
            "@type": "Offer",
            "url": pagina,
            "priceCurrency": sitio.moneda,
            "price": producto.precio,
            "itemCondition": "https://schema.org/NewCondition",
            "availability": hayExistencias ? "https://schema.org/InStock" : "https://schema.org/OutOfStock"
          }
        },
        {
          "@type": "BreadcrumbList",
          "itemListElement": [
            { "@type": "ListItem", "position": 1, "name": "Inicio", "item": sitio.url + "/" },
            { "@type": "ListItem", "position": 2, "name": categoria.nombre, "item": url(categoria.id + ".html") },
            { "@type": "ListItem", "position": 3, "name": producto.nombre, "item": pagina }
          ]
        }
      ]
    };
    // "<" se escribe como \u003c para que ningún texto pueda cerrar
    // la etiqueta <script> donde va este JSON
    return JSON.stringify(datos, null, 2).replace(/</g, "\\u003c");
  });

  return {
    dir: {
      input: "src",
      output: "_site",
      includes: "_includes",
      data: "_data"
    },
    // Los .html se procesan con Nunjucks, el lenguaje de plantillas
    // que usa base.njk ({{ variable }}, {% if %}, {% for %})
    htmlTemplateEngine: "njk"
  };
};
