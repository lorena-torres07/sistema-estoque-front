# EstoqueUp — Front-end (Angular)

Interface web do **EstoqueUp**, sistema de gestão de estoque para supermercado.
Permite consultar o catálogo, cadastrar categorias e produtos, registrar entradas e
saídas e acompanhar indicadores e alertas no Dashboard. Desenvolvido em **Angular 21**,
consome a API REST do repositório do back-end:

**[gaahtenorio/sistema-estoque-backend](https://github.com/gaahtenorio/sistema-estoque-backend)** — Java 21 + Spring Boot 4 + PostgreSQL

---

## Equipe

| Integrante | Frente | Responsabilidade |
|---|---|---|
| Gabriel Tenório | Back-end | Estrutura do projeto Spring Boot, conexão com PostgreSQL, módulo de **Categorias** |
| Renata Oliveira | Back-end | Módulo de **Movimentações** (entrada/saída) e consulta de **estoque baixo** |
| Luis Felipe Bezerra | Back-end | Módulo de **Produtos** (CRUD, validações, código de barras) |
| Mariana Oliveira | Front-end | Estrutura e navegação do Angular, **Dashboard**, **Catálogo** e layout responsivo |
| Lorena Torres | Front-end | Telas de **Produtos** e **Categorias**, organização do repositório e publicação |
| José Luis Felipe | Front-end | Modal de **Movimentações** (entrada e saída) |

---

## 1. Descrição do projeto

### Objetivo

Dar ao operador do supermercado uma interface simples para ver o que há em estoque,
cadastrar itens, registrar entradas e saídas e identificar o que precisa de reposição.
Todos os números exibidos vêm da API — nenhum dado é simulado no front.

### Funcionalidades

| Tela | O que faz |
|---|---|
| **Dashboard** (`/dashboard`) | Cards com total de produtos, unidades em estoque e itens com estoque baixo; tabela de alertas e as 5 últimas movimentações. Link "Ver itens em atenção" abre a gestão de produtos já filtrada. |
| **Catálogo** (`/catalogo`) | Vitrine de consulta (somente leitura) com busca por nome/código de barras e filtro por categoria, preço e disponibilidade. |
| **Produtos** (`/produtos`) | Gestão completa: busca, filtro por categoria, filtro por estoque baixo (`?estoque=baixo`), paginação, cadastro, edição, detalhes e exclusão. Aceita `?categoria=<id>` e `?busca=` pela URL. |
| **Categorias** (`/categorias`) | Gestão completa: busca, paginação, cadastro, edição, detalhes e exclusão; mostra quantos produtos cada categoria tem (link para a lista filtrada). |
| **Movimentação** (botão no header) | Modal global para registrar **entrada** ou **saída** de um produto, mostrando o saldo atual e o mínimo. Após salvar, Dashboard, Produtos e Catálogo recarregam sozinhos. |

### Regras refletidas na interface

- Todo produto nasce com saldo **0**; o saldo só muda pelo modal de movimentação. O formulário de produto **não** tem campo de saldo.
- Saída maior que o saldo disponível é recusada pela API (409) e a mensagem aparece no modal.
- Categoria com produtos não pode ser excluída; produto com movimentações não pode ser excluído — em ambos os casos a mensagem da API aparece no modal.
- Erros da API chegam no formato `{ status, erro, mensagem, campos? }` e o campo `mensagem` (ou `campos.<campo>`) é exibido ao usuário.

---

## 2. Tecnologias e versões

| Tecnologia | Versão | Uso |
|---|---|---|
| Angular | **21.2** (`@angular/*`) | Framework (componentes standalone, signals, novo control flow `@if/@for`) |
| TypeScript | **5.9** | Linguagem |
| Node.js / npm | **20.19+** (ou 22.12+) | Runtime para `ng serve` / `ng build` |
| RxJS | 7.8 | Observables (chamadas HTTP) |
| @fontsource/dm-sans, dm-serif-text | 5.x | Fontes empacotadas localmente |
| Angular CLI | 21.2 | Build e servidor de desenvolvimento |

O projeto está na **raiz do repositório** (`src/`, `angular.json`, `package.json`).

---

## 3. Pré-requisitos

- **Node.js 20.19+** e **npm** (`node -v`, `npm -v`)
- **Git**
- API do back-end rodando em `http://localhost:8080` (ver README do back-end: precisa de JDK 21 e PostgreSQL 17)

---

## 4. Como configurar e executar

### 4.1 Clonar e instalar

```bash
git clone https://github.com/lorena-torres07/sistema-estoque-front.git
cd sistema-estoque-front
npm ci
```

### 4.2 Subir o back-end (em outro terminal)

```bash
# na pasta do sistema-estoque-backend, com o PostgreSQL rodando
./mvnw spring-boot:run          # Linux / macOS
mvnw.cmd spring-boot:run        # Windows
```

A API deve responder em `http://localhost:8080/api/categorias`.

### 4.3 Subir o front-end

```bash
npm start
```

Abra **http://localhost:4200**. O servidor de desenvolvimento usa o
[`proxy.conf.json`](proxy.conf.json) (configurado em `angular.json → serve.options.proxyConfig`)
para encaminhar toda chamada `/api/**` para `http://127.0.0.1:8080`.

### 4.4 Build de produção

```bash
npm run build
```

Saída em `dist/catalogo/`. Ao publicar, configure *fallback* para `index.html` nas rotas
e encaminhe `/api` para a API (o `proxy.conf.json` só vale no `ng serve`).

---

## 5. Como o front-end se comunica com o back-end

```
Angular (localhost:4200)  ──/api/**──►  proxy.conf.json (ng serve)  ──►  Spring Boot (localhost:8080)
```

- Base relativa `/api` definida uma única vez em [`src/app/services/catalogo-api.ts`](src/app/services/catalogo-api.ts) (token `CATALOGO_API_URL`).
- Serviços: `CatalogoApi` (produtos, categorias, movimentações) e `DashboardApi` (indicadores, estoque baixo, histórico).
- Erros HTTP são traduzidos por `mensagemErro()` em [`src/app/pages/shared/catalogo-ui.ts`](src/app/pages/shared/catalogo-ui.ts): usa `erro.error.mensagem` quando existir; se `status === 0`, avisa que a API está inacessível.
- Após registrar uma movimentação, `AtualizacaoEstoqueService` avisa as páginas abertas para recarregarem os dados.

### Endpoints consumidos por tela

| Tela | Endpoints |
|---|---|
| Dashboard | `GET /api/produtos` · `GET /api/produtos/estoque-baixo` · `GET /api/movimentacoes` |
| Catálogo | `GET /api/produtos` · `GET /api/categorias` |
| Produtos | `GET /api/produtos` · `POST /api/produtos` · `PUT /api/produtos/{id}` · `DELETE /api/produtos/{id}` · `GET /api/categorias` |
| Categorias | `GET /api/categorias` · `POST /api/categorias` · `PUT /api/categorias/{id}` · `DELETE /api/categorias/{id}` · `GET /api/produtos` |
| Movimentação | `POST /api/movimentacoes/entrada` · `POST /api/movimentacoes/saida` · `GET /api/produtos` |

### Corpo enviado

```json
// POST /api/produtos — o saldo NÃO é enviado (nasce 0)
{ "nome": "Refrigerante Cola 2L", "codigoBarras": "7894900011517", "preco": 8.49, "estoqueMinimo": 5, "categoriaId": 1 }

// POST /api/movimentacoes/entrada  (ou /saida)
{ "produtoId": 1, "quantidade": 15, "observacao": "Compra fornecedor" }
```

A tabela completa de endpoints, com respostas e códigos de erro, está no README do back-end.

---

## 6. Estrutura do projeto

```
sistema-estoque-front/
├── angular.json                  # build/serve (proxyConfig: proxy.conf.json)
├── proxy.conf.json               # /api/** → http://127.0.0.1:8080 (desenvolvimento)
├── package.json
├── docs/
│   ├── style-guide.md            # tipografia, cores e componentes
│   ├── Plano-tarefas-Frontend.md # divisão de tarefas e validações realizadas
│   └── Integracao-backend-local.md  # histórico do repasse ao back-end (contrato final = README)
└── src/
    ├── index.html
    ├── main.ts                   # bootstrap (provideHttpClient, provideRouter)
    ├── styles.css                # estilos globais (layout, sidebar, header)
    └── app/
        ├── app.component.ts      # shell: sidebar + header + <router-outlet> + notificação
        ├── app.routes.ts         # dashboard, catalogo, produtos, categorias (lazy)
        ├── layout/               # header.component.ts (busca global + botão Movimentação), sidebar.component.ts
        ├── models/               # categoria.ts, produto.ts (tipos da API)
        ├── pages/
        │   ├── dashboard/        # indicadores, alertas e últimas movimentações
        │   ├── catalogo/         # vitrine de consulta
        │   ├── produtos/         # gestão de produtos (lista + modal formulário/detalhes/exclusão)
        │   ├── categorias/       # gestão de categorias
        │   └── shared/           # catalogo-ui.ts (utils), catalogo.css, movimentacao-modal.component.*
        └── services/             # catalogo-api.ts, dashboard-api.ts, atualizacao-estoque.service.ts, notificacao.service.ts
```

Padrões usados: componentes **standalone** com `imports: [...]`, **signals** para estado, `computed()` para listas filtradas/paginadas, formulários reativos (`FormBuilder.nonNullable`), `<dialog>` nativo para modais, carregamento sob demanda de páginas (`loadComponent`).

---

## 7. Roteiro de teste manual (ponta a ponta)

Com PostgreSQL, back-end e front-end rodando:

1. **Categorias → Nova categoria**: cadastrar "Bebidas". Deve aparecer na lista com 0 produtos.
2. Tentar cadastrar outra "Bebidas" → mensagem da API ("Já existe uma categoria…").
3. **Produtos → Novo produto**: cadastrar "Refrigerante Cola 2L", categoria Bebidas, preço 8,99, mínimo 5, código de barras 7894900011517. Deve aparecer com **0 un.** e status "Sem estoque".
4. Clicar em **+ Movimentação** (header) → escolher o produto (ver "Saldo atual: 0 un.") → **Entrada**, 10 → Salvar. Notificação "Entrada registrada com sucesso."
5. Ir ao **Dashboard**: 10 unidades em estoque e a entrada em "Últimas movimentações". O produto não aparece em "Alertas" (10 > 5).
6. **+ Movimentação → Saída**, 7 → Salvar. Dashboard: 3 unidades; produto aparece em **Alertas de estoque baixo**. "Ver itens em atenção" abre Produtos filtrado (banner "Exibindo produtos com estoque baixo ou zerado").
7. **+ Movimentação → Saída**, 50 → o modal mostra a mensagem da API ("Quantidade solicitada (50) maior que o estoque disponível (3)…") e continua aberto.
8. **Produtos → Excluir** o produto → a API recusa ("Não é possível excluir… possui movimentações") e a mensagem aparece no modal.
9. **Categorias → Excluir** "Bebidas" → a API recusa (possui produto).
10. Em **Catálogo**, buscar "cola" → encontra o produto; filtrar por Bebidas → idem.

---

## 8. Fluxo de trabalho no GitHub

- Branch principal **`main`** sempre buildando (`npm run build` sem erros).
- Cada entrega em branch própria (`feat/...`, `fix/...`, `docs/...`) → **Pull Request** → revisão → merge.
- Mensagens de commit no padrão `tipo: descrição`.

---

## 9. Observações

- **Não usar o link da Vercel para demonstração**: o `proxy.conf.json` só existe no `ng serve`; em produção o `/api` precisa ser encaminhado para uma API hospedada (hoje não está). Rodar tudo localmente.
- `docs/Integracao-backend-local.md` descreve um *repasse* feito ao time do back-end durante a integração. O **contrato final** é o deste README e o do back-end: a API **não** aceita `quantidadeInicial`/`quantidadeEmEstoque` no produto; o saldo muda apenas por movimentações.
