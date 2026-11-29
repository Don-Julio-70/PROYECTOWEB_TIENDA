/* =========================================================
   DIAMOND LUXURY STORE — Lógica de la tienda
   ---------------------------------------------------------
   Toma los datos de productos.js y arma en cada página lo
   que corresponda:
   - Portada:     los productos destacados
   - Categoría:   los productos de esa categoría
   - Ficha:       el producto indicado en la dirección (?id=...)

   Cómo sabe qué hacer: busca en el HTML elementos con
   atributos "data-..." (por ejemplo data-categoria="ropa").
   Si el elemento no está en la página, esa parte no se ejecuta.

   Índice
   1. Utilidades
   2. Tarjeta de producto
   3. Listados (portada y categorías)
   4. Ficha de producto
   5. Arranque
   ========================================================= */


/* =========================================================
   1. UTILIDADES
   ========================================================= */

/* 389900 → "$389.900" */
function formatearPrecio(valor) {
  return "$" + valor.toLocaleString("es-CO");
}

/* Crea un elemento HTML con una clase y un texto opcionales.
   Usamos textContent (y no innerHTML) para que el texto se
   muestre tal cual y nunca se interprete como código HTML. */
function crearElemento(etiqueta, clase, texto) {
  const elemento = document.createElement(etiqueta);
  if (clase) {
    elemento.className = clase;
  }
  if (texto !== undefined) {
    elemento.textContent = texto;
  }
  return elemento;
}

function buscarProducto(id) {
  return PRODUCTOS.find(function (producto) {
    return producto.id === id;
  });
}

const NOMBRES_CATEGORIA = {
  ropa: "Ropa",
  zapatos: "Zapatos",
  accesorios: "Accesorios"
};


/* =========================================================
   2. TARJETA DE PRODUCTO
   nivelTitulo: "h2" en las categorías (van bajo el h1)
                "h3" en la portada (van bajo el h2 "Destacados")
   ========================================================= */
function crearTarjeta(producto, nivelTitulo) {
  const tarjeta = crearElemento("li", "producto-tarjeta");
  const enlace = document.createElement("a");
  enlace.href = "producto.html?id=" + encodeURIComponent(producto.id);

  const imagen = document.createElement("img");
  imagen.src = producto.imagen;
  imagen.alt = "";          // decorativa: el nombre ya está en el enlace
  imagen.width = 200;
  imagen.height = 200;

  enlace.append(
    imagen,
    crearElemento("p", "etiqueta", producto.marca),
    crearElemento(nivelTitulo, "producto-tarjeta__nombre", producto.nombre),
    crearElemento("p", "precio", formatearPrecio(producto.precio))
  );
  tarjeta.append(enlace);
  return tarjeta;
}


/* =========================================================
   3. LISTADOS
   ========================================================= */

/* Portada: <ul data-destacados> */
function pintarDestacados() {
  const lista = document.querySelector("[data-destacados]");
  if (!lista) {
    return;
  }
  PRODUCTOS
    .filter(function (producto) { return producto.destacado; })
    .forEach(function (producto) {
      lista.append(crearTarjeta(producto, "h3"));
    });
}

/* Categoría: <ul data-categoria="ropa"> */
function pintarCategoria() {
  const lista = document.querySelector("[data-categoria]");
  if (!lista) {
    return;
  }
  const categoria = lista.dataset.categoria;
  const productos = PRODUCTOS.filter(function (producto) {
    return producto.categoria === categoria;
  });

  productos.forEach(function (producto) {
    lista.append(crearTarjeta(producto, "h2"));
  });

  const contador = document.querySelector("[data-contador]");
  if (contador) {
    contador.textContent = productos.length === 1
      ? "1 producto"
      : productos.length + " productos";
  }
}


/* =========================================================
   4. FICHA DE PRODUCTO
   ========================================================= */
