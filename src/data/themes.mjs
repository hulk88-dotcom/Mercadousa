export const APP_THEME_GROUPS=[["Estados Unidos","United States","#14284A","#C43C46","#FFFFFF",["Bandera americana|American flag","Nueva York|New York","Ruta 66|Route 66","Texas western|Texas western","California dorada|Golden California","Montañas Rocosas|Rocky Mountains","Libertad|Liberty"]],["México","Mexico","#006341","#CE1126","#FFFFFF",["México tricolor|Mexican tricolor","México charro|Mexican charro","Virgen de Guadalupe|Our Lady of Guadalupe","Azteca mexicano|Mexican Aztec","Talavera|Talavera","Oaxaca artesanal|Oaxaca textiles","México nocturno|Mexico at night","Mariachi|Mariachi","Cempasúchil|Marigold","Paisaje agavero|Agave landscape"]],["Clásico","Classic","#151515","#D4AF37","#FFFFFF",["Negro y dorado|Black and gold"]],["Guatemala","Guatemala","#236D9E","#FFFFFF","#FFFFFF",["Quetzal|Quetzal","Textiles mayas|Maya textiles"]],["El Salvador","El Salvador","#123F85","#FFFFFF","#FFFFFF",["Azul y blanco|Blue and white","Volcanes|Volcanoes"]],["Honduras","Honduras","#146B92","#FFFFFF","#FFFFFF",["Cinco estrellas|Five stars","Copán|Copan"]],["Nicaragua","Nicaragua","#164D9A","#FFFFFF","#FFFFFF",["Lagos|Lakes","Azul nacional|National blue"]],["Costa Rica","Costa Rica","#173D78","#D33A49","#FFFFFF",["Pura vida|Pura vida","Bosque tropical|Rainforest"]],["Panamá","Panama","#193F80","#D43C43","#FFFFFF",["Estrellas|Stars","Canal|Canal"]],["Colombia","Colombia","#173D78","#F6C744","#FFFFFF",["Tricolor|Tricolor","Café|Coffee","Cartagena|Cartagena"]],["Venezuela","Venezuela","#173D78","#F6C744","#FFFFFF",["Tricolor|Tricolor","Salto Ángel|Angel Falls"]],["Ecuador","Ecuador","#214B72","#F6C744","#FFFFFF",["Andes|Andes","Galápagos|Galapagos"]],["Perú","Peru","#8F2530","#F7E8CD","#FFFFFF",["Rojo y blanco|Red and white","Inca|Inca"]],["Bolivia","Bolivia","#24583D","#E7B93E","#FFFFFF",["Altiplano|Altiplano"]],["Chile","Chile","#173D78","#D33A49","#FFFFFF",["Estrella austral|Southern star"]],["Argentina","Argentina","#245B80","#F2D48A","#FFFFFF",["Sol de Mayo|May sun","Patagonia|Patagonia"]],["Brasil","Brazil","#17613C","#F5D64C","#FFFFFF",["Verde y oro|Green and gold","Amazonía|Amazon"]],["República Dominicana","Dominican Republic","#173D78","#D33A49","#FFFFFF",["Tricolor|Tricolor","Caribe|Caribbean"]],["Cuba","Cuba","#173D78","#D33A49","#FFFFFF",["Habana|Havana"]],["Puerto Rico","Puerto Rico","#173D78","#D33A49","#FFFFFF",["Borinquen|Borinquen"]],["Uruguay","Uruguay","#245B80","#F2D48A","#FFFFFF",["Sol oriental|Uruguayan sun"]]];

const rgb = hex => hex.slice(1).match(/../g).map(channel => parseInt(channel, 16));
function mix(first, second, fraction) {
  return '#' + rgb(first).map((channel, i) => Math.round(channel * (1 - fraction) + rgb(second)[i] * fraction).toString(16).padStart(2, '0')).join('');
}

export const themes = APP_THEME_GROUPS.flatMap(([countryEs, countryEn, base, accent, , names], countryIndex) =>
  names.map((name, index) => {
    const tone = (countryIndex * 7 + index * 3) % 19 / 100;
    const background = mix(base, '#080814', 0.58 + tone);
    const highlight = mix(accent, base, tone);
    return {
      id: countryEn + ":" + name,
      countryEs,
      countryEn,
      colors: {
        navy: '#F9F9FA', green: mix(highlight, '#FFFFFF', 0.35),
        bg: background, white: mix(background, base, 0.35 + tone),
        muted: mix(base, '#FFFFFF', 0.76), line: mix(background, highlight, 0.37),
      },
    };
  }));
