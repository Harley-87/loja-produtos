// ============================================================
// pages/DetalheProduto.jsx - PÁGINA "/produto/:id"
// Requisitos atendidos aqui:
//  - Detalhamento (GET de UM produto pelo id da URL)
//  - Outra operação HTTP: DELETE
//  - Estados de carregando, erro e sucesso
//
// FLUXO:
//  1. useParams() lê o :id da URL (ex.: /produto/5 -> id = "5")
//  2. useEffect chama GET /products/5
//  3. Botão "Excluir" chama DELETE /products/5 e mostra o resultado
// ============================================================
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Mensagem from '../components/Mensagem.jsx';
import { buscarProduto, excluirProduto } from '../services/produtosService.js';
import { useNotificacao } from '../context/useNotificacao.js';
import { traduzirCategoria } from '../utils/categorias.js';
import { useTraducao } from '../hooks/useTraducao.js';
import { formatarPreco, formatarDataHora } from '../utils/formatadores.js';

export default function DetalheProduto() {
  // Lê o parâmetro dinâmico definido na rota ("/produto/:id").
  const { id } = useParams();

  // Funções globais de notificação (vêm do Context)
  const { notificar, confirmar } = useNotificacao();

  const [produto, setProduto] = useState(null); // null = ainda não chegou

  // Tradução SÓ da descrição. Nome e marca do produto ficam protegidos
  // (aparecem exatamente como a marca oficial). Enquanto "produto" é null, o texto é ''.
  const descricao = useTraducao(produto?.description ?? '', [produto?.brand, produto?.title]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  // Estados do DELETE
  const [excluindo, setExcluindo] = useState(false); // requisição em andamento
  const [excluido, setExcluido] = useState(null); // resposta da API

  // GET do produto. Roda ao abrir a página e se o id da URL mudar.
  useEffect(() => {
    let ignorar = false;

    async function carregar() {
      setCarregando(true);
      setErro('');
      setExcluido(null);

      try {
        const dados = await buscarProduto(id);
        if (!ignorar) setProduto(dados);
      } catch (e) {
        if (!ignorar) setErro(e.message || 'Não foi possível carregar o produto.');
      } finally {
        if (!ignorar) setCarregando(false);
      }
    }

    carregar();
    return () => {
      ignorar = true;
    };
  }, [id]);

  // Ação do botão "Excluir produto" -> DELETE
  async function excluir() {
    // Abre o modal e ESPERA o clique (await). true = Excluir, false = Cancelar.
    const confirmado = await confirmar(
      'Excluir produto',
      `Deseja excluir "${produto.title}"? Esta ação não pode ser desfeita.`,
      'Excluir',
    );
    if (!confirmado) return;

    setExcluindo(true);

    try {
      const resposta = await excluirProduto(id);
      setExcluido(resposta); // guarda { isDeleted: true, deletedOn: ... }
      notificar(
        'sucesso',
        'Produto excluído',
        `"${resposta.title}" foi excluído (simulado) em ${formatarDataHora(resposta.deletedOn)}.`,
      );
    } catch (e) {
      notificar('erro', 'Falha ao excluir', e.message || 'Não foi possível excluir o produto.');
    } finally {
      setExcluindo(false);
    }
  }

  return (
    <section>
      <Link to="/">← Voltar para a lista</Link>

      {carregando && <Mensagem tipo="carregando" texto="Carregando produto..." />}
      {erro && <Mensagem tipo="erro" texto={erro} />}

      {/* O resultado do DELETE aparece na notificação central; aqui só
          registramos na página que o produto foi removido. */}
      {excluido && <p>Este produto foi excluído (simulado).</p>}

      {/* Só desenha os detalhes quando o produto existe e não foi excluído */}
      {produto && !excluido && (
        <article className="detalhe">
          <img src={produto.thumbnail} alt={produto.title} />
          <div>
            <h1>{produto.title}</h1>
            {/* Nem todo produto tem marca na API: só mostramos se existir */}
            {produto.brand && (
              <p className="marca">
                Marca: <strong>{produto.brand}</strong>
              </p>
            )}
            <p className="categoria">{traduzirCategoria(produto.category)}</p>
            <p className={descricao.traduzindo ? 'traduzindo' : ''}>{descricao.texto}</p>
            <p className="preco">{formatarPreco(produto.price)}</p>
            <p>Avaliação: {produto.rating} / 5</p>
            <p>Estoque: {produto.stock} unidades</p>

            {/* disabled evita clicar duas vezes enquanto a requisição roda */}
            <button type="button" className="perigo" onClick={excluir} disabled={excluindo}>
              {excluindo ? 'Excluindo...' : 'Excluir produto'}
            </button>
          </div>
        </article>
      )}
    </section>
  );
}