function pintarFicha() {
  const ficha = document.querySelector("[data-ficha]");
  if (!ficha) {
    return;
  }

  /* Lee el id de la dirección: producto.html?id=bolso-siena */
  const id = new URLSearchParams(window.location.search).get("id");
  const producto = buscarProducto(id);

  if (!producto) {
    document.title = "Producto no encontrado | DIAMOND LUXURY STORE";
    document.querySelector("[data-no-encontrado]").hidden = false;
    return;
  }

  const categoria = NOMBRES_CATEGORIA[producto.categoria];

  /* Título de la pestaña del navegador */
  document.title = producto.nombre + " · " + producto.marca + " | DIAMOND LUXURY STORE";

  /* Ruta de navegación: Inicio › Categoría › Producto */
  const enlaceCategoria = document.querySelector("[data-ficha-categoria]");
  enlaceCategoria.href = producto.categoria + ".html";
  enlaceCategoria.textContent = categoria;
  document.querySelector("[data-ficha-migas-nombre]").textContent = producto.nombre;

  /* Imagen y datos principales */
  const imagen = document.querySelector("[data-ficha-imagen]");
  imagen.src = producto.imagen;
  imagen.alt = producto.nombre + " de " + producto.marca;

  document.querySelector("[data-ficha-marca]").textContent = producto.marca;
  document.querySelector("[data-ficha-nombre]").textContent = producto.nombre;
  document.querySelector("[data-ficha-precio]").textContent = formatearPrecio(producto.precio);
  document.querySelector("[data-ficha-resumen]").textContent = producto.resumen;
  document.querySelector("[data-ficha-descripcion]").textContent = producto.descripcion;
  document.querySelector("[data-ficha-id]").value = producto.id;

  const listaMateriales = document.querySelector("[data-ficha-materiales]");
  producto.materiales.forEach(function (material) {
    listaMateriales.append(crearElemento("li", null, material));
  });

  pintarTallas(producto);

  ficha.hidden = false;
}

/* Arma los botones de talla. Si el producto no tiene tallas
   (un bolso, un reloj), el selector queda oculto. */
function pintarTallas(producto) {
  const fieldset = document.querySelector("[data-tallas]");
  if (producto.tallas.length === 0) {
    fieldset.hidden = true;
    return;
  }

  const contenedor = fieldset.querySelector("[data-tallas-opciones]");
  const agotadas = producto.agotadas || [];

  producto.tallas.forEach(function (talla, posicion) {
    const idInput = "talla-" + talla;

    const input = document.createElement("input");
    input.type = "radio";
    input.name = "talla";
    input.value = talla;
    input.id = idInput;
    /* Con "required" en uno solo basta: el navegador exige
       que se marque alguno del grupo antes de enviar */
    if (posicion === 0) {
      input.required = true;
    }

    const etiqueta = document.createElement("label");
    etiqueta.htmlFor = idInput;
    etiqueta.textContent = talla;

    if (agotadas.includes(talla)) {
      input.disabled = true;
      etiqueta.append(crearElemento("span", "visualmente-oculto", " (agotada)"));
    }

    contenedor.append(input, etiqueta);
  });

  /* Texto de ayuda: el propio del producto o el de su categoría */
  let ayuda = producto.notaTallas || NOTAS_TALLAS[producto.categoria] || "";
  if (agotadas.length === 1) {
    ayuda += " La talla " + agotadas[0] + " está agotada.";
  } else if (agotadas.length > 1) {
    ayuda += " Tallas agotadas: " + agotadas.join(", ") + ".";
  }
  fieldset.querySelector("[data-tallas-ayuda]").textContent = ayuda.trim();
}


/* =========================================================
   5. ARRANQUE
   Los <script> llevan "defer": se ejecutan cuando el HTML ya
   está listo, así que podemos llamar las funciones de una vez.
   ========================================================= */
pintarDestacados();
pintarCategoria();
pintarFicha();
