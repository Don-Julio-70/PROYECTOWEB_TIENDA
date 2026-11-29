# PROYECTOWEB_TIENDA

Repositorio para aprender a hacer páginas web profesionales con la ayuda de Claude.

## DIAMOND LUXURY STORE

Sitio estático (solo HTML y CSS, sin frameworks ni JavaScript) de una tienda multimarca
de ropa, zapatos y accesorios. Está pensado primero para celular.

### Cómo ver el sitio: GitHub Pages

GitHub Pages publica gratis los archivos de este repositorio como una página web con su
propia dirección, que puedes abrir desde cualquier celular o computador.

**Activarlo (una sola vez):**

1. En GitHub, entra al repositorio y abre **Settings** (Configuración).
2. En el menú de la izquierda, entra a **Pages**.
3. En **Build and deployment → Source**, elige **Deploy from a branch**.
4. En **Branch**, elige `main` y la carpeta `/ (root)`. Pulsa **Save**.
5. Espera uno o dos minutos y recarga la página de Settings → Pages. Arriba aparece
   el enlace del sitio.

**Dirección del sitio:**

<https://don-julio-70.github.io/PROYECTOWEB_TIENDA/>

**Ten en cuenta:**

- Pages publica lo que está en la rama `main`. Mientras los cambios estén en un pull
  request sin fusionar, no aparecen en el sitio. Cada vez que algo llega a `main`, GitHub
  vuelve a publicar solo en uno o dos minutos.
- Pages es gratis porque el repositorio es público. Si lo vuelves privado, se necesita
  un plan de pago.
- En Pages, las mayúsculas y minúsculas importan: `Zapatos.html` y `zapatos.html` son
  archivos distintos. Escribe los enlaces exactamente igual que el nombre del archivo.

**Para verlo en tu computador mientras editas:** abre `index.html` con doble clic en el
navegador y recarga (`F5`) cada vez que guardes un cambio.

### Archivos

| Archivo | Qué es |
|---|---|
| `index.html` | Portada: banner, categorías, productos destacados y beneficios |
| `ropa.html` | Categoría Ropa |
| `zapatos.html` | Categoría Zapatos |
| `accesorios.html` | Categoría Accesorios |
| `producto.html` | Plantilla de ficha: muestra el producto que diga la dirección, por ejemplo `producto.html?id=bolso-siena` |
| `js/productos.js` | **Los datos de todos los productos.** Es el único lugar donde se escriben |
| `carrito.html` | Carrito: cantidades, subtotal y envío |
| `js/tienda.js` | Arma las tarjetas, los listados y la ficha a partir de los datos |
| `js/carrito.js` | Agregar, cambiar cantidad y quitar productos; contador de la cabecera |
| `css/estilos.css` | Todos los estilos, divididos en 11 secciones con un índice al inicio |
| `img/*.svg` | Logo e ilustraciones de relleno. Cámbialas por fotos reales |
| `tests/*.spec.js` | Pruebas automáticas (ver abajo) |
| `package.json`, `playwright.config.js` | Configuración de las pruebas |
| `.github/workflows/pruebas.yml` | Hace que GitHub corra las pruebas en cada pull request |

### Cómo agregar o cambiar un producto

1. Abre `js/productos.js`.
2. Para cambiar un precio, un nombre o las tallas, edita ese producto y guarda.
3. Para agregar uno, copia un producto de la misma categoría, pégalo en su grupo y
   cambia los datos. El `id` debe ser único, sin espacios ni tildes.
4. Recarga el navegador: el producto aparece solo en su categoría (y en la portada si
   tiene `destacado: true`), con su ficha.

Si algo no aparece, abre la consola del navegador (`F12` → pestaña **Console**): ahí se ve
el error. Lo más común es que falte una coma entre productos o una comilla.

### Cómo funciona el carrito

- Se guarda en el navegador con `localStorage`: sigue ahí aunque cierres la pestaña.
- Solo guarda qué producto, qué talla y cuántas unidades. **El precio siempre se toma de
  `js/productos.js`**, así que si cambias un precio, el carrito muestra el nuevo.
- Máximo 10 unidades por producto y talla.
- Envío gratis desde $300.000. Para cambiar ese monto, edita `ENVIO_GRATIS_DESDE` al
  inicio de `js/carrito.js`.
- Para vaciarlo mientras pruebas: consola del navegador (`F12`) →
  `localStorage.removeItem("dls-carrito")` y recarga.

### Pruebas automáticas

Las pruebas abren un navegador de verdad, recorren la tienda y comprueban que todo
funcione: que no haya enlaces rotos, que las 18 fichas carguen, que el carrito sume bien,
que los datos de `js/productos.js` no tengan errores, etc. Corren en tamaño celular y
escritorio.

**El sitio no necesita nada de esto para funcionar.** Solo hace falta para correr las
pruebas.

**En GitHub:** corren solas en cada pull request. En el PR aparece una marca verde si
todo pasó o roja si algo falló; en ese caso, entra a **Details** para ver qué prueba
falló y por qué.

**En tu computador (opcional):**

1. Instala [Node.js](https://nodejs.org/) versión 20 o superior (la opción "LTS").
2. Abre una terminal en la carpeta del proyecto y corre, una sola vez:

   ```bash
   npm install
   ```

   ```bash
   npx playwright install chromium
   ```

3. Cada vez que quieras probar:

   ```bash
   npm test
   ```

   Para ver las pruebas paso a paso en una ventana:

   ```bash
   npm run test:ver
   ```

**Cuándo correrlas:** después de editar `js/productos.js` o cualquier archivo `.js`.
Si una prueba de `tests/datos.spec.js` falla, el mensaje te dice qué producto y qué
campo están mal.

### Límites conocidos (es una demo)

- **No se puede pagar.** "Finalizar compra" está desactivado: cobrar de verdad necesita
  un servidor y una pasarela de pago.
- El carrito vive en un solo navegador y dispositivo. Si cambias del celular al
  computador, o borras los datos del navegador, el carrito no te sigue.
- No hay control de existencias: solo se marcan a mano las tallas agotadas en
  `js/productos.js`.
- Los productos se muestran con JavaScript. Si está desactivado, las páginas muestran un
  aviso en vez de los productos, y los buscadores como Google los ven peor que si
  estuvieran escritos en el HTML.
- La cabecera y el pie de página están copiados en cada página. Si cambias el menú,
  cámbialo en todos los archivos `.html`.
- Las marcas (Nórdika, Casa Ferro, Vellani, Costa Alba, Horalia) son inventadas.
