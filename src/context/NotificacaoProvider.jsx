// ============================================================
// context/NotificacaoProvider.jsx - ESTADO GLOBAL (Context API)
//
// PROBLEMA: queremos mostrar uma notificação/confirmação a partir de
// QUALQUER página (detalhe, novo produto...). Sem Context, teríamos que
// passar props de App até cada página ("prop drilling").
//
// SOLUÇÃO: o Context cria um "canal" global. O Provider (aqui) guarda o
// estado e oferece duas funções; qualquer componente dentro dele usa o
// hook useNotificacao() para chamá-las:
//
//   const { notificar, confirmar } = useNotificacao();   // hook em useNotificacao.js
//   notificar('sucesso', 'Título', 'Texto da mensagem');
//   const ok = await confirmar('Título', 'Tem certeza?', 'Excluir');
// ============================================================
import { useState, useRef, useCallback } from 'react';
import { NotificacaoContext } from './NotificacaoContext.js';
import Notificacao from '../components/Notificacao.jsx';
import ModalConfirmacao from '../components/ModalConfirmacao.jsx';

// O Provider "envolve" o app (veja main.jsx) e guarda o estado.
export function NotificacaoProvider({ children }) {
  const [notificacao, setNotificacao] = useState(null); // { id, tipo, titulo, texto } ou null
  const [confirmacao, setConfirmacao] = useState(null); // { titulo, texto, rotulo } ou null

  // useRef guarda um valor que PERSISTE entre renderizações, mas mudar
  // ele NÃO redesenha a tela. Aqui guardamos a função "resolve" da Promise.
  const resolverRef = useRef(null);

  // Mostra a notificação no meio da tela. O "id" muda a cada chamada para
  // o React tratar como uma notificação nova (reinicia timer e animação).
  function notificar(tipo, titulo, texto) {
    setNotificacao({ id: Date.now(), tipo, titulo, texto });
  }

  // useCallback mantém a MESMA função entre renderizações, para o
  // useEffect do componente Notificacao não reiniciar o timer à toa.
  const fecharNotificacao = useCallback(() => setNotificacao(null), []);

  // confirmar() devolve uma PROMISE. Ela só "resolve" quando o usuário
  // clica em um botão do modal. Por isso, quem chama pode escrever:
  //     const ok = await confirmar(...);   // espera a escolha do usuário
  //     if (!ok) return;                   // clicou em Cancelar
  // É quase igual ao window.confirm(), mas com um modal bonito.
  function confirmar(titulo, texto, rotulo = 'Confirmar') {
    return new Promise((resolve) => {
      resolverRef.current = resolve; // guarda para usar no clique do botão
      setConfirmacao({ titulo, texto, rotulo }); // abre o modal
    });
  }

  // Chamada pelos botões do modal: true = Confirmar, false = Cancelar/Esc.
  function responder(resposta) {
    resolverRef.current?.(resposta); // resolve a Promise com true/false
    resolverRef.current = null;
    setConfirmacao(null); // fecha o modal
  }

  return (
    <NotificacaoContext.Provider value={{ notificar, confirmar }}>
      {children}

      {/* Os dois componentes visuais ficam aqui, uma única vez, e aparecem
          sobre qualquer página quando o estado correspondente existe. */}
      {notificacao && (
        <Notificacao key={notificacao.id} dados={notificacao} aoFechar={fecharNotificacao} />
      )}
      <ModalConfirmacao dados={confirmacao} aoResponder={responder} />
    </NotificacaoContext.Provider>
  );
}
