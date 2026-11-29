// Configuración de Eleventy: el programa que arma el sitio.
// Toma los archivos de src/, les pone la plantilla común
// (src/_includes/base.njk) y deja el sitio terminado en _site/.
// Documentación: https://www.11ty.dev/docs/config/
module.exports = function (eleventyConfig) {
  // Estas carpetas se copian tal cual, sin procesar
  eleventyConfig.addPassthroughCopy("src/css");
  eleventyConfig.addPassthroughCopy("src/js");
  eleventyConfig.addPassthroughCopy("src/img");

  // Cada página conserva su nombre: src/ropa.html → _site/ropa.html
  // (sin esto, Eleventy crearía _site/ropa/index.html)
  eleventyConfig.addGlobalData("permalink", () => (data) =>
    `${data.page.filePathStem}.${data.page.outputFileExtension}`);

  return {
    dir: {
      input: "src",
      output: "_site",
      includes: "_includes"
    },
    // Los .html se procesan con Nunjucks, el lenguaje de plantillas
    // que usa base.njk ({{ variable }}, {% if %}, {% for %})
    htmlTemplateEngine: "njk"
  };
};
