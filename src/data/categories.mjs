export const categoryLabels = {
  Electronics: ['Electrónica', 'Electronics'],
  Home: ['Hogar', 'Home'],
  Fashion: ['Ropa', 'Clothing'],
  Vehicles: ['Vehículos', 'Vehicles'],
  Sports: ['Deportes', 'Sports'],
  Kids: ['Niños', 'Kids'],
  Tools: ['Herramientas', 'Tools'],
  'Auto Parts': ['Autopartes', 'Auto Parts'],
  'Free Items': ['Cosas gratis', 'Free Items'],
  'Rooms for Rent': ['Cuartos en renta', 'Rooms for Rent'],
  'Studios for Rent': ['Estudios en renta', 'Studios for Rent'],
  'Apartments for Rent': ['Apartamentos en renta', 'Apartments for Rent'],
  Shoes: ['Zapatos', 'Shoes'],
  Kitchen: ['Cocina', 'Kitchen'],
  Appliances: ['Electrodomésticos', 'Appliances'],
  Furniture: ['Muebles', 'Furniture'],
  'Cell Phones': ['Celulares', 'Cell Phones'],
  Computers: ['Computadoras', 'Computers'],
  'Jewelry & Watches': ['Joyas y relojes', 'Jewelry & Watches'],
  Garden: ['Jardinería', 'Garden'],
  'Video Games': ['Videojuegos', 'Video Games'],
  'Baby Items': ['Artículos para bebés', 'Baby Items'],
  'Pet Supplies': ['Accesorios para mascotas', 'Pet Supplies'],
  Bicycles: ['Bicicletas', 'Bicycles'],
  Books: ['Libros', 'Books'],
  'Musical Instruments': ['Instrumentos musicales', 'Musical Instruments'],
  'Beauty & Personal Care': ['Belleza y cuidado personal', 'Beauty & Personal Care'],
  Collectibles: ['Coleccionables', 'Collectibles'],
  Other: ['Otros', 'Other'],
};

export const listingCategories = Object.keys(categoryLabels);

export function categoryLabel(category, language) {
  if (category === 'Professional Services') return language === 'es' ? 'Servicios profesionales' : 'Professional services';
  if (category === 'All') return language === 'es' ? 'Todos' : 'All';
  return categoryLabels[category]?.[language === 'es' ? 0 : 1] ?? category;
}
