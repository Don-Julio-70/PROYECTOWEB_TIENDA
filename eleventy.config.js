// Configuración de Eleventy: el programa que arma el sitio.
// Toma los archivos de src/, les pone la plantilla común
// (src/_includes/base.njk), crea las páginas de productos con los
// datos de src/_data/catalogo.js y deja el sitio terminado en _site/.
// Documentación: https://www.11ty.dev/docs/config/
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
