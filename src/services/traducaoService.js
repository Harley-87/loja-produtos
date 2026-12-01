// ============================================================
// services/traducaoService.js - TRADUÇÃO da DESCRIÇÃO do produto
//
// A DummyJSON devolve as descrições em inglês. Para mostrar em português
// usamos uma API pública de tradução automática, a MyMemory, chamada com
// fetch (GET), igual à API de produtos.
//
// Exemplo de requisição:
//   GET https://api.mymemory.translated.net/get?q=texto&langpair=en|pt-BR
// Resposta (resumo):
//   { "responseData": { "translatedText": "..." }, "responseStatus": 200 }
//
// PONTOS DE ATENÇÃO (explicados abaixo no código):
//  1) MARCAS e NOMES de produto NÃO podem ser traduzidos -> "protegidos".
//  2) A API tem limite diário -> CACHE no navegador.
//  3) Pode falhar -> FALLBACK para o texto original.
// ============================================================

const API_URL = 'https://api.mymemory.translated.net/get';

// OPCIONAL: coloque aqui o SEU e-mail para aumentar o limite diário
// (de 5.000 para 50.000 caracteres/dia). Ex.: 'seuemail@exemplo.com'
const EMAIL_CONTATO = 'harley.4903@aluno.pr.senac.br';

const CHAVE_STORAGE = 'traducoes-v2';

// ---------- CACHE permanente no navegador (localStorage) ----------
// Sobrevive ao recarregar a página e poupa o limite diário da API.
function lerSalvos() {
  try {
    return JSON.parse(localStorage.getItem(CHAVE_STORAGE)) ?? {};
  } catch {
    return {}; // storage indisponível ou conteúdo inválido: começa vazio
  }
}
const salvos = lerSalvos();

function guardar(chave, traducao) {
  salvos[chave] = traducao;
  try {
    localStorage.setItem(CHAVE_STORAGE, JSON.stringify(salvos));
  } catch {
    // Sem espaço ou bloqueado: tudo bem, só não fica salvo.
  }
}

// Pedidos em andamento (Map: chave -> Promise): se dois componentes pedem
// o MESMO texto ao mesmo tempo, só UMA requisição é feita.
const emAndamento = new Map();

// A API às vezes devolve símbolos HTML (ex.: &#39; no lugar de ').
// DOMParser converte de volta para o texto normal.
function decodificar(texto) {
  return new DOMParser().parseFromString(texto, 'text/html').documentElement.textContent;
}

// ---------- PROTEÇÃO DE MARCAS E NOMES ----------
// Ideia: antes de traduzir, trocamos o nome oficial por uma "etiqueta"
// que o tradutor não entende e, portanto, deixa quieta (ex.: ZXQ0ZXQ).
// Depois da tradução, trocamos a etiqueta de volta pelo nome oficial.
//   "The Essence Mascara is popular"  ->  "The ZXQ0ZXQ is popular"
//   (traduz)                          ->  "O ZXQ0ZXQ é popular"
//   (restaura)                        ->  "O Essence Mascara é popular"
function proteger(texto, nomes) {
  // Nomes mais longos primeiro, para "Essence Mascara" ser trocado antes de "Essence".
  const ordenados = [...nomes].filter(Boolean).sort((a, b) => b.length - a.length);
  const usados = [];
  let resultado = texto;

  ordenados.forEach((nome) => {
    if (resultado.includes(nome)) {
      const etiqueta = `ZXQ${usados.length}ZXQ`;
      resultado = resultado.split(nome).join(etiqueta);
      usados.push({ etiqueta, nome });
    }
  });
  return { resultado, usados };
}

function restaurar(texto, usados) {
  let resultado = texto;
  usados.forEach(({ etiqueta, nome }) => {
    resultado = resultado.split(etiqueta).join(nome);
  });
  // Se alguma etiqueta sumiu (o tradutor mexeu nela), não dá para garantir
  // o nome oficial: devolvemos null e o chamador usa o texto original.
  const faltou = usados.some(({ etiqueta }) => !texto.includes(etiqueta));
  return faltou ? null : resultado;
}

// ---------- Requisição de fato ----------
async function buscarTraducao(texto, nomes, chave) {
  try {
    const { resultado: protegido, usados } = proteger(texto, nomes);

    // A API aceita no máximo 500 bytes por pedido.
    if (new TextEncoder().encode(protegido).length > 500) return texto;

    let url = `${API_URL}?q=${encodeURIComponent(protegido)}&langpair=en|pt-BR`;
    if (EMAIL_CONTATO !== '') url += `&de=${encodeURIComponent(EMAIL_CONTATO)}`;

    const resposta = await fetch(url);
    if (!resposta.ok) throw new Error(`Status ${resposta.status}`);

    const dados = await resposta.json();
    const traduzido = dados.responseData?.translatedText;

    // Confere se deu certo: status 200, texto existente e sem o aviso de
    // limite diário excedido (a API manda "MYMEMORY WARNING...").
    if (Number(dados.responseStatus) !== 200 || !traduzido || traduzido.includes('MYMEMORY WARNING')) {
      throw new Error('Tradução indisponível');
    }

    const final = restaurar(decodificar(traduzido), usados);
    if (final === null) throw new Error('Nome do produto foi alterado');

    guardar(chave, final);
    return final;
  } catch {
    // FALLBACK: se algo falhar (sem internet, limite diário, nome alterado),
    // mostramos o texto ORIGINAL. O app nunca quebra por causa disso.
    return texto;
  } finally {
    emAndamento.delete(chave);
  }
}

// ---------- Função usada pelo resto do app ----------
// traduzirTexto('A popular mascara.', ['Essence'])  ->  'Um rímel popular.'
//   texto -> o que traduzir (inglês)
//   nomes -> marcas/nomes que devem ficar EXATAMENTE como estão
export function traduzirTexto(texto, nomes = []) {
  const limpo = (texto ?? '').trim();
  if (limpo === '') return Promise.resolve(texto ?? '');

  const chave = `${limpo}|${nomes.join('|')}`;

  // 1º: já traduzido antes? Devolve na hora (sem internet).
  if (salvos[chave]) return Promise.resolve(salvos[chave]);

  // 2º: já existe um pedido igual em andamento? Reaproveita.
  if (!emAndamento.has(chave)) {
    emAndamento.set(chave, buscarTraducao(limpo, nomes, chave));
  }
  return emAndamento.get(chave);
}
