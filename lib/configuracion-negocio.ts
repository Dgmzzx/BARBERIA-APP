export const configuracionNegocio = {
  // Número de WhatsApp con código de país, solo dígitos. Ejemplo: "18091234567".
  whatsapp: "18493309910",

  // Teléfono visible y para llamadas. Ejemplo: "+1 809 123 4567".
  telefono: "+1 849-330-9910",

  // Dirección física completa. Ejemplo: "Calle Duarte #45, Santiago".
  direccion: "",

  // URL completa de Google Maps. Ejemplo: "https://maps.app.goo.gl/xxxxx".
  googleMapsUrl: "https://maps.app.goo.gl/7L92FKRaMuEVxzJX6",

  // URL del iframe de Google Maps (solo el valor de src="..."). Ejemplo: "https://www.google.com/maps/embed?pb=...".
  googleMapsEmbedUrl:
    "https://www.google.com/maps/embed?pb=!1m17!1m12!1m3!1d3432.939171912736!2d-71.496186!3d19.725641999999997!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m2!1m1!2zMTnCsDQzJzMyLjMiTiA3McKwMjknNDYuMyJX!5e1!3m2!1ses-419!2sdo!4v1797383553217!5m2!1ses-419!2sdo",

  // URL completa del perfil de Instagram. Ejemplo: "https://instagram.com/usuario".
  instagramUrl: "https://www.instagram.com/luvfordionis/",

  barbero: {
    nombre: "Wady",

    // Coloca la foto en public/images/ (ej. public/images/barbero-wady.jpg)
    // y escribe aquí "/images/barbero-wady.jpg". Si queda vacío, se muestra solo el nombre.
    foto: "",
  },
};

export type ConfiguracionNegocio = typeof configuracionNegocio;
