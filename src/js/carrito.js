/* =========================================================
   DIAMOND LUXURY STORE — Carrito de compras
   ---------------------------------------------------------
   El carrito se guarda en el navegador con localStorage:
   sigue ahí aunque cierres la pestaña, pero solo en ESE
   navegador y ESE dispositivo.

   Qué se guarda: una lista de líneas como esta
     [{ "id": "camisa-lino-blanco", "talla": "M", "cantidad": 2 }]
   El precio NO se guarda: siempre se toma de productos.js,
   así nunca se muestra un precio viejo.

   Necesita que antes se cargue js/productos.js (la lista
   PRODUCTOS), que Eleventy genera desde src/_data/catalogo.js.

   Índice
   0. Utilidades
   1. Guardar y leer
   2. Operaciones del carrito
   3. Contador de la cabecera
   4. Botón "Agregar al carrito" de la ficha
   5. Página del carrito
   6. Arranque
   ========================================================= */

const CLAVE_CARRITO = "dls-carrito";
const CANTIDAD_MAXIMA = 10;
const ENVIO_GRATIS_DESDE = 300000;


/* =========================================================
   0. UTILIDADES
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


/* =========================================================
   1. GUARDAR Y LEER
   localStorage solo guarda texto. JSON.stringify convierte la
   lista en texto y JSON.parse la convierte de nuevo en lista.
   Todo va dentro de try/catch: si el navegador bloquea el
   almacenamiento (modo privado, permisos) o el texto guardado
   está dañado, la tienda sigue funcionando con un carrito vacío.
   ========================================================= */
function leerCarrito() {
  try {
    const datos = JSON.parse(localStorage.getItem(CLAVE_CARRITO) || "[]");
    if (!Array.isArray(datos)) {
      return [];
    }
    /* Descarta líneas dañadas o de productos que ya no existen */
    return datos.filter(function (linea) {
      return linea
        && buscarProducto(linea.id)
        && Number.isInteger(linea.cantidad)
        && linea.cantidad >= 1
        && linea.cantidad <= CANTIDAD_MAXIMA;
    });
  } catch (error) {
    return [];
  }
}

function guardarCarrito(lineas) {
  try {
    localStorage.setItem(CLAVE_CARRITO, JSON.stringify(lineas));
    return true;
  } catch (error) {
    return false;
  }
}


/* =========================================================
   2. OPERACIONES DEL CARRITO
   Cada línea se identifica por producto + talla: la misma
   camisa en talla M y en talla L son dos líneas distintas.
   ========================================================= */
function claveLinea(id, talla) {
  return id + "|" + (talla || "");
}

function agregarAlCarrito(id, talla) {
  const lineas = leerCarrito();
  const existente = lineas.find(function (linea) {
    return claveLinea(linea.id, linea.talla) === claveLinea(id, talla);
  });

  if (existente) {
    if (existente.cantidad >= CANTIDAD_MAXIMA) {
      return { ok: false, motivo: "maximo" };
    }
    existente.cantidad += 1;
  } else {
    lineas.push({ id: id, talla: talla || null, cantidad: 1 });
  }

  if (!guardarCarrito(lineas)) {
    return { ok: false, motivo: "almacenamiento" };
  }
  actualizarContador();
  return { ok: true };
}

function cambiarCantidad(clave, nuevaCantidad) {
  const lineas = leerCarrito();
  const linea = lineas.find(function (l) {
    return claveLinea(l.id, l.talla) === clave;
  });
  if (!linea) {
    return;
  }
  linea.cantidad = Math.min(CANTIDAD_MAXIMA, Math.max(1, nuevaCantidad));
  guardarCarrito(lineas);
  actualizarContador();
}

function quitarDelCarrito(clave) {
  const lineas = leerCarrito().filter(function (l) {
    return claveLinea(l.id, l.talla) !== clave;
  });
  guardarCarrito(lineas);
  actualizarContador();
}

function contarUnidades(lineas) {
  return lineas.reduce(function (suma, linea) {
    return suma + linea.cantidad;
  }, 0);
}

function calcularSubtotal(lineas) {
  return lineas.reduce(function (suma, linea) {
    return suma + buscarProducto(linea.id).precio * linea.cantidad;
  }, 0);
}

function textoUnidades(cantidad) {
  return cantidad === 1 ? "1 producto" : cantidad + " productos";
}


/* =========================================================
   3. CONTADOR DE LA CABECERA
   ========================================================= */
