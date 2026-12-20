# Na Estante — Front-end

Interface web em formato **SPA (Single Page Application)** para o MVP **Na Estante**, um aplicativo de registro e acompanhamento pessoal de leituras.

Desenvolvida exclusivamente com **HTML5**, **CSS3** e **JavaScript puro (Vanilla JS)**, sem frameworks SPA e sem necessidade de servidor local ou bundler: basta abrir o arquivo `index.html` diretamente no navegador.

## Funcionalidades

- **Resumo por status**: abas clicáveis com contadores reais (`Todos`, `Quero Ler`, `Lendo` e `Concluídos`).
- **Visualização em Cards**: exibição organizada dos livros com status, favorito, avaliação, resenha e gêneros.
- **Filtros combináveis**: busque por autor, filtre por gênero literário, exiba apenas favoritos e combine com o status selecionado.
- **Cadastro e edição de livros**: formulário completo em modal com título, autor, status, favorito e seleção múltipla de gêneros. Os campos de avaliação (1 a 5 estrelas) e resenha ficam disponíveis quando o status é **Concluído**.
- **Detalhes e diário de leitura**: drawer lateral somente leitura com as informações do livro (status, favorito, avaliação, gêneros e resenha) e o histórico cronológico de progresso por data, página e comentário.
- **Confirmação de exclusão** em modal próprio (`<dialog>`) e notificações (toasts) para cada ação.
- **Identidade visual**: tipografia **Baloo 2**, ícone `book.png` e paleta baseada nos tons do ícone.

## Estrutura do Projeto

```text
frontend/
├── index.html          # Estrutura semântica da SPA (header, filtros, cards, modais e drawer)
├── README.md           # Documentação do projeto
├── .gitignore          # Arquivos ignorados pelo Git
├── assets/
│   └── book.png        # Ícone e favicon da aplicação
├── css/
│   └── styles.css      # Estilos personalizados e design system responsivo (Baloo 2)
└── js/
    ├── api.js          # Cliente HTTP (window.api) cobrindo todas as rotas da API
    ├── ui.js           # Helpers de renderização (window.ui), datas e sanitização
    └── app.js          # Estado, filtros, CRUD e diário de leitura
```

## Rotas da API Consumidas

A aplicação integra **todas as 8 rotas** disponíveis na API back-end (`http://127.0.0.1:8000`):

| Método | Rota | Onde é chamada no front-end |
| :--- | :--- | :--- |
| `GET` | `/genres/` | Ao iniciar a aplicação, para preencher o filtro de gêneros e os chips do formulário |
| `GET` | `/books/` | Ao carregar a estante, atualizar contadores e aplicar filtros (`status`, `favorite`, `genre_id`, `author`) |
| `POST` | `/books/` | Ao enviar o modal **Novo Livro** |
| `GET` | `/books/{book_id}` | Ao abrir o drawer lateral de detalhes de um livro |
| `PATCH` | `/books/{book_id}` | Ao editar um livro ou alternar favorito no card |
| `DELETE` | `/books/{book_id}` | Ao confirmar a exclusão no modal **Excluir livro?** |
| `GET` | `/books/{book_id}/reading-logs` | Ao abrir o drawer de detalhes e após registrar um novo progresso |
| `POST` | `/books/{book_id}/reading-logs` | Ao enviar o formulário do **Diário de Leitura** |

## Tecnologias Utilizadas

- **HTML5** semântico e acessível
- **CSS3** personalizado (variáveis CSS, Grid, Flexbox e responsividade)
- **JavaScript (ES6+)** puro — scripts clássicos compatíveis com `file://`
- **Google Fonts** — fonte `Baloo 2`

## Como Configurar e Executar Localmente

### 1. Pré-requisitos

Certifique-se de que a **API back-end (`Na Estante API`)** esteja em execução em `http://127.0.0.1:8000`.

Na pasta do projeto back-end (`backend/na-estante`), execute:

```bash
uv sync
uv run fastapi dev main.py
```

### 2. Executar o Front-end

Não é necessário instalar dependências, usar extensões ou iniciar servidor local:

1. Localize o arquivo `index.html` dentro da pasta `frontend/`.
2. Dê um **duplo clique** em `index.html` (ou abra-o pelo navegador de sua preferência).
3. A página carregará seus livros e gêneros automaticamente a partir da API local.

> **Observação:** caso o servidor back-end não esteja iniciado, um aviso orientando como subir a API será exibido com o botão **Tentar novamente**.
