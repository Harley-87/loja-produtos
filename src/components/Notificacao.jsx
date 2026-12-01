// ============================================================
// components/Notificacao.jsx - cartão de notificação no MEIO da tela
// Props:
//   dados    -> { tipo: 'sucesso' | 'erro', titulo, texto }
//   aoFechar -> função chamada ao fechar (botão X ou depois de 4 s)
//
// Fecha sozinho com useEffect + setTimeout. A barrinha que encolhe é
// só uma animação de CSS com a mesma duração (4 s).
// ============================================================
import { useEffect } from 'react';

const DURACAO_MS = 4000;

export default function Notificacao({ dados, aoFechar }) {
  // Efeito: agenda o fechamento automático quando a notificação aparece.
  useEffect(() => {
    const temporizador = setTimeout(aoFechar, DURACAO_MS);

    // LIMPEZA: se o componente sair da tela antes (usuário clicou no X),
    // cancelamos o timer para ele não rodar "sem querer" depois.
    return () => clearTimeout(temporizador);
  }, [aoFechar]);

  const erro = dados.tipo === 'erro';

  return (
    // Camada que centraliza o cartão. Não bloqueia cliques no resto da página.
    <div className="notificacao-camada">
      {/* erro -> role="alert" (anunciado na hora); sucesso -> "status" */}
      <div className={`notificacao ${dados.tipo}`} role={erro ? 'alert' : 'status'}>
        <span className="notificacao-icone" aria-hidden="true">
          {erro ? '✕' : '✓'}
        </span>

        <div className="notificacao-texto">
          <h2>{dados.titulo}</h2>
          <p>{dados.texto}</p>
        </div>

        <button
          type="button"
          className="notificacao-fechar"
          onClick={aoFechar}
          aria-label="Fechar notificação"
        >
          ×
        </button>

        {/* Barra de tempo restante (animação em CSS) */}
        <span className="notificacao-barra" aria-hidden="true" />
      </div>
    </div>
  );
}
