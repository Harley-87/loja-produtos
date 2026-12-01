// ============================================================
// utils/formatadores.js - FORMATAÇÃO de valores
// ============================================================

// Preço no formato ORIGINAL do dólar, com ponto: 5.98 -> "US$ 5.98".
// toFixed(2) garante sempre 2 casas decimais (importante para os preços
// com desconto, que podem ter muitas casas: 11.2375 -> "11.24").
export function formatarPreco(valor) {
  return `US$ ${Number(valor).toFixed(2)}`;
}

// Data e hora no padrão brasileiro. Ex.: "30/11/2026 12:00:00"
export function formatarDataHora(iso) {
  return new Date(iso).toLocaleString('pt-BR');
}
