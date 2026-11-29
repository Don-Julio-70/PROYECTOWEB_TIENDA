/* =========================================================
   DIAMOND LUXURY STORE — Datos del catálogo
   ---------------------------------------------------------
   Este es el ÚNICO lugar donde se escriben los productos y
   las categorías. Con estos datos, Eleventy genera:
   - las páginas de categoría (ropa.html, zapatos.html, ...)
   - una página por producto (producto-bolso-siena.html, ...)
   - los destacados de la portada
   - js/productos.js, que usa el carrito en el navegador

   Para agregar un producto, copia uno de la misma categoría,
   pégalo al final de su grupo y cambia los datos. Su página
   se crea sola. Después corre "npm test": si algún dato está
   mal, la prueba te dice cuál.

   Campos de cada producto:
   - id          Texto único, sin espacios ni tildes. Define la
                 dirección: producto-zapatillas-aurora.html
   - nombre      Nombre que se muestra
   - marca       Marca del producto
   - categoria   El id de una de las CATEGORIAS de abajo
   - precio      Número en pesos, SIN puntos: 389900
   - imagen      Ruta de la imagen
   - destacado   true si aparece en la portada (opcional)
   - resumen     Una línea corta bajo el precio
   - descripcion Párrafo de la ficha
   - materiales  Lista de materiales y cuidados
   - tallas      Lista de tallas. Vacía [] si no tiene tallas
   - agotadas    Tallas sin existencias (opcional)
   - notaTallas  Texto de ayuda propio (opcional). Si no está,
                 se usa el de su categoría (ver NOTAS_TALLAS)
   ========================================================= */

/* Categorías: el orden es el del menú */
const CATEGORIAS = [
  {
    id: "ropa",
    nombre: "Ropa",
    descripcion: "Camisas, pantalones, chaquetas, vestidos y suéteres de marcas seleccionadas."
  },
  {
    id: "zapatos",
    nombre: "Zapatos",
    descripcion: "Zapatillas, botines, mocasines, sandalias y tacones de marcas seleccionadas."
  },
  {
    id: "accesorios",
    nombre: "Accesorios",
    descripcion: "Bolsos, relojes, gafas, cinturones, billeteras y joyería de marcas seleccionadas."
  }
];

const NOTAS_TALLAS = {
  zapatos: "Numeración europea (EU).",
  ropa: "Tallas estándar. Si dudas entre dos, elige la mayor."
};

