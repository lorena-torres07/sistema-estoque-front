# EstoqueUp — Tarefas do Front-end (Angular)

Preparado em 29/11/2026 a partir da `main` do `sistema-estoque-front` (commit `249df08`).
Todos os códigos abaixo **foram testados**: os 3 patches aplicam limpos numa cópia fresca da `main` e `ng build` termina sem erros depois de cada um.

## Visão geral

| # | Tarefa | Prioridade | Por quê |
|---|---|---|---|
| **F1** | Modal de Movimentação passa a chamar a API + telas recarregam sozinhas | 🔴 Crítica | Hoje o botão "Salvar" só faz `console.log` e mostra "Movimentação registrada." sem enviar nada. Critério **Integração** da banca. |
| **F2** | Remover campos "Estoque inicial/atual" do formulário de produto | 🟠 Alta | A API não aceita esses campos; o usuário digita um saldo e ele é ignorado silenciosamente. |
| **F3** | Unificar o nome do sistema em **EstoqueUp** | 🟡 Média | Hoje aparece "Mercatto" (title, rotas, aria-label), "EstoqueUp" (sidebar) e "catalogo-supermercado" (package.json). |
| **F4** | README do front consolidado | 🟡 Média | Critério **Documentação**: hoje usa "Pessoa 1…6", não tem nomes e descreve um contrato antigo. |

Tempo estimado: **F1–F3 ≈ 30 min** (aplicar patches, buildar, testar) · **F4 ≈ 15 min**.

---

## Pré-requisitos

- Node.js **20.19+** (`node -v`) e npm
- Back-end rodando em `http://localhost:8080` para o teste manual (ver README do back)
- Permissão de push em `lorena-torres07/sistema-estoque-front`

---

## Como aplicar (recomendado): patches com `git apply`

Copie os 3 arquivos `.patch` para **dentro da pasta do projeto** (raiz, ao lado do `package.json`) e, no PowerShell/terminal:

```powershell
cd C:\caminho\para\sistema-estoque-front
git checkout main
git pull origin main
git checkout -b feat/integracao-movimentacoes-e-ajustes
npm ci                                  # só se ainda não tiver node_modules
```

### Patch 1 — Movimentação integrada (F1)

```powershell
git apply --check 01-movimentacao.patch   # deve ficar em silêncio = OK
git apply 01-movimentacao.patch
npx ng build                             # tem que terminar com "Application bundle generation complete"
git add -A
git commit -m "feat: registra entrada e saida de estoque na API a partir do modal" -m "O modal de Movimentacao agora chama POST /api/movimentacoes/entrada ou /saida com {produtoId, quantidade, observacao}, mostra o saldo atual do produto, exibe a mensagem de erro do back-end (ex.: saida maior que o saldo) e remove o produto ficticio do fallback. Novo AtualizacaoEstoqueService: Dashboard, Produtos e Catalogo recarregam sozinhos apos salvar."
```

**O que muda (8 arquivos):**

| Arquivo | Mudança |
|---|---|
| `src/app/services/catalogo-api.ts` | + `registrarMovimentacao(tipo, dados)` |
| `src/app/services/atualizacao-estoque.service.ts` | **novo** — `Subject` que avisa "o saldo mudou" |
| `src/app/pages/shared/movimentacao-modal.component.ts` | `salvar()` chama a API e trata erro; `abrirForm()` sem produto fictício; mostra saldo atual |
| `src/app/pages/shared/movimentacao-modal.component.html` | linha "Saldo atual / mínimo", estado "Carregando produtos…", botão desabilitado sem produtos |
| `src/app/pages/shared/catalogo.css` | estilo `.campo-ajuda` |
| `src/app/pages/dashboard/dashboard.page.ts` | assina `mudou$` → `carregar()` |
| `src/app/pages/produtos/produtos.page.ts` | idem |
| `src/app/pages/catalogo/catalogo.page.ts` | idem |

### Patch 2 — Formulário sem saldo (F2)

```powershell
git apply --check 02-formulario-sem-saldo.patch
git apply 02-formulario-sem-saldo.patch
npx ng build
git add -A
git commit -m "refactor: remove campos de saldo do formulario de produto" -m "A API nao aceita quantidadeInicial/quantidadeEmEstoque: todo produto nasce com 0 e o saldo muda apenas por movimentacoes. Campo removido do formulario e do payload; texto de ajuda adicionado; modal de exclusao passa a avisar que produtos com movimentacoes nao podem ser excluidos."
```

**O que muda (3 arquivos):** `produtos.page.ts` (form group, `abrirForm`, `salvar`), `produtos.page.html` (campo removido + texto de ajuda + texto do modal de exclusão), `models/produto.ts` (remove `quantidadeInicial?` e `quantidadeEmEstoque?` de `ProdutoDados`).

