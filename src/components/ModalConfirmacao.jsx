// ============================================================
// components/ModalConfirmacao.jsx - substitui o window.confirm()
// Usa o elemento HTML nativo <dialog>. Ao abrir com showModal() o
// NAVEGADOR já cuida de: escurecer o fundo (::backdrop), prender o foco
// do teclado dentro do modal e fechar com a tecla Esc.
//
// Props:
//   dados       -> { titulo, texto, rotulo } ou null (fechado)
//   aoResponder -> função(true | false) chamada pelos botões
// ============================================================
import { useEffect, useRef } from 'react';

export default function ModalConfirmacao({ dados, aoResponder }) {
  // useRef dá acesso direto ao elemento <dialog> do HTML (DOM),
  // porque showModal() e close() são métodos do elemento, não do React.
  const dialogoRef = useRef(null);

  // Sempre que "dados" mudar, abre ou fecha o modal.
  useEffect(() => {
    const dialogo = dialogoRef.current;
    if (dados && !dialogo.open) dialogo.showModal();
    if (!dados && dialogo.open) dialogo.close();
  }, [dados]);

  return (
    <dialog
      ref={dialogoRef}
      className="modal"
      aria-labelledby="modal-titulo"
      // Esc dispara o evento "cancel". Tratamos como "Cancelar".
      onCancel={(event) => {
        event.preventDefault();
        aoResponder(false);
      }}
    >
      {dados && (
        <>
          <h2 id="modal-titulo">{dados.titulo}</h2>
          <p>{dados.texto}</p>

          <div className="modal-botoes">
            <button type="button" className="secundario" onClick={() => aoResponder(false)}>
              Cancelar
            </button>
            <button type="button" className="perigo" onClick={() => aoResponder(true)}>
              {dados.rotulo}
            </button>
          </div>
        </>
      )}
    </dialog>
  );
}