const PRODUCTOS = [

  /* ---------------- ZAPATOS ---------------- */
  {
    id: "zapatillas-aurora",
    nombre: "Zapatillas Aurora",
    marca: "Nórdika",
    categoria: "zapatos",
    precio: 389900,
    imagen: "img/zapatilla.svg",
    destacado: true,
    resumen: "Cuero blanco · Suela de goma · Plantilla acolchada",
    descripcion: "Zapatillas de perfil bajo hechas en cuero liso, con costuras a la vista y suela de goma cosida. Combinan con jeans, pantalón de lino o vestido.",
    materiales: ["Exterior: cuero de vaca", "Forro: textil transpirable", "Suela: goma natural", "Limpiar con un paño húmedo. No lavar en lavadora."],
    tallas: ["36", "37", "38", "39", "40", "41", "42", "43"],
    agotadas: ["38"]
  },
  {
    id: "botin-chelsea",
    nombre: "Botín Chelsea",
    marca: "Casa Ferro",
    categoria: "zapatos",
    precio: 459900,
    imagen: "img/botin.svg",
    resumen: "Gamuza café · Elástico lateral · Tacón de 3 cm",
    descripcion: "Botín clásico sin cordones, con elástico a los lados para ponerlo y quitarlo con facilidad. Va bien con pantalón recto o jeans ajustados.",
    materiales: ["Exterior: gamuza", "Forro: cuero", "Suela: goma con relieve", "Cepillar en seco. Usar protector para gamuza."],
    tallas: ["38", "39", "40", "41", "42", "43", "44"],
    agotadas: ["41"]
  },
  {
    id: "mocasin-milano",
    nombre: "Mocasín Milano",
    marca: "Vellani",
    categoria: "zapatos",
    precio: 329900,
    imagen: "img/mocasin.svg",
    resumen: "Cuero negro · Costura a mano · Suela flexible",
    descripcion: "Mocasín de cuero con costura visible en la parte superior. Liviano y flexible, pensado para usar todo el día.",
    materiales: ["Exterior: cuero de vaca", "Forro: cuero", "Suela: cuero con taco de goma", "Limpiar con crema para cuero del mismo color."],
    tallas: ["38", "39", "40", "41", "42", "43"]
  },
  {
    id: "sandalia-brisa",
    nombre: "Sandalia Brisa",
    marca: "Costa Alba",
    categoria: "zapatos",
    precio: 219900,
    imagen: "img/sandalia.svg",
    resumen: "Tiras de cuero · Plantilla anatómica",
    descripcion: "Sandalia plana con dos tiras de cuero y plantilla que se adapta al pie. Ideal para clima cálido.",
    materiales: ["Tiras: cuero", "Plantilla: cuero sobre corcho", "Suela: goma", "Evitar el agua y secar a la sombra."],
    tallas: ["35", "36", "37", "38", "39", "40"],
    agotadas: ["35"]
  },
  {
    id: "tacon-clasico",
    nombre: "Tacón Clásico",
    marca: "Vellani",
    categoria: "zapatos",
    precio: 419900,
    imagen: "img/tacon.svg",
    resumen: "Charol negro · Tacón de 7 cm",
    descripcion: "Zapato de tacón medio con punta suave y acabado en charol. Un básico para ocasiones formales.",
    materiales: ["Exterior: charol", "Forro: cuero", "Tacón: 7 cm", "Limpiar con un paño suave y seco."],
    tallas: ["35", "36", "37", "38", "39", "40"]
  },
  {
    id: "tenis-urbano",
    nombre: "Tenis Urbano",
    marca: "Nórdika",
    categoria: "zapatos",
    precio: 299900,
    imagen: "img/zapatilla.svg",
    resumen: "Lona y cuero · Suela ligera",
    descripcion: "Tenis livianos de lona con refuerzos de cuero. Pensados para caminar la ciudad.",
    materiales: ["Exterior: lona y cuero", "Forro: algodón", "Suela: goma ligera", "Lavar a mano con agua fría."],
    tallas: ["37", "38", "39", "40", "41", "42", "43"]
  },

  /* ---------------- ROPA ---------------- */
  {
    id: "camisa-lino-blanco",
    nombre: "Camisa Lino Blanco",
    marca: "Casa Ferro",
    categoria: "ropa",
    precio: 249900,
    imagen: "img/camisa.svg",
    destacado: true,
    resumen: "100 % lino · Corte regular",
    descripcion: "Camisa de lino fresco con cuello clásico y botones de nácar. Se lleva por dentro o por fuera.",
    materiales: ["Tela: 100 % lino", "Botones: nácar", "Lavar a máquina en ciclo suave. Planchar húmeda."],
    tallas: ["S", "M", "L", "XL"]
  },
  {
    id: "pantalon-sastre",
    nombre: "Pantalón Sastre",
    marca: "Casa Ferro",
    categoria: "ropa",
    precio: 299900,
    imagen: "img/pantalon.svg",
    resumen: "Lana fría · Bota recta",
    descripcion: "Pantalón de vestir con pinza delantera y bota recta. Tela que no se arruga con facilidad.",
    materiales: ["Tela: lana fría con poliéster", "Forro: viscosa", "Lavado en seco."],
    tallas: ["28", "30", "32", "34", "36"],
    agotadas: ["28"],
    notaTallas: "Talla según la medida de cintura en pulgadas."
  },
  {
    id: "chaqueta-montana",
    nombre: "Chaqueta Montaña",
    marca: "Nórdika",
    categoria: "ropa",
    precio: 589900,
    imagen: "img/chaqueta.svg",
    resumen: "Impermeable · Capucha desmontable",
    descripcion: "Chaqueta impermeable con cierre central, bolsillos con cremallera y capucha que se puede quitar.",
    materiales: ["Exterior: poliéster impermeable", "Forro: malla", "Lavar a mano. No usar secadora."],
    tallas: ["S", "M", "L", "XL"],
    agotadas: ["S"]
  },
  {
    id: "vestido-riviera",
    nombre: "Vestido Riviera",
    marca: "Vellani",
    categoria: "ropa",
    precio: 459900,
    imagen: "img/vestido.svg",
    resumen: "Seda · Largo midi",
    descripcion: "Vestido de seda con tiras delgadas y cinturilla marcada. Largo a media pierna.",
    materiales: ["Tela: 100 % seda", "Forro: viscosa", "Lavado en seco."],
    tallas: ["XS", "S", "M", "L"]
  },
  {
    id: "sueter-merino",
    nombre: "Suéter Merino",
    marca: "Nórdika",
    categoria: "ropa",
    precio: 349900,
    imagen: "img/sueter.svg",
    resumen: "Lana merino · Cuello redondo",
    descripcion: "Suéter tejido en lana merino fina: abriga sin pesar y no pica.",
    materiales: ["Tela: 100 % lana merino", "Lavar a mano con agua fría. Secar extendido."],
    tallas: ["S", "M", "L", "XL"]
  },
  {
    id: "camisa-oxford",
    nombre: "Camisa Oxford",
    marca: "Costa Alba",
    categoria: "ropa",
    precio: 219900,
    imagen: "img/camisa.svg",
    resumen: "Algodón oxford · Cuello con botones",
    descripcion: "Camisa de algodón grueso tipo oxford con cuello abotonado. Formal o casual según cómo la combines.",
    materiales: ["Tela: 100 % algodón", "Lavar a máquina con agua fría."],
    tallas: ["S", "M", "L", "XL"],
    agotadas: ["XL"]
  },

  /* ---------------- ACCESORIOS ---------------- */
  {
    id: "bolso-siena",
    nombre: "Bolso Siena",
    marca: "Vellani",
    categoria: "accesorios",
    precio: 529900,
    imagen: "img/bolso.svg",
    destacado: true,
    resumen: "Cuero granulado · Cierre metálico",
    descripcion: "Bolso de mano estructurado con asa superior y cierre dorado. Cabe un celular, billetera y llaves.",
    materiales: ["Exterior: cuero granulado", "Forro: algodón", "Herrajes: metal dorado", "Guardar en su bolsa de tela."],
    tallas: []
  },
  {
    id: "reloj-clasico",
    nombre: "Reloj Clásico 38 mm",
    marca: "Horalia",
    categoria: "accesorios",
    precio: 689900,
    imagen: "img/reloj.svg",
    destacado: true,
    resumen: "Caja de acero · Correa de cuero",
    descripcion: "Reloj análogo de caja delgada y esfera limpia. Resistente a salpicaduras, no apto para nadar.",
    materiales: ["Caja: acero inoxidable de 38 mm", "Correa: cuero", "Cristal: mineral", "Resistencia al agua: 3 ATM."],
    tallas: []
  },
  {
    id: "gafas-marea",
    nombre: "Gafas de Sol Marea",
    marca: "Costa Alba",
    categoria: "accesorios",
    precio: 279900,
    imagen: "img/gafas.svg",
    resumen: "Lentes polarizados · Protección UV400",
    descripcion: "Gafas de sol con montura de acetato y lentes polarizados que reducen el reflejo.",
    materiales: ["Montura: acetato", "Lentes: policarbonato polarizado", "Incluye estuche y paño."],
    tallas: []
  },
  {
    id: "cinturon-cuero",
    nombre: "Cinturón de Cuero",
    marca: "Casa Ferro",
    categoria: "accesorios",
    precio: 159900,
    imagen: "img/cinturon.svg",
    resumen: "Cuero liso · Hebilla dorada",
    descripcion: "Cinturón de cuero de 3,5 cm de ancho con hebilla clásica. Sirve para pantalón de vestir o jeans.",
    materiales: ["Cuero de vaca", "Hebilla: metal dorado"],
    tallas: ["85", "90", "95", "100", "105"],
    notaTallas: "Largo total en centímetros."
  },
  {
    id: "billetera-slim",
    nombre: "Billetera Slim",
    marca: "Vellani",
    categoria: "accesorios",
    precio: 189900,
    imagen: "img/billetera.svg",
    resumen: "Cuero · 6 tarjetas",
    descripcion: "Billetera delgada con espacio para seis tarjetas y billetes doblados.",
    materiales: ["Exterior: cuero de vaca", "Interior: cuero y textil"],
    tallas: []
  },
  {
    id: "collar-gota",
    nombre: "Collar Gota",
    marca: "Horalia",
    categoria: "accesorios",
    precio: 249900,
    imagen: "img/collar.svg",
    resumen: "Plata con baño de oro · 45 cm",
    descripcion: "Collar de cadena fina con dije en forma de gota. Largo ajustable.",
    materiales: ["Plata 925 con baño de oro", "Largo: 45 cm con extensión de 5 cm", "Guardar seco y lejos de perfumes."],
    tallas: []
  }
];

/* Eleventy lee lo que se exporta aquí como "catalogo":
   en las plantillas se usa catalogo.productos, catalogo.categorias, etc. */
module.exports = {
  categorias: CATEGORIAS,
  notasTallas: NOTAS_TALLAS,
  productos: PRODUCTOS
};