function actualizarContador() {
  const unidades = contarUnidades(leerCarrito());
  const enlace = document.querySelector("[data-carrito-enlace]");
  const numero = document.querySelector("[data-carrito-cantidad]");
  if (!enlace || !numero) {
    return;
  }
  numero.textContent = unidades;
  numero.hidden = unidades === 0;
  /* aria-label: lo que lee un lector de pantalla en vez del ícono */
  enlace.setAttribute("aria-label", unidades === 0
    ? "Carrito, vacío"
    : "Carrito, " + textoUnidades(unidades));
}


/* =========================================================
   4. BOTÓN "AGREGAR AL CARRITO" DE LA FICHA
   ========================================================= */
function conectarFormularioFicha() {
  const formulario = document.querySelector("[data-form-compra]");
  if (!formulario) {
    return;
  }
  const mensaje = document.querySelector("[data-mensaje-carrito]");

  /* "submit" solo ocurre si el navegador ya validó el formulario
     (por ejemplo, que se haya elegido una talla) */
  formulario.addEventListener("submit", function (evento) {
    evento.preventDefault();   // evita que la página se recargue

    const datos = new FormData(formulario);
    const id = datos.get("id");
    const talla = datos.get("talla");   // null si el producto no tiene tallas
    const producto = buscarProducto(id);
    const resultado = agregarAlCarrito(id, talla);

    mensaje.textContent = "";
    if (resultado.ok) {
      const texto = talla
        ? "Agregaste " + producto.nombre + ", talla " + talla + ", al carrito. "
        : "Agregaste " + producto.nombre + " al carrito. ";
      const enlace = crearElemento("a", null, "Ver carrito");
      enlace.href = "carrito.html";
      mensaje.append(texto, enlace);
    } else if (resultado.motivo === "maximo") {
      mensaje.textContent = "Ya tienes " + CANTIDAD_MAXIMA + " unidades de este producto, el máximo por compra.";
    } else {
      mensaje.textContent = "No se pudo guardar el carrito. Revisa que tu navegador permita guardar datos de este sitio.";
    }
  });
}


/* =========================================================
   5. PÁGINA DEL CARRITO
   Cada vez que algo cambia, se borra la lista y se vuelve a
   dibujar completa. Es lo más simple y, con pocos productos,
   es instantáneo.
   ========================================================= */
function crearLineaCarrito(linea) {
  const producto = buscarProducto(linea.id);
  const clave = claveLinea(linea.id, linea.talla);
  const urlFicha = "producto-" + encodeURIComponent(producto.id) + ".html";

  const item = crearElemento("li", "linea");
  item.dataset.linea = clave;

  const imagen = document.createElement("img");
  imagen.className = "linea__imagen";
  imagen.src = producto.imagen;
  imagen.alt = "";
  imagen.width = 80;
  imagen.height = 80;

  const datos = crearElemento("div", "linea__datos");
  const titulo = crearElemento("h2", "linea__nombre");
  const enlace = crearElemento("a", null, producto.nombre);
  enlace.href = urlFicha;
  titulo.append(enlace);

  const detalle = (linea.talla ? "Talla " + linea.talla + " · " : "")
    + formatearPrecio(producto.precio) + " c/u";

  /* Controles de cantidad: − 2 + */
  const cantidad = crearElemento("div", "cantidad");
  cantidad.setAttribute("role", "group");
  cantidad.setAttribute("aria-label", "Cantidad de " + producto.nombre);

  const restar = crearElemento("button", "cantidad__boton", "−");
  restar.type = "button";
  restar.dataset.accion = "restar";
  restar.setAttribute("aria-label", "Quitar una unidad");
  restar.disabled = linea.cantidad <= 1;

  const valor = crearElemento("span", "cantidad__valor", String(linea.cantidad));

  const sumar = crearElemento("button", "cantidad__boton", "+");
  sumar.type = "button";
  sumar.dataset.accion = "sumar";
  sumar.setAttribute("aria-label", "Agregar una unidad");
  sumar.disabled = linea.cantidad >= CANTIDAD_MAXIMA;

  cantidad.append(restar, valor, sumar);

  const quitar = crearElemento("button", "linea__quitar", "Quitar");
  quitar.type = "button";
  quitar.dataset.accion = "quitar";
  quitar.setAttribute("aria-label", "Quitar " + producto.nombre + " del carrito");

  const acciones = crearElemento("div", "linea__acciones");
  acciones.append(cantidad, quitar);

  datos.append(
    crearElemento("p", "etiqueta", producto.marca),
    titulo,
    crearElemento("p", "linea__detalle", detalle),
    acciones
  );

  const subtotal = crearElemento("p", "linea__subtotal",
    formatearPrecio(producto.precio * linea.cantidad));

  item.append(imagen, datos, subtotal);
  return item;
}

