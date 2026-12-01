// ============================================================
// context/useNotificacao.js - HOOK personalizado
// Hook = função que começa com "use" e pode usar outros hooks.
// Este é só um atalho: em vez de importar o contexto e chamar
// useContext() em cada página, chamamos useNotificacao().
//
// Uso:  const { notificar, confirmar } = useNotificacao();
// ============================================================
import { useContext } from 'react';
import { NotificacaoContext } from './NotificacaoContext.js';

export function useNotificacao() {
  const contexto = useContext(NotificacaoContext);

  // Se alguém usar fora do Provider, avisamos com uma mensagem clara.
  if (!contexto) {
    throw new Error('useNotificacao precisa estar dentro de <NotificacaoProvider>.');
  }
  return contexto;
}
