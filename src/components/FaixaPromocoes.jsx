// ============================================================
// components/FaixaPromocoes.jsx - faixa de ofertas em movimento contínuo
//
// COMO FUNCIONA (3 ideias):
//  1) Busca produtos na API (GET) e escolhe os de MAIOR desconto
//     usando métodos de array do JavaScript (sort e slice).
//  2) Repete a lista DUAS vezes lado a lado.
//  3) O CSS anima essa fila de -50% até 0 (move para a DIREITA). Quando
//     chega em 0, volta a -50% de forma invisível, porque a segunda
//     metade é idêntica à primeira -> parece um giro infinito.
// ============================================================
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { listarPromocoes } from '../services/produtosService.js';
import { formatarPreco } from '../utils/formatadores.js';

export default function FaixaPromocoes() {
  const [itens, setItens] = useState([]);

  // Busca uma vez, quando o app abre.
  useEffect(() => {
    listarPromocoes()
      .then((dados) => {
        // [...lista] cria uma CÓPIA (sort altera o array original).
        // sort((a, b) => b - a) ordena do maior para o menor desconto.
        // slice(0, 8) fica só com os 8 primeiros.
        const destaques = [...dados.products]
          .sort((a, b) => b.discountPercentage - a.discountPercentage)
          .slice(0, 8);
        setItens(destaques);
      })
      .catch(() => {
        // Se falhar, a faixa simplesmente não aparece (não é essencial).
      });
  }, []);

  // Sem dados ainda: não desenha nada.
  if (itens.length === 0) return null;

  // Lista duplicada: [A, B, C, A, B, C]
  const lista = [...itens, ...itens];

  return (
    <section className="faixa" aria-label="Promoções em destaque">
      <p className="faixa-rotulo">Ofertas</p>

      <div className="faixa-janela">
        <ul className="faixa-trilho">
          {lista.map((produto, indice) => {
            // Os itens da segunda metade são só "enfeite" para o loop:
            // escondemos dos leitores de tela e tiramos do foco do teclado.
            const copia = indice >= itens.length;

            // Preço com desconto: preço * (1 - desconto/100)
            const precoFinal = produto.price * (1 - produto.discountPercentage / 100);

            return (
              <li
                key={`${produto.id}-${indice}`}
                className="faixa-item"
                aria-hidden={copia || undefined}
              >
                <Link to={`/produto/${produto.id}`} tabIndex={copia ? -1 : 0}>
                  <img src={produto.thumbnail} alt="" width="32" height="32" />
                  <span>{produto.title}</span>
                  <span className="faixa-desconto">
                    -{Math.round(produto.discountPercentage)}%
                  </span>
                  <span className="faixa-preco">{formatarPreco(precoFinal)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
