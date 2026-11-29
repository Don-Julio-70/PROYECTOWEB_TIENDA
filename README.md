# PROYECTOWEB_TIENDA

Repositorio para aprender a hacer páginas web profesionales con la ayuda de Claude.

## DIAMOND LUXURY STORE

Tienda multimarca de práctica de ropa, zapatos y accesorios, hecha con HTML, CSS y
JavaScript sin frameworks. Está pensada primero para celular.

El sitio se **genera** con [Eleventy](https://www.11ty.dev/): tú editas los archivos de
`src/`, Eleventy les pone la cabecera y el pie comunes y deja el sitio terminado en
`_site/`. Así la cabecera se escribe una sola vez y no hay que copiarla en cada página.

**Dirección del sitio:** <https://don-julio-70.github.io/PROYECTOWEB_TIENDA/>

### Preparar tu computador (una sola vez)

1. Instala [Node.js](https://nodejs.org/) versión 20 o superior (la opción "LTS").
2. Abre una terminal en la carpeta del proyecto y corre:

   ```bash
   npm install
   ```

   ```bash
   npx playwright install chromium
   ```

   El segundo comando descarga el navegador que usan las pruebas automáticas.

### Trabajar en el sitio

```bash
npm start
```

Abre en el navegador la dirección que aparece en la terminal (normalmente
<http://localhost:8080>). Cada vez que guardas un cambio en `src/`, la página se
actualiza sola. Para detenerlo, pulsa `Ctrl + C` en la terminal.

**Ya no se trabaja abriendo los archivos de `src/` con doble clic:** esos archivos no
tienen cabecera ni pie, los pone Eleventy. Si necesitas ver el sitio sin `npm start`,
corre `npm run build` y abre `_site/index.html` con doble clic.

### Cómo se publica

GitHub publica el sitio solo, con GitHub Actions (`.github/workflows/publicar.yml`), cada
vez que algo llega a `main`:

1. Genera el sitio con Eleventy.
2. Corre las pruebas automáticas.
3. **Solo si todas pasan**, publica en GitHub Pages. Si alguna falla, el sitio publicado
   se queda como estaba y en la pestaña **Actions** aparece en rojo qué pasó.

**Requisito (una sola vez):** en GitHub, **Settings → Pages → Build and deployment →
Source** debe estar en **GitHub Actions**. Si está en "Deploy from a branch", GitHub
publica los archivos sin generar y el sitio se ve roto.

**Ten en cuenta:**

- Mientras los cambios estén en un pull request sin fusionar, no aparecen en el sitio.
- Pages es gratis porque el repositorio es público. Si lo vuelves privado, se necesita
  un plan de pago.
- En Pages, las mayúsculas y minúsculas importan: `Zapatos.html` y `zapatos.html` son
  archivos distintos.

### Archivos

| Archivo | Qué es |
|---|---|
| `src/_includes/base.njk` | **Plantilla común:** el `<head>`, los scripts y el esqueleto de todas las páginas |
| `src/_includes/cabecera.njk` | **Cabecera y menú.** Es el único lugar donde se escriben |
| `src/_includes/pie.njk` | **Pie de página.** Es el único lugar donde se escribe |
| `src/index.html` | Portada: banner, categorías, productos destacados y beneficios |
| `src/ropa.html`, `src/zapatos.html`, `src/accesorios.html` | Categorías |
| `src/producto.html` | Plantilla de ficha: muestra el producto que diga la dirección, por ejemplo `producto.html?id=bolso-siena` |
| `src/carrito.html` | Carrito: cantidades, subtotal y envío |
| `src/js/productos.js` | **Los datos de todos los productos.** Es el único lugar donde se escriben |
| `src/js/tienda.js` | Arma las tarjetas, los listados y la ficha a partir de los datos |
| `src/js/carrito.js` | Agregar, cambiar cantidad y quitar productos; contador de la cabecera |
| `src/css/estilos.css` | Todos los estilos, divididos en secciones con un índice al inicio |
| `src/img/*.svg` | Logo e ilustraciones de relleno. Cámbialas por fotos reales |
| `eleventy.config.js` | Configuración de Eleventy |
| `tests/*.spec.js` | Pruebas automáticas (ver abajo) |
| `package.json`, `playwright.config.js` | Comandos (`npm start`, `npm test`…) y configuración de las pruebas |
| `.github/workflows/pruebas.yml` | Corre las pruebas en cada pull request |
| `.github/workflows/publicar.yml` | Genera, prueba y publica el sitio cuando algo llega a `main` |
| `_site/` | Sitio generado. **No se edita ni se sube a GitHub**: se vuelve a crear solo |

### Cómo es una página en `src/`

Cada página empieza con sus datos entre dos líneas `---` (esto se llama *front matter*) y
después solo tiene lo que va dentro de `<main>`:

```html
---
titulo: "Zapatos | DIAMOND LUXURY STORE"
descripcion: "Zapatillas, botines, mocasines, sandalias y tacones de marcas seleccionadas."
seccion: "zapatos"
mainClase: "contenedor"
layout: base.njk
---
<h1>Zapatos</h1>
...
```

`layout: base.njk` le dice a Eleventy que use la plantilla común. `seccion` marca en el
menú dónde estamos. La explicación de cada dato está al inicio de
`src/_includes/base.njk`.

### Cómo agregar una sección al menú

1. Crea la página en `src/`, por ejemplo `src/novedades.html`, copiando una categoría.
2. En `src/_includes/cabecera.njk`, agrega una línea a la lista `secciones`:
   `["novedades", "Novedades"]`.

El menú cambia en todas las páginas a la vez.

### Cómo agregar o cambiar un producto

1. Abre `src/js/productos.js`.
2. Para cambiar un precio, un nombre o las tallas, edita ese producto y guarda.
3. Para agregar uno, copia un producto de la misma categoría, pégalo en su grupo y
   cambia los datos. El `id` debe ser único, sin espacios ni tildes.
4. Con `npm start` corriendo, el producto aparece solo en su categoría (y en la portada
   si tiene `destacado: true`), con su ficha.
5. Corre `npm test`: si te equivocaste en algún dato, la prueba te dice qué producto y
   qué campo.

Si algo no aparece, abre la consola del navegador (`F12` → pestaña **Console**): ahí se ve
el error. Lo más común es que falte una coma entre productos o una comilla.

### Cómo funciona el carrito

- Se guarda en el navegador con `localStorage`: sigue ahí aunque cierres la pestaña.
- Solo guarda qué producto, qué talla y cuántas unidades. **El precio siempre se toma de
  `src/js/productos.js`**, así que si cambias un precio, el carrito muestra el nuevo.
- Máximo 10 unidades por producto y talla.
- Envío gratis desde $300.000. Para cambiar ese monto, edita `ENVIO_GRATIS_DESDE` al
  inicio de `src/js/carrito.js`.
- Para vaciarlo mientras pruebas: consola del navegador (`F12`) →
  `localStorage.removeItem("dls-carrito")` y recarga.

### Pruebas automáticas

Las pruebas abren un navegador de verdad, recorren el sitio generado y comprueban que
todo funcione: que no haya enlaces rotos, que las 18 fichas carguen, que el carrito sume
bien, que los datos de los productos no tengan errores, etc. Corren en tamaño celular y
escritorio.

```bash
npm test
```

Genera el sitio y corre todas las pruebas. Para verlas paso a paso en una ventana:

```bash
npm run test:ver
```

**En GitHub:** corren solas en cada pull request. En el PR aparece una marca verde si
todo pasó o roja si algo falló; en ese caso, entra a **Details** para ver qué prueba
falló y por qué.

**Cuándo correrlas:** antes de subir cualquier cambio.

### Límites conocidos (es una demo)

- **No se puede pagar.** "Finalizar compra" está desactivado: cobrar de verdad necesita
  un servidor y una pasarela de pago.
- El carrito vive en un solo navegador y dispositivo. Si cambias del celular al
  computador, o borras los datos del navegador, el carrito no te sigue.
- No hay control de existencias: solo se marcan a mano las tallas agotadas en
  `src/js/productos.js`.
- Los productos todavía se muestran con JavaScript. Si está desactivado, las páginas
  muestran un aviso en vez de los productos, y los buscadores como Google los ven peor
  que si estuvieran escritos en el HTML. Se resolverá generándolos con Eleventy.
- Las marcas (Nórdika, Casa Ferro, Vellani, Costa Alba, Horalia) son inventadas.
