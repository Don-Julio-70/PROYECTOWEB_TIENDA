// Configuración de Playwright: la herramienta que abre un navegador
// de verdad, recorre la tienda y comprueba que todo funcione.
// Documentación: https://playwright.dev/docs/test-configuration
const { defineConfig, devices } = require("@playwright/test");

module.exports = defineConfig({
  testDir: "./tests",
  // Si una prueba falla en GitHub, se reintenta una vez por si fue casualidad
  retries: process.env.CI ? 1 : 0,
  reporter: "list",
  use: {
    // Sin grabaciones ni capturas, salvo cuando algo falla
    trace: "off",
    screenshot: "only-on-failure"
  },
  projects: [
    { name: "celular", use: { ...devices["Pixel 7"] } },
    { name: "escritorio", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } } }
  ]
});
