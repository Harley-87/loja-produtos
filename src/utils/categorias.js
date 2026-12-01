// ============================================================
// utils/categorias.js - TRADUÇÃO dos nomes de categoria
// A API devolve categorias em inglês ("mens-shirts"). Esse texto
// ("slug") é o que a API entende, então ele continua sendo usado nas
// requisições. A tradução serve SÓ para mostrar ao usuário.
// ============================================================

// Objeto usado como dicionário: chave = slug da API, valor = texto em português.
const NOMES = {
  beauty: 'Beleza',
  fragrances: 'Fragrâncias',
  furniture: 'Móveis',
  groceries: 'Mercearia',
  'home-decoration': 'Decoração para casa',
  'kitchen-accessories': 'Acessórios de cozinha',
  laptops: 'Notebooks',
  'mens-shirts': 'Camisas masculinas',
  'mens-shoes': 'Calçados masculinos',
  'mens-watches': 'Relógios masculinos',
  'mobile-accessories': 'Acessórios para celular',
  motorcycle: 'Motocicletas',
  'skin-care': 'Cuidados com a pele',
  smartphones: 'Smartphones',
  'sports-accessories': 'Acessórios esportivos',
  sunglasses: 'Óculos de sol',
  tablets: 'Tablets',
  tops: 'Blusas',
  vehicle: 'Veículos',
  'womens-bags': 'Bolsas femininas',
  'womens-dresses': 'Vestidos femininos',
  'womens-jewellery': 'Joias femininas',
  'womens-shoes': 'Calçados femininos',
  'womens-watches': 'Relógios femininos',
};

export function traduzirCategoria(slug) {
  // Se a categoria não estiver no dicionário (a API pode ganhar novas),
  // mostramos o próprio slug trocando "-" por espaço, em vez de quebrar.
  return NOMES[slug] ?? slug.replace(/-/g, ' ');
}
