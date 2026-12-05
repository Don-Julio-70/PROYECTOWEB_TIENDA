/* =========================================================
   DIAMOND LUXURY STORE — Ordenar y filtrar productos
   ---------------------------------------------------------
   Solo se carga en las páginas de categoría.

   Los productos ya están escritos en el HTML (los genera
   Eleventy). Este archivo NO los crea: solo los reordena y
   oculta los que no coinciden. Por eso, si JavaScript falla,
   la lista completa sigue a la vista.

   Cada tarjeta trae sus datos en atributos:
     data-marca="Nórdika" data-precio="389900"
     data-nombre="Zapatillas Aurora" data-tallas="36|37|39"
   (data-tallas solo tiene las tallas NO agotadas)

   Los filtros elegidos se guardan en la dirección de la
   página (zapatos.html?marca=Vellani&orden=precio-asc), así
   que se conservan al recargar o al compartir el enlace.
   ========================================================= */

(function () {
  const formulario = document.querySelector("[data-filtros]");
  if (!formulario) {
    return;
  }

  const lista = document.querySelector("[data-filtros-lista]");
  const resultado = document.querySelector("[data-filtros-resultado]");
  const vacio = document.querySelector("[data-filtros-vacio]");
  const botonesLimpiar = document.querySelectorAll("[data-filtros-limpiar]");
  const botonLimpiarBarra = formulario.querySelector("[data-filtros-limpiar]");

  /* El orden original del HTML es el orden "Recomendados" */
  const tarjetas = Array.from(lista.children);
  const total = tarjetas.length;

  /* Los <select> que existen en esta página (en Accesorios no hay talla) */
  const campos = Array.from(formulario.querySelectorAll("select"));

  const TEXTO_ORDEN = {
    "precio-asc": "de menor a mayor precio",
    "precio-desc": "de mayor a menor precio",
    "nombre": "por nombre"
  };

  function valor(nombre) {
    const campo = formulario.elements[nombre];
    return campo ? campo.value : "";
  }

  function ordenar(lista, orden) {
    const copia = lista.slice();
    if (orden === "precio-asc") {
      copia.sort(function (a, b) { return a.dataset.precio - b.dataset.precio; });
    } else if (orden === "precio-desc") {
      copia.sort(function (a, b) { return b.dataset.precio - a.dataset.precio; });
    } else if (orden === "nombre") {
      copia.sort(function (a, b) { return a.dataset.nombre.localeCompare(b.dataset.nombre, "es"); });
    }
    return copia;
  }

  function coincide(tarjeta, marca, talla) {
    const tallas = tarjeta.dataset.tallas ? tarjeta.dataset.tallas.split("|") : [];
    return (!marca || tarjeta.dataset.marca === marca)
      && (!talla || tallas.includes(talla));
  }

  /* Muestra, oculta y reordena las tarjetas según los filtros */
  function aplicar(guardarEnDireccion) {
    const orden = valor("orden");
    const marca = valor("marca");
    const talla = valor("talla");

    let visibles = 0;
    /* append() mueve una tarjeta al final: añadiéndolas en el nuevo orden,
       quedan ordenadas. Se mueve el HTML (no solo el dibujo), así que el
       lector de pantalla y la tecla Tab siguen el mismo orden que se ve. */
    ordenar(tarjetas, orden).forEach(function (tarjeta) {
      const mostrar = coincide(tarjeta, marca, talla);
      tarjeta.hidden = !mostrar;
      if (mostrar) {
        visibles += 1;
      }
      lista.append(tarjeta);
    });

    /* Mensaje para todos (y que el lector de pantalla anuncia) */
    const partes = [];
    if (marca || talla) {
      partes.push("Mostrando " + visibles + " de " + total + " productos");
    }
    if (orden) {
      partes.push((partes.length ? "ordenados " : "Productos ordenados ") + TEXTO_ORDEN[orden]);
    }
    resultado.textContent = partes.length ? partes.join(", ") + "." : "";

    vacio.hidden = visibles > 0;
    botonLimpiarBarra.hidden = !(orden || marca || talla);

    if (guardarEnDireccion) {
      const parametros = new URLSearchParams();
      campos.forEach(function (campo) {
        if (campo.value) {
          parametros.set(campo.name, campo.value);
        }
      });
      const busqueda = parametros.toString();
      /* replaceState cambia la dirección sin recargar la página
         ni llenar el historial del botón "Atrás" */
      history.replaceState(null, "", busqueda ? "?" + busqueda : window.location.pathname);
    }
  }

  /* Lee los filtros de la dirección. Si un valor no existe en las
     opciones (enlace viejo o mal escrito), se ignora. */
  function leerDireccion() {
    const parametros = new URLSearchParams(window.location.search);
    campos.forEach(function (campo) {
      const deseado = parametros.get(campo.name);
      const existe = Array.from(campo.options).some(function (opcion) {
        return opcion.value === deseado;
      });
      campo.value = existe ? deseado : "";
    });
  }

  formulario.addEventListener("change", function () {
    aplicar(true);
  });

  /* Un <form> se envía con Enter: aquí no hay nada que enviar */
  formulario.addEventListener("submit", function (evento) {
    evento.preventDefault();
  });

  botonesLimpiar.forEach(function (boton) {
    boton.addEventListener("click", function () {
      formulario.reset();
      aplicar(true);
      /* El botón se oculta al limpiar: el foco pasa al primer control */
      campos[0].focus();
    });
  });

  formulario.hidden = false;
  leerDireccion();
  aplicar(false);
})();