function pintarCarrito() {
  const pagina = document.querySelector("[data-carrito-pagina]");
  if (!pagina) {
    return;
  }
  const lineas = leerCarrito();
  const vacio = document.querySelector("[data-carrito-vacio]");
  const contenido = document.querySelector("[data-carrito-contenido]");

  if (lineas.length === 0) {
    vacio.hidden = false;
    contenido.hidden = true;
    return;
  }
  vacio.hidden = true;
  contenido.hidden = false;

  const lista = document.querySelector("[data-carrito-lista]");
  lista.replaceChildren();   // borra lo que había
  lineas.forEach(function (linea) {
    lista.append(crearLineaCarrito(linea));
  });

  /* Resumen */
  const unidades = contarUnidades(lineas);
  const subtotal = calcularSubtotal(lineas);
  const envioGratis = subtotal >= ENVIO_GRATIS_DESDE;

  document.querySelector("[data-resumen-unidades]").textContent = "Subtotal (" + textoUnidades(unidades) + ")";
  document.querySelector("[data-resumen-subtotal]").textContent = formatearPrecio(subtotal);
  document.querySelector("[data-resumen-envio]").textContent = envioGratis ? "Gratis" : "Se calcula al pagar";
  document.querySelector("[data-resumen-total-texto]").textContent = envioGratis ? "Total" : "Total sin envío";
  document.querySelector("[data-resumen-total]").textContent = formatearPrecio(subtotal);
  document.querySelector("[data-resumen-falta]").textContent = envioGratis
    ? "Tu pedido tiene envío gratis."
    : "Te faltan " + formatearPrecio(ENVIO_GRATIS_DESDE - subtotal) + " para el envío gratis.";
}

/* Anuncia cambios a quien usa lector de pantalla (región role="status") */
function anunciar(texto) {
  const region = document.querySelector("[data-carrito-anuncio]");
  if (region) {
    region.textContent = texto;
  }
}

function conectarPaginaCarrito() {
  const lista = document.querySelector("[data-carrito-lista]");
  if (!lista) {
    return;
  }

  /* Un solo "escuchador" para toda la lista: se fija en qué botón
     se hizo clic gracias a data-accion (esto se llama delegación) */
  lista.addEventListener("click", function (evento) {
    const boton = evento.target.closest("[data-accion]");
    if (!boton) {
      return;
    }
    const clave = boton.closest("[data-linea]").dataset.linea;
    const accion = boton.dataset.accion;
    const linea = leerCarrito().find(function (l) {
      return claveLinea(l.id, l.talla) === clave;
    });
    if (!linea) {
      return;
    }
    const nombre = buscarProducto(linea.id).nombre;

    if (accion === "quitar") {
      quitarDelCarrito(clave);
      pintarCarrito();
      anunciar(nombre + " se quitó del carrito.");
      /* El botón ya no existe: llevamos el foco al título */
      document.querySelector("[data-carrito-titulo]").focus();
      return;
    }

    const nueva = accion === "sumar" ? linea.cantidad + 1 : linea.cantidad - 1;
    cambiarCantidad(clave, nueva);
    pintarCarrito();
    anunciar("Cantidad de " + nombre + ": " + Math.min(CANTIDAD_MAXIMA, Math.max(1, nueva)) + ".");

    /* Al redibujar se pierde el foco: lo devolvemos al mismo botón,
       o al otro si este quedó desactivado (llegó a 1 o al máximo) */
    const fila = document.querySelector('[data-linea="' + CSS.escape(clave) + '"]');
    const mismo = fila.querySelector('[data-accion="' + accion + '"]');
    const otro = fila.querySelector('[data-accion="' + (accion === "sumar" ? "restar" : "sumar") + '"]');
    (mismo.disabled ? otro : mismo).focus();
  });
}


/* =========================================================
   6. ARRANQUE
   ========================================================= */
actualizarContador();
conectarFormularioFicha();
pintarCarrito();
conectarPaginaCarrito();

/* Si el carrito cambia en otra pestaña, esta se actualiza sola */
window.addEventListener("storage", function (evento) {
  if (evento.key === CLAVE_CARRITO) {
    actualizarContador();
    pintarCarrito();
  }
});
