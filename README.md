# Na Estante (Front-end)

Interface SPA do **Na Estante**, meu MVP para organizar leituras pessoais. Foi feita com HTML, CSS e JavaScript puro (sem frameworks SPA) e abre direto pelo arquivo `index.html` no navegador, sem precisar de servidor local ou build.

## O que dá para fazer

- Filtrar livros por status nas abas (`Todos`, `Quero Ler`, `Lendo` e `Concluídos`), com contador em cada aba.
- Buscar por autor, filtrar por gênero e mostrar só os favoritos.
- Cadastrar e editar livros em modal, com título, autor, status, favorito e seleção de gêneros.
- Dar nota (1 a 5 estrelas) e escrever resenha quando o livro está como `Concluído`.
- Abrir o drawer de **Diário de leitura** para ver os dados do livro e adicionar registros com data, página e comentário.
- Favoritar direto pelo card e excluir com modal de confirmação.

## Arquivos do projeto

- `index.html`: estrutura da página, modal de livro e drawer do diário de leitura.
- `css/styles.css`: estilos responsivos usando a fonte **Baloo 2**.
- `assets/book.png`: ícone e favicon da aplicação.
- `js/api.js`: chamadas `fetch` para todas as rotas da API (`window.api`).
- `js/ui.js`: montagem do HTML dos cards, tags, estrelas, registros e sanitização (`window.ui`).
- `js/app.js`: estado da tela, filtros e eventos de formulário.

## Rotas da API usadas

Com a API rodando em `http://127.0.0.1:8000`:

| Método | Rota | Quando é chamada |
| :--- | :--- | :--- |
| `GET` | `/genres/` | Ao abrir a página, para popular o filtro e a seleção de gêneros |
| `GET` | `/books/` | Ao carregar a lista, atualizar os contadores e aplicar filtros |
| `POST` | `/books/` | Ao salvar o formulário **Novo livro** |
| `GET` | `/books/{book_id}` | Ao abrir o drawer de um livro |
| `PATCH` | `/books/{book_id}` | Ao editar um livro ou clicar no favorito do card |
| `DELETE` | `/books/{book_id}` | Ao confirmar no modal **Excluir livro?** |
| `GET` | `/books/{book_id}/reading-logs` | Ao abrir o drawer e depois de adicionar um registro |
| `POST` | `/books/{book_id}/reading-logs` | Ao enviar o formulário do **Diário de leitura** |

## Como rodar localmente

1. Primeiro, suba a API do back-end seguindo as instruções do repositório `na-estante-backend` (com `uv` ou `venv` + `pip`) para ela ficar disponível em `http://127.0.0.1:8000`.
2. Clone este repositório e entre na pasta do projeto:

   ```bash
   git clone https://github.com/isadpr/na-estante-frontend.git
   cd na-estante-frontend
   ```

3. Abra o arquivo `index.html` com duplo clique no navegador.

Se a API não estiver rodando, a tela mostra um aviso com o comando para subir o servidor e um botão para tentar conectar de novo.
