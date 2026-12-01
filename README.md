<p align="center">
  <img src="public/logo.svg" width="96" alt="Logo da Loja DummyJSON: uma sacola de compras azul">
</p>

# Loja de Produtos (React + Vite + DummyJSON)

Aplicação Web de página única (SPA) feita em React para a avaliação bimestral de
Tecnologias para Internet (Faculdade Senac Cascavel). Ela consome o recurso
**Produtos** da API pública [DummyJSON](https://dummyjson.com/docs/products).
Só o front-end foi desenvolvido: não há backend nem persistência de dados.

**Integrantes:** Alexis e Harley

## Objetivo

Permitir que o usuário navegue por um catálogo de produtos, pesquise, filtre por
categoria, veja os detalhes de um produto, cadastre um novo produto e exclua um produto.

## Endpoints utilizados

Base: `https://dummyjson.com/products`

| Funcionalidade | Método | Endpoint |
| --- | --- | --- |
| Listar produtos | GET | `/products?limit=12` |
| Buscar por texto | GET | `/products/search?q=termo` |
| Listar categorias | GET | `/products/category-list` |
| Filtrar por categoria | GET | `/products/category/{categoria}` |
| Detalhar produto | GET | `/products/{id}` |
| Traduzir a descrição (API MyMemory) | GET | `api.mymemory.translated.net/get?q=texto&langpair=en\|pt-BR` |
| Faixa de promoções | GET | `/products?limit=30&select=id,title,price,discountPercentage,thumbnail` |
| Cadastrar produto | POST | `/products/add` |
| Excluir produto | DELETE | `/products/{id}` |

## Rotas da aplicação

| Rota | Página | O que faz |
| --- | --- | --- |
| `/` | `ListaProdutos` | Lista em cards, busca e filtro por categoria |
| `/produto/:id` | `DetalheProduto` | Detalhes do produto e botão de excluir |
| `/novo` | `NovoProduto` | Formulário de cadastro (POST) |

## Interface e identidade visual

- **Identidade:** tema de loja virtual, com cabeçalho azul e uma logo em SVG (`public/logo.svg`,
  uma sacola de compras) ao lado do nome do app. A imagem é decorativa (`alt=""`), pois o nome
  ao lado já é lido pelos leitores de tela.
- **Faixa de promoções:** logo abaixo do cabeçalho, uma faixa com os 8 produtos de maior desconto
  (campo `discountPercentage` da API) gira continuamente para a direita. Pausa ao passar o mouse
  ou focar com o teclado, e fica parada se o sistema do usuário pede "reduzir movimento".
  Cada item leva à página de detalhe do produto.
- **Notificações no centro da tela:** sucesso e erro de cadastro e exclusão aparecem em um cartão
  central que some sozinho em 4 segundos (ou ao clicar no X).
- **Confirmação de exclusão:** modal com `<dialog>` nativo no lugar do `window.confirm()`, com fundo
  escurecido, foco preso no modal e fechamento com a tecla Esc.
- **Cabeçalho, faixa e rodapé sempre visíveis:** só a área do meio rola.
- **Aparência de loja:** favicon com a logo, rodapé institucional, cartões com efeito ao passar o mouse.
- **Lista:** busca por texto e filtro por categoria lado a lado, com rótulos acima dos campos e
  mesma altura. Os produtos aparecem em cards numa grade que se adapta à largura da tela.
- **Formulário de novo produto:** centralizado na página, em uma coluna estreita (máx. 480 px),
  junto com o título e as mensagens de erro e sucesso.
- **Acessibilidade:** HTML semântico (`header`, `nav`, `main`, `section`, `article`, `footer`),
  `label` ligado ao campo por `htmlFor`/`id`, `role="alert"` para erros, `role="status"` para
  carregando e sucesso, e foco visível ao navegar com a tecla Tab.
- **Responsividade:** CSS com grid, `flex-wrap` e `@media`, sem bibliotecas externas.

## Idioma (português)

- Toda a interface, as mensagens, os comentários do código e a documentação estão em português do Brasil.
- **Categorias:** a API manda nomes em inglês (ex.: `mens-shirts`). Um dicionário em
  `src/utils/categorias.js` traduz para exibição (`Camisas masculinas`). Nas requisições continua o
  nome original, que é o que a API entende.
- **Descrição do produto (página de detalhes):** traduzida automaticamente por uma segunda API pública,
  a [MyMemory](https://mymemory.translated.net/doc/spec.php) (`src/services/traducaoService.js`), com o
  hook `useTraducao`. A tela mostra o texto original e troca pelo português quando a tradução chega.
- **Nome e marca do produto não são traduzidos:** aparecem como o nome oficial. Antes de traduzir a
  descrição, os nomes são trocados por etiquetas e restaurados depois (função `proteger`/`restaurar`).
- **Preços** ficam em dólar, no formato original da API (`US$ 5.98`).

### Limitações da tradução
- É tradução **automática**: algumas frases podem ficar imperfeitas.
- A MyMemory limita o uso gratuito a 5.000 caracteres por dia (50.000 se informado um e-mail em
  `EMAIL_CONTATO`, no arquivo `traducaoService.js`).
- Cada tradução fica salva no `localStorage` do navegador e não é pedida de novo.
- Se a tradução falhar (sem internet, limite diário, nome alterado pelo tradutor), o app mostra a
  descrição original em inglês e continua funcionando normalmente.
- Em um sistema real, a tradução seria feita no servidor (ou cadastrada no banco), e não no navegador.
- O nome do produto e a busca por texto são da API e ficam em inglês (ex.: `phone`, `laptop`).

## Como instalar e executar

Pré-requisito: [Node.js](https://nodejs.org/) (versão LTS).

```bash
npm install
npm run dev
```

Abra o endereço mostrado no terminal ao lado de `Local` (normalmente http://localhost:5173/).

Outros comandos: `npm run build` (gera a versão de produção) e `npm run lint` (verifica o código).

## Estrutura do projeto

```
src/
  main.jsx                 ponto de entrada (BrowserRouter)
  App.jsx                  cabeçalho + tabela de rotas
  index.css                estilos (responsivo)
  components/              componentes reutilizáveis
    Cabecalho.jsx          menu de navegação
    CartaoProduto.jsx      card de um produto (props)
    Mensagem.jsx           carregando / erro / sucesso (props)
    FaixaPromocoes.jsx     faixa animada de ofertas (GET + sort/slice)
    Notificacao.jsx        cartão de notificação central (timer com useEffect)
    ModalConfirmacao.jsx   modal de confirmação com <dialog> (useRef)
  context/                 estado global (Context API)
    NotificacaoContext.js     cria o contexto
    NotificacaoProvider.jsx   guarda o estado: notificar() e confirmar()
    useNotificacao.js         hook para usar nas páginas
  pages/                   uma página por rota
    ListaProdutos.jsx
    DetalheProduto.jsx
    NovoProduto.jsx
  hooks/
    useTraducao.js         traduz a descrição do produto (useState + useEffect)
  services/
    produtosService.js     todas as chamadas fetch à API de produtos
    traducaoService.js     tradução da descrição (MyMemory) com cache, proteção de marca e fallback
  utils/
    categorias.js          tradução dos nomes de categoria
    formatadores.js        preço em dólar e data no padrão brasileiro
public/
  logo.svg                 logo exibida no cabeçalho
```

## Observações sobre limitações da API

- A DummyJSON **simula** as operações de escrita. `POST` e `DELETE` devolvem uma resposta de
  sucesso, mas **nada é salvo de verdade** no servidor.
- Por isso, um produto cadastrado não aparece na lista, e um produto excluído continua
  aparecendo ao recarregar a lista. A aplicação mostra a resposta simulada da API ao usuário.
- O produto "criado" recebe um id novo (por exemplo, 195). Esse id não existe para consulta:
  um `GET /products/195` retorna erro 404.
- A lista usa `limit=12` para não carregar todos os produtos de uma vez.
