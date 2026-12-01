// ============================================================
// hooks/useTraducao.js - HOOK que traduz um texto para o componente
//
// Uso:  const descricao = useTraducao(produto.description, [produto.brand, produto.title]);
//       descricao.texto       -> português (ou o original enquanto carrega)
//       descricao.traduzindo  -> true enquanto a tradução não chegou
//
// Fluxo:
//  1. O componente aparece JÁ com o texto original (não espera a internet).
//  2. useEffect pede a tradução (traduzirTexto).
//  3. Quando chega, guardamos no estado -> React redesenha em português.
// ============================================================
import { useState, useEffect } from 'react';
import { traduzirTexto } from '../services/traducaoService.js';

export function useTraducao(texto, nomesProtegidos = []) {
  // Guardamos junto QUAL texto foi traduzido ("origem"). Assim, se o texto
  // mudar (outro produto), sabemos que a tradução guardada ficou velha.
  const [resultado, setResultado] = useState({ origem: '', traducao: '' });

  // Transformamos a lista de nomes em UM texto: arrays novos a cada
  // renderização fariam o useEffect rodar sem parar.
  const chaveNomes = nomesProtegidos.join('|');

  useEffect(() => {
    let ignorar = false; // descarta resposta de um texto que já mudou
    const nomes = chaveNomes === '' ? [] : chaveNomes.split('|');

    traduzirTexto(texto, nomes).then((traducao) => {
      if (!ignorar) setResultado({ origem: texto, traducao });
    });

    return () => {
      ignorar = true;
    };
  }, [texto, chaveNomes]);

  const pronto = resultado.origem === texto;
  return {
    texto: pronto ? resultado.traducao : texto,
    traduzindo: !pronto,
  };
}
