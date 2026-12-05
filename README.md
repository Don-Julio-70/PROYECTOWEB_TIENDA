# PROYECTOWEB_TIENDA

Repositorio para aprender a hacer páginas web profesionales con la ayuda de Claude.

## DIAMOND LUXURY STORE

Tienda multimarca de práctica de ropa, zapatos y accesorios, hecha con HTML, CSS y
JavaScript sin frameworks. Está pensada primero para celular.

El sitio se **genera** con [Eleventy](https://www.11ty.dev/): tú editas los archivos de
`src/`, Eleventy les pone la cabecera y el pie comunes, crea una página por cada producto
y categoría a partir de los datos, y deja el sitio terminado en `_site/`. Así la cabecera
se escribe una sola vez y los productos también.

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
| `src/_data/catalogo.js` | **Los datos de todas las categorías y productos.** Es el único lugar donde se escriben |
| `src/_data/sitio.js` | Nombre, dirección pública e imagen para compartir del sitio |
| `src/_includes/base.njk` | **Plantilla común:** el `<head>`, los scripts y el esqueleto de todas las páginas |
| `src/_includes/cabecera.njk` | Cabecera y menú (el menú sale de las categorías del catálogo) |
| `src/_includes/pie.njk` | Pie de página |
| `src/_includes/tarjeta.njk` | Tarjeta de producto, reutilizada en la portada y en las categorías |
| `src/index.html` | Portada: banner, categorías, productos destacados y beneficios |
| `src/categoria.njk` | **Plantilla de categoría:** genera `ropa.html`, `zapatos.html` y `accesorios.html` |
| `src/ficha.njk` | **Plantilla de producto:** genera una página por producto, como `producto-bolso-siena.html` |
| `src/carrito.html` | Carrito: cantidades, subtotal y envío |
| `src/producto.html` | Dirección antigua (`producto.html?id=...`): lleva a la página nueva del producto |
| `src/404.html` | Página que muestra GitHub Pages cuando una dirección no existe |
| `src/sitemap.njk` | Genera `sitemap.xml`, la lista de páginas públicas para Google |
| `src/productos-navegador.njk` | Genera `js/productos.js`, los datos que usa el carrito en el navegador |
| `src/js/carrito.js` | Agregar, cambiar cantidad y quitar productos; contador de la cabecera |
| `src/js/filtros.js` | Ordenar y filtrar productos en las páginas de categoría |
| `src/css/estilos.css` | Todos los estilos, divididos en secciones con un índice al inicio |
| `src/img/*.svg` | Logo e ilustraciones de relleno. Cámbialas por fotos reales |
| `src/img/compartir.png` | Imagen que aparece al compartir un enlace de la tienda (1200 × 630) |
| `eleventy.config.js` | Configuración de Eleventy y sus filtros (`precio`, `deCategoria`…) |
| `tests/*.spec.js` | Pruebas automáticas (ver abajo) |
| `package.json`, `playwright.config.js` | Comandos (`npm start`, `npm test`…) y configuración de las pruebas |
| `.github/workflows/pruebas.yml` | Corre las pruebas en cada pull request |
| `.github/workflows/publicar.yml` | Genera, prueba y publica el sitio cuando algo llega a `main` |
| `_site/` | Sitio generado. **No se edita ni se sube a GitHub**: se borra y se vuelve a crear en cada generación |

### Cómo es una página en `src/`

Cada página empieza con sus datos entre dos líneas `---` (esto se llama *front matter*) y
después solo tiene lo que va dentro de `<main>`:

```html
---
titulo: "Tu carrito | DIAMOND LUXURY STORE"
descripcion: "Revisa los productos de tu carrito."
seccion: "carrito"
mainClase: "contenedor"
layout: base.njk
---
<h1>Tu carrito</h1>
...
```

Las categorías y los productos no tienen un archivo cada uno: los generan las
plantillas `src/categoria.njk` y `src/ficha.njk` a partir del catálogo.

`layout: base.njk` le dice a Eleventy que use la plantilla común. `seccion` marca en el
menú dónde estamos. La explicación de cada dato está al inicio de
`src/_includes/base.njk`.

### Cómo agregar o cambiar un producto

1. Abre `src/_data/catalogo.js`.
2. Para cambiar un precio, un nombre o las tallas, edita ese producto y guarda.
3. Para agregar uno, copia un producto de la misma categoría, pégalo en su grupo y
   cambia los datos. El `id` debe ser único, sin espacios ni tildes: define la dirección
   de su página (`producto-<id>.html`).
4. Con `npm start` corriendo, aparece solo en su categoría (y en la portada si tiene
   `destacado: true`), con su propia página.
5. Corre `npm test`: si te equivocaste en algún dato, la prueba te dice qué producto y
   qué campo.

Si `npm start` muestra un error en la terminal, lo más común es que falte una coma entre
productos o una comilla en `catalogo.js`.

### Cómo agregar una categoría

1. En `src/_data/catalogo.js`, agrega un elemento a `CATEGORIAS` con `id`, `nombre` y
   `descripcion`.
2. Agrega productos con esa `categoria`.

Su página (`<id>.html`) y su enlace en el menú se crean solos. Si tiene tallas, agrega
también su texto de ayuda en `NOTAS_TALLAS`.

### Google y redes sociales

Cada página pública lleva, sin que tengas que escribirlo:

- **Dirección canónica:** le dice a Google cuál es la dirección oficial de la página.
- **Open Graph:** título, descripción e imagen que aparecen al compartir el enlace en
  WhatsApp, Facebook o LinkedIn.
- **Datos estructurados** (solo en las fichas): nombre, marca, precio en pesos y si hay
  existencias, en un formato que Google entiende. Con ellos, Google *puede* mostrar el
  precio en los resultados de búsqueda; no está garantizado.

Además se genera **`sitemap.xml`** con todas las páginas públicas. El carrito, la 404 y
`producto.html` llevan `noIndexar: true`: no entran al mapa y Google no las muestra.

**Imagen al compartir:** las redes no muestran imágenes SVG, así que mientras los
productos usen ilustraciones SVG, todas las páginas comparten `img/compartir.png`. Cuando
un producto tenga una foto PNG o JPG en `imagen`, su página usará esa foto
automáticamente.

**Enviar el mapa del sitio a Google (una sola vez):**

1. Entra a [Google Search Console](https://search.google.com/search-console) con tu
   cuenta de Google.
2. Agrega una propiedad de tipo **Prefijo de la URL** con
   `https://don-julio-70.github.io/PROYECTOWEB_TIENDA/`.
3. Para comprobar que eres el dueño, elige el método **Etiqueta HTML**: Google te da una
   etiqueta `<meta name="google-site-verification" ...>`. Pégala en
   `src/_includes/base.njk`, dentro de `<head>`, publica y pulsa **Verificar**.
4. En el menú **Sitemaps**, escribe `sitemap.xml` y pulsa **Enviar**.

Google tarda días o semanas en mostrar páginas nuevas.

**Comprobar cómo se ve (después de publicar):**

- Datos estructurados: [Prueba de resultados enriquecidos](https://search.google.com/test/rich-results)
  con la dirección de una ficha.
- Vista previa al compartir: pega un enlace en un chat de WhatsApp contigo mismo. Si
  cambias la imagen y sigue apareciendo la vieja, es porque WhatsApp guarda las vistas
  previas un tiempo.

**Si algún día usas un dominio propio,** cambia `url` en `src/_data/sitio.js` y todas las
direcciones se actualizan.

### Ordenar y filtrar

En cada categoría hay una barra para **ordenar** (por precio o nombre) y filtrar por
**marca** y por **talla disponible** (las tallas agotadas no cuentan).

- Las opciones de marca y talla salen solas del catálogo: no hay que escribirlas.
- El filtro de talla solo aparece si al menos 2 productos de la categoría tienen tallas
  (en Accesorios solo el cinturón tiene, así que no aparece).
- Los filtros quedan en la dirección de la página, por ejemplo
  `zapatos.html?marca=Vellani&orden=precio-asc`: se conservan al recargar y se pueden
  compartir.
- Sin JavaScript la barra no aparece y se ven todos los productos.

### Cómo funciona el carrito

- Se guarda en el navegador con `localStorage`: sigue ahí aunque cierres la pestaña.
- Solo guarda qué producto, qué talla y cuántas unidades. **El precio siempre se toma de
  los datos del catálogo** (`js/productos.js`, que Eleventy genera desde
  `src/_data/catalogo.js`), así que si cambias un precio, el carrito muestra el nuevo.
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

Entre otras cosas, las pruebas revisan accesibilidad que las herramientas automáticas
no cubren: que con la **letra del celular al 200 %** nada se salga de la pantalla y que,
si la persona pidió **movimiento reducido** en su sistema, no haya animaciones.

**Cuándo correrlas:** antes de subir cualquier cambio.

### Límites conocidos (es una demo)

- **No se puede pagar.** "Finalizar compra" está desactivado: cobrar de verdad necesita
  un servidor y una pasarela de pago.
- El carrito vive en un solo navegador y dispositivo. Si cambias del celular al
  computador, o borras los datos del navegador, el carrito no te sigue.
- No hay control de existencias: solo se marcan a mano las tallas agotadas en
  `src/_data/catalogo.js`.
- El carrito necesita JavaScript. El resto del sitio (categorías y fichas) funciona sin
  él, porque Eleventy genera el HTML completo.
- `404.html` usa direcciones relativas: se ve bien para direcciones como
  `/PROYECTOWEB_TIENDA/algo.html`, pero sin estilos en direcciones con subcarpetas
  (`/PROYECTOWEB_TIENDA/a/b.html`). El sitio no usa subcarpetas, así que es poco probable.
- Las marcas (Nórdika, Casa Ferro, Vellani, Costa Alba, Horalia) son inventadas.