### Patch 3 — Nome EstoqueUp (F3)

```powershell
git apply --check 03-nome-estoqueup.patch
git apply 03-nome-estoqueup.patch
npx ng build
git add -A
git commit -m "chore: unifica o nome do sistema como EstoqueUp" -m "Substitui Mercatto por EstoqueUp no title do index.html, nos titles das rotas, no aria-label da sidebar e no style-guide; package.json passa a se chamar estoqueup-front."
```

**O que muda (5 arquivos):** `src/index.html`, `src/app/app.routes.ts` (4 títulos), `src/app/layout/sidebar.component.ts` (aria-label), `package.json` (name), `docs/style-guide.md` (título).

### Se `git apply --check` falhar

Provavelmente a `main` mudou depois que os patches foram gerados. Tente:

```powershell
git apply --3way 01-movimentacao.patch
```

Se ainda falhar, aplique na mão: cada `.patch` é um diff legível (abre no VS Code) com as linhas `-` (remover) e `+` (adicionar) e algumas linhas de contexto.

---

## Teste manual (antes do push)

Com PostgreSQL + back-end (`mvnw.cmd spring-boot:run`) + front (`npm start`) rodando, abra http://localhost:4200:

1. Cadastrar uma categoria e um produto (se o banco estiver vazio). O produto aparece com **0 un.**
2. **+ Movimentação** → escolher o produto → aparece "Saldo atual: 0 un." → **Entrada**, 10 → Salvar → notificação "Entrada registrada com sucesso."
3. Estando no **Dashboard** ao salvar: os cards e a tabela "Últimas movimentações" atualizam **sem recarregar a página**.
4. **+ Movimentação → Saída**, 9999 → o modal continua aberto com a mensagem da API: *"Quantidade solicitada (9999) maior que o estoque disponível (10)…"*
5. **Produtos → Novo produto**: o formulário **não** tem mais "Estoque inicial"; há um texto explicando que o saldo vem das movimentações.
6. **Produtos → Excluir** um produto com movimentações → mensagem da API no modal.
7. Fechar o back-end e tentar salvar uma movimentação → *"A API está inacessível…"* (nada de produto fictício).
8. Título da aba e menu lateral mostram **EstoqueUp**.

---

## F4 — README do front

1. Substituir **todo** o conteúdo de `README.md` pelo arquivo `README-front.md`deste pacote.
2. Adicionar este aviso no **topo** de `docs/Integracao-backend-local.md` (o documento descreve um repasse antigo e contradiz o contrato final):

```markdown
> ⚠️ **Documento histórico.** O contrato final adotado pela equipe está no [README.md](../README.md).
> A API oficial **não** aceita `quantidadeInicial`/`quantidadeEmEstoque` em produtos: todo produto nasce com saldo 0
> e o saldo muda apenas por `POST /api/movimentacoes/entrada|saida`. A exclusão de produto com movimentações é bloqueada (409).
```

3. (Opcional) Em `docs/Plano-tarefas-Frontend.md`, marcar as linhas da "Pessoa 3 — Movimentação" como concluídas.

```powershell
git add README.md docs/Integracao-backend-local.md
git commit -m "docs: README consolidado com equipe, rotas, contrato da API e roteiro de teste"
```

---

## Push e Pull Request

```powershell
git push -u origin feat/integracao-movimentacoes-e-ajustes
```

Abrir o PR para `main` com o título **"Integração de movimentações, formulário sem saldo, nome EstoqueUp e README"** e esta descrição:

```markdown
## O que muda
- **Movimentação integrada**: o modal chama `POST /api/movimentacoes/entrada|saida`, mostra o saldo atual,
  trata o erro 409 (saída > saldo) e não usa mais dados fictícios. Dashboard, Produtos e Catálogo
  recarregam sozinhos após salvar (`AtualizacaoEstoqueService`).
- **Formulário de produto sem campos de saldo**: a API não os aceita; saldo só muda por movimentações.
- **Nome unificado**: EstoqueUp em title, rotas, sidebar e style-guide.
- **README** consolidado (equipe, tecnologias, execução, contrato da API, roteiro de teste).

## Verificação
`npx ng build` sem erros após cada commit; roteiro de teste manual do README executado com a API local.
```

Depois do merge: `git checkout main && git pull && git branch -d feat/integracao-movimentacoes-e-ajustes && git fetch --prune`.

---

## Fora do escrito (não bloqueiam a entrega)

- **Tela de histórico completo de movimentações** (`/movimentacoes`): hoje só o Dashboard mostra as 5 últimas. Seria um extra para o menu "Estoque".
- **Vercel**: o `vercel.json` publica o front, mas `/api` não é encaminhado — não usar o link da Vercel na demo.
- **Lixeira / restauração de produtos**: depende de decisão e endpoints no back-end.
