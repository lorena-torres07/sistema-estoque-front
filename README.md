# EstoqueUp — Front-end

Interface Angular do sistema de gestão de estoque de supermercado. A API Java/Spring Boot e o PostgreSQL ficam no [repositório do backend](https://github.com/gaahtenorio/sistema-estoque-backend).

## Documentação

- [Plano de tarefas do front-end](docs/Plano-tarefas-Frontend.md): responsabilidades, entregas e validações.
- [Style guide](docs/style-guide.md): padrões visuais da interface.
- [Integração com o backend local](docs/Integracao-backend-local.md): registro **histórico** de ajustes locais; consulte o aviso no início antes de usar os contratos antigos.

## Equipe

| Integrante | Frente | Responsabilidade |
| --- | --- | --- |
| Gabriel Tenório | Back-end | Projeto Spring Boot, PostgreSQL e categorias |
| Renata Oliveira | Back-end | Movimentações e estoque baixo |
| Luis Felipe Bezerra | Back-end | Produtos e validações |
| Mariana Oliveira | Front-end | Estrutura, navegação, Dashboard, catálogo e ajustes de interface |
| Lorena Torres | Front-end | Telas de produtos e categorias, organização e publicação |
| José Luis Felipe | Front-end | Formulário de entrada e saída de movimentações |

As telas de produtos e categorias partiram do trabalho de Lorena Torres; os commits originais permanecem no histórico do Git.

## Tecnologias e organização

| Camada | Tecnologia | Local |
| --- | --- | --- |
| Front-end | Angular 21, TypeScript 5.9 e RxJS | Este repositório |
| API | Java 21 e Spring Boot | [Repositório do backend](https://github.com/gaahtenorio/sistema-estoque-backend) |
| Banco | PostgreSQL | Configuração do backend |

O Angular está na raiz. As rotas ficam em `src/app/app.routes.ts`, as telas em `src/app/pages/`, o layout em `src/app/layout/` e as chamadas HTTP em `src/app/services/`. A pasta `sistema-estoque-backend/`, se estiver presente localmente, é ignorada pelo Git deste repositório.

## Como executar

1. Instale Node.js compatível com Angular 21 (20.19+ ou 22.12+) e execute `npm ci` na raiz deste repositório.
2. Inicie o PostgreSQL e o backend **na pasta do repositório do backend**, seguindo as instruções de lá. No PowerShell, use `.\mvnw.cmd spring-boot:run`. Configure a senha do banco conforme o README do backend. A API deve responder em `http://127.0.0.1:8080/api/categorias`.
3. Em outro terminal, na raiz deste repositório, execute `npm start` e abra `http://localhost:4200/`.

O [proxy de desenvolvimento](proxy.conf.json) encaminha `/api` para `http://127.0.0.1:8080`. Se a API estiver desligada, as telas que consultam dados exibirão erro. Para gerar o pacote de produção, execute `npm run build`; os arquivos para hospedagem ficam em `dist/catalogo/browser/`. Em produção, configure as rotas do Angular e o encaminhamento de `/api` para o backend; o proxy funciona somente no servidor de desenvolvimento.

## Páginas e integração

| Rota/tela | Funcionalidade | Endpoints usados |
| --- | --- | --- |
| `/dashboard` | Indicadores, estoque baixo e cinco últimas movimentações | `GET /api/produtos`, `GET /api/produtos/estoque-baixo`, `GET /api/movimentacoes` |
| `/catalogo` | Consulta por nome/código, categoria, preço e disponibilidade | `GET /api/produtos`, `GET /api/categorias` |
| `/movimentacoes` | Histórico completo com busca, filtros, paginação, detalhes e botão de nova movimentação | `GET /api/movimentacoes`, `GET /api/produtos`, `POST /api/movimentacoes/entrada`, `POST /api/movimentacoes/saida` |
| `/produtos` | Busca, filtros, paginação, cadastro, edição, detalhes e exclusão | `GET/POST /api/produtos`, `PUT/DELETE /api/produtos/{id}`, `GET /api/categorias` |
| `/categorias` | Busca, paginação, cadastro, edição, detalhes e exclusão | `GET/POST /api/categorias`, `PUT/DELETE /api/categorias/{id}`, `GET /api/produtos` |

O cadastro e a edição de produto enviam somente dados cadastrais e estoque mínimo. Exemplo de `POST /api/produtos`:

```json
{
  "nome": "Refrigerante Cola 2L",
  "codigoBarras": "7894900011517",
  "preco": 8.49,
  "estoqueMinimo": 5,
  "categoriaId": 1
}
```

Pelo contrato atualizado da equipe, o produto começa com saldo **0**. `quantidadeEmEstoque` é um dado de **resposta**, mostrado nas telas, e não é enviado nos formulários. A alteração do saldo deve ocorrer por `POST /api/movimentacoes/entrada` ou `POST /api/movimentacoes/saida`. A API também deve impedir a exclusão de produtos com movimentações registradas (`409`).

No menu lateral, **Movimentações** fica entre Catálogo e Estoque. O Dashboard também tem o atalho “Ver todas”. Na página, “Nova movimentação” abre o formulário em modal. A página consulta o histórico completo e permite buscar por produto, observação ou data, filtrar por tipo e produto, paginar e ver detalhes. Os filtros e a paginação funcionam sobre os registros devolvidos por `GET /api/movimentacoes`.

O formulário envia a operação à API e só mostra confirmação após resposta de sucesso. Se a API recusar a saída por saldo insuficiente, a mensagem retornada em `mensagem` aparece no modal. Após salvar, a página de Movimentações atualiza o histórico sem F5; Dashboard, Produtos e Catálogo consultam os dados atuais quando abertos. O saldo atual da confirmação vem da resposta do `POST`; a tabela histórica mostra quantidade e data, sem tratar o saldo atual como saldo daquela movimentação.

## Roteiro de conferência manual

Com banco, backend e Angular rodando:

1. Cadastre uma categoria e um produto. No formulário de produto, confira que não há campos “Estoque inicial” ou “Estoque atual” e que aparece a explicação sobre movimentações.
2. Confirme que o produto novo aparece com **0 unidades** em Produtos, Catálogo e Dashboard. Edite os dados cadastrais e confira que o saldo continua igual.
3. Confira “EstoqueUp” na aba do navegador, no menu lateral e nos títulos das rotas.
4. Abra **Movimentações** pelo menu ou pelo atalho “Ver todas” do Dashboard. Use **Nova movimentação** e registre uma **Entrada** de 10. O modal fecha após sucesso, e a nova linha aparece na tabela sem F5.
5. Teste a busca por produto ou observação, os filtros de tipo e produto, a paginação quando houver mais de oito itens e o ícone de olho para ver detalhes. Confira também a página no celular.
6. Registre uma **Saída** de 7. Confira saldo 3 em Produtos e Catálogo e alerta de estoque baixo no Dashboard quando o mínimo for 5.
7. Tente uma saída maior que o saldo disponível. O modal deve permanecer aberto e mostrar a explicação específica da API; nenhum saldo deve mudar nem surgir uma linha no histórico.
8. Após registrar movimentações, tente excluir o produto e confira a resposta `409` da API.

O [plano do front-end](docs/Plano-tarefas-Frontend.md) distingue o que já foi validado do que ainda precisa de conferência manual.
