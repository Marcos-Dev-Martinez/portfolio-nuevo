// ════════════════════════════════════════════════════════════════
// AJUSTES DE LA WEB
// Lo que cambia de un día para otro está aquí. Se guarda, se sube a
// GitHub y la web se publica sola con el cambio puesto.
// ════════════════════════════════════════════════════════════════

export default {
  nombre: 'Marcos Martínez',
  oficio: 'Desarrollador web y de apps, estudiante de Sistemas y Redes',

  // DOMINIO, sin barra al final. Si se deja vacío, la web se pone en pruebas
  // y Google no la guarda.
  url: 'https://marcosmartinezdev.com',

  // GOOGLE ANALYTICS. Vacío = no se carga y no sale el aviso de cookies.
  // Cuando lo tengas: googleAnalytics: 'G-XXXXXXXXXX'
  // El aviso, la política de cookies y la de privacidad cambian solos.
  googleAnalytics: 'G-N8GND4N2SW',

  // CLOUDFLARE WEB ANALYTICS (sin cookies). Es el «token» del código que
  // te da Cloudflare. Vacío = apagado.
  cloudflareAnalytics: '14b155df11e64a409e7fad497daca801',

  // GOOGLE SEARCH CONSOLE. Solo si eliges verificar con «etiqueta HTML».
  searchConsole: '',

  // AVISO A BING (IndexNow). Con cada push se le dice qué páginas han cambiado.
  // No es una contraseña: la web la enseña en /<clave>.txt para demostrar que es
  // tuya. Vacía = no se avisa.
  indexNow: 'fea1e1ac6e2995d8a3f31a4e0380043e',

  // CONTACTO
  correo: 'marcos.dev.martinez@gmail.com',
  linkedin: 'https://www.linkedin.com/in/marcos-martinez-dev',
  github: 'https://github.com/Marcos-Dev-Martinez',
  // Estas salen con su icono arriba y en el pie. Si dejas una vacía, desaparece.
  youtube: 'https://www.youtube.com/@marcosmartinezdev',
  instagram: 'https://www.instagram.com/marcosmartinezdev/',
  tiktok: 'https://www.tiktok.com/@marcosmartinezdev',
  formulario: 'https://formspree.io/f/xwvjgpvg',
  // Los botones de «¿Por qué me escribes?». La pista sale junto al mensaje al
  // elegir cada uno. Con «mensaje: true», en ese el mensaje es obligatorio.
  motivos: [
    { texto: 'Prácticas', pista: 'Por ejemplo, la empresa, la zona y las fechas.' },
    { texto: 'Una web o una app', pista: 'Por ejemplo, qué necesitas y para cuándo.' },
    { texto: 'Los generadores', pista: 'Por ejemplo, cuál es y qué ha pasado.' },
    { texto: 'Otra cosa', pista: 'Dime de qué se trata.', mensaje: true },
  ],

  // GOOGLE Y LAS IA
  // Lo que sale en Google detrás de tu nombre, y el texto de debajo.
  tituloGoogle: 'Desarrollador web, apps y SMR en Valencia',
  textoGoogle: 'Soy Marcos Martínez, desarrollador web, y estudio Sistemas Microinformáticos y Redes (SMR) en Valencia. Este es mi portfolio: webs, apps, juegos y ejercicios.',
  // Otros perfiles tuyos, para que se sepa que todos son la misma persona. No se
  // ven en la web, y las redes de arriba ya van solas.
  // Ejemplo: ['https://www.credly.com/users/tu-usuario']
  perfiles: [],

  // PORTADA
  disponible: 'Valencia, abierto a prácticas',
  foto: '', // la de «Sobre mí» y la de la ficha para Google. Guárdala en imagenes/ y pon aquí su nombre: 'marcos-martinez.webp'
  destacado: 'generador-averias', // el proyecto que sale abierto al entrar

  // Fecha de los textos legales. Cámbiala si cambias los textos.
  legalActualizado: '2 de enero de 2027',
};
