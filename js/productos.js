/* Productos del sitio. Este archivo lo edita el panel de administración (admin.html).
   Si lo cambiás a mano, respetá el formato: comillas dobles y comas entre elementos. */
window.PRODUCTOS = {
  "categorias": [
    {
      "id": "embutidos",
      "nombre": "Embutidos",
      "bajada": "Salames frescos, secos y ahumados"
    },
    {
      "id": "salazones",
      "nombre": "Salazones",
      "bajada": "Bondiolas, lomos y jamones crudos"
    }
  ],
  "productos": [
    {
      "id": "salame-premium",
      "categoria": "embutidos",
      "nombre": "Salame",
      "variante": "premium",
      "envase": "",
      "tipo": "Tripa natural",
      "descripcion": "Tira de 2 unidades de 250 gr c/u, picado grueso. Elaborado con tripa natural para un sabor auténtico.",
      "foto": "img/salame-premium.jpg",
      "alt": "Salame premium en tripa natural",
      "etiqueta": "",
      "etiquetaColor": "dorado",
      "destacado": true,
      "portada": false
    },
    {
      "id": "salame-premium-vacio",
      "categoria": "embutidos",
      "nombre": "Salame",
      "variante": "premium",
      "envase": "Envasado al vacío",
      "tipo": "Por unidad",
      "descripcion": "Unidad pelada de aprox. 250 gr, picado grueso, envasada al vacío. Misma receta, lista para conservar más tiempo.",
      "foto": "img/salame-premium-envasado-al-vacio-01.jpg",
      "alt": "Salame premium envasado al vacío",
      "etiqueta": "",
      "etiquetaColor": "dorado",
      "destacado": false,
      "portada": true
    },
    {
      "id": "salame",
      "categoria": "embutidos",
      "nombre": "Salame",
      "variante": "",
      "envase": "",
      "tipo": "Tripa sintética",
      "descripcion": "Unidades de 250 gr c/u, en tira, picado grueso. Receta tradicional en tripa sintética.",
      "foto": "img/Salame-tripa-sintetica.jpg",
      "alt": "Salame en tripa sintética, tira por 2 unidades",
      "etiqueta": "",
      "etiquetaColor": "dorado",
      "destacado": false,
      "portada": true
    },
    {
      "id": "salame-vacio",
      "categoria": "embutidos",
      "nombre": "Salame",
      "variante": "",
      "envase": "Envasado al vacío",
      "tipo": "Por unidad",
      "descripcion": "Unidad pelada de aprox. 230 gr, picado grueso, envasada al vacío para conservar más tiempo sin perder sabor.",
      "foto": "img/salame-premium-envasado-al-vacio-02.jpg",
      "alt": "Salame envasado al vacío",
      "etiqueta": "",
      "etiquetaColor": "dorado",
      "destacado": false,
      "portada": false
    },
    {
      "id": "salame-ahumado-natural",
      "categoria": "embutidos",
      "nombre": "Salame",
      "variante": "ahumado",
      "envase": "",
      "tipo": "Tripa natural",
      "descripcion": "Tira de 2 unidades de 250 gr c/u en tripa natural, picado grueso. Ahumado natural con virutas de especies nativas no resinosas, que le dan un sabor delicado y ligero.",
      "foto": "img/Salame-ahumado-tripa-de-vaca.jpg",
      "alt": "Salame ahumado en tripa natural",
      "etiqueta": "Más vendido",
      "etiquetaColor": "dorado",
      "destacado": true,
      "portada": false
    },
    {
      "id": "salame-ahumado",
      "categoria": "embutidos",
      "nombre": "Salame",
      "variante": "ahumado",
      "envase": "",
      "tipo": "Tripa sintética",
      "descripcion": "Tira por 2 unidades de 330 gr c/u, picado grueso. Ahumado natural con virutas de especies nativas no resinosas, que le dan un sabor delicado y ligero.",
      "foto": "img/Salame-ahumnado-tripa-sintetica.jpg",
      "alt": "Salame ahumado natural en tripa sintética",
      "etiqueta": "",
      "etiquetaColor": "dorado",
      "destacado": false,
      "portada": true
    },
    {
      "id": "salame-ahumado-vacio",
      "categoria": "embutidos",
      "nombre": "Salame",
      "variante": "ahumado",
      "envase": "Envasado al vacío",
      "tipo": "Por unidad",
      "descripcion": "Unidad pelada de aprox. 230 gr, picado grueso, envasada al vacío. Ahumado natural con virutas de especies nativas no resinosas, que le dan un sabor delicado y ligero.",
      "foto": "img/Salame-ahumado-envasado-al-vacio.jpg",
      "alt": "Salame ahumado envasado al vacío",
      "etiqueta": "",
      "etiquetaColor": "dorado",
      "destacado": false,
      "portada": false
    },
    {
      "id": "salame-aromatizado",
      "categoria": "embutidos",
      "nombre": "Salame",
      "variante": "aromatizado",
      "envase": "Envasado al vacío",
      "tipo": "4 variedades",
      "descripcion": "Unidad pelada de aprox. 300 gr, picado grueso, envasada al vacío. En cuatro variedades: ají molido, pimienta, romero o tomillo.",
      "foto": "img/Salame-aromatizado-Romero.jpg",
      "alt": "Salame aromatizado con romero, envasado al vacío",
      "etiqueta": "",
      "etiquetaColor": "dorado",
      "destacado": false,
      "portada": true,
      "variedades": [
        {
          "nombre": "Ají molido",
          "foto": "img/Salame-aromatizado-Aji.jpg"
        },
        {
          "nombre": "Pimienta",
          "foto": "img/Salame-aromatizado-Pimienta.jpg"
        },
        {
          "nombre": "Romero",
          "foto": "img/Salame-aromatizado-Romero.jpg"
        },
        {
          "nombre": "Tomillo",
          "foto": "img/Salame-aromatizado-tomillo.jpg"
        }
      ]
    },
    {
      "id": "bondiola-red",
      "categoria": "salazones",
      "nombre": "Bondiola",
      "variante": "en red",
      "envase": "",
      "tipo": "Pieza entera",
      "descripcion": "Pieza entera de aprox. 1,1 kg. Salada y curada según el método tradicional, con sabor profundo.",
      "foto": "img/Bondiola-en-red.jpg",
      "alt": "Bondiola de cerdo en red, pieza entera",
      "etiqueta": "Más vendido",
      "etiquetaColor": "dorado",
      "destacado": false,
      "portada": true
    },
    {
      "id": "bondiola-trozo-vacio",
      "categoria": "salazones",
      "nombre": "Bondiola",
      "variante": "en trozo",
      "envase": "Envasada al vacío",
      "tipo": "Fraccionada",
      "descripcion": "Fraccionada, envasada al vacío en porciones de aprox. 250 gr, lista para tu mesa.",
      "foto": "img/Bondiola-en-trozo-envasada-al-vacio.jpg",
      "alt": "Bondiola envasada al vacío",
      "etiqueta": "",
      "etiquetaColor": "dorado",
      "destacado": true,
      "portada": false
    },
    {
      "id": "lomo-salado",
      "categoria": "salazones",
      "nombre": "Lomo",
      "variante": "salado",
      "envase": "",
      "tipo": "Pieza entera",
      "descripcion": "Pieza entera de aprox. 1 kg. Textura firme y sabor intenso, ideal para picadas.",
      "foto": "img/Lomo-Salado.jpg",
      "alt": "Lomo de cerdo salado",
      "etiqueta": "",
      "etiquetaColor": "dorado",
      "destacado": false,
      "portada": true
    },
    {
      "id": "lomo-salado-vacio",
      "categoria": "salazones",
      "nombre": "Lomo",
      "variante": "salado",
      "envase": "Envasado al vacío",
      "tipo": "Fraccionado",
      "descripcion": "Fraccionado, envasado al vacío en porciones de aprox. 250 gr.",
      "foto": "img/Lomito-Salado-envasado-al-vacio.jpg",
      "alt": "Lomo de cerdo salado envasado al vacío",
      "etiqueta": "",
      "etiquetaColor": "dorado",
      "destacado": false,
      "portada": false
    },
    {
      "id": "jamoncito-crudo",
      "categoria": "salazones",
      "nombre": "Jamoncito",
      "variante": "crudo",
      "envase": "",
      "tipo": "Pieza entera",
      "descripcion": "Pieza entera en red de aprox. 1 kg. El sabor inconfundible del jamón crudo de las sierras. También disponible fraccionado al vacío.",
      "foto": "img/Jamoncito-crudo-serrano.jpg",
      "alt": "Jamoncito crudo serrano",
      "etiqueta": "Clásico",
      "etiquetaColor": "bordo",
      "destacado": false,
      "portada": true
    },
    {
      "id": "lomito-ahumado",
      "categoria": "salazones",
      "nombre": "Lomito",
      "variante": "ahumado",
      "envase": "Envasado al vacío",
      "tipo": "Pieza entera",
      "descripcion": "Pieza entera de aprox. 1 kg. Ahumado natural con virutas de especies nativas no resinosas, que le dan un sabor delicado y ligero.",
      "foto": "img/Lomito-ahumado-envasado-al-vacio.jpg",
      "alt": "Lomito de cerdo ahumado envasado al vacío",
      "etiqueta": "",
      "etiquetaColor": "dorado",
      "destacado": false,
      "portada": true
    },
    {
      "id": "lomito-ahumado-fraccionado",
      "categoria": "salazones",
      "nombre": "Lomito",
      "variante": "ahumado",
      "envase": "Envasado al vacío",
      "tipo": "Fraccionado",
      "descripcion": "Fraccionado, envasado al vacío en porciones de aprox. 250 gr. Ahumado natural con virutas de especies nativas no resinosas, que le dan un sabor delicado y ligero.",
      "foto": "img/Lomito-ahumado-envasado-al-vacio.jpg",
      "alt": "Lomito de cerdo ahumado fraccionado al vacío",
      "etiqueta": "",
      "etiquetaColor": "dorado",
      "destacado": false,
      "portada": false
    },
    {
      "id": "panceta",
      "categoria": "salazones",
      "nombre": "Panceta",
      "variante": "en plancha",
      "envase": "",
      "tipo": "Salada o ahumada",
      "descripcion": "Panceta de cerdo en plancha, en sus versiones salada y ahumada.",
      "foto": "img/Panceta-en-plancha.jpg",
      "alt": "Panceta de cerdo en plancha",
      "etiqueta": "",
      "etiquetaColor": "dorado",
      "destacado": false,
      "portada": false
    }
  ]
};
