# Plano do front-end — Pessoas 1, 2 e 3

Atualizado em 30/11/2026 a partir da divisão de tarefas da equipe, do código Angular e das validações relatadas pela desenvolvedora.

Este plano acompanha **todo o front-end Angular**, dividido entre as Pessoas 1, 2 e 3. As entregas Java/PostgreSQL das Pessoas 4 a 6 não são avaliadas aqui.

**Como ler o status:** “Feito” significa que a funcionalidade está no código. “Validado” indica também confirmação do fluxo em execução. “Parcial” significa que existe apenas parte da tarefa, sem completar a entrega da pessoa responsável. “Verificar” indica código existente que ainda precisa de conferência manual antes da entrega final.

## Visão geral

| Pessoa | Situação atual | Principal pendência |
| --- | --- | --- |
| 1 — Estrutura, Dashboard e complementos do front-end | Dashboard funcional; catálogo de consulta, navegação, listagem, modais e atalhos validados pela desenvolvedora | Revisão visual ampla do Dashboard permanece como tarefa separada. |
| 2 — Produtos e Categorias | Listagens, cadastros, edição, exclusão e busca validados na versão anterior; formulário sem saldo a conferir | Validar no navegador o novo contrato de produto e o bloqueio de exclusão quando houver movimentações. |
| 3 — Movimentação de estoque | Dashboard consulta o histórico; modal visual de entrada/saída existe, mas nesta branch ainda não envia POST | Integrar a entrega da outra branch e criar histórico completo, se mantido no escopo. |

## Pessoa 1 — Estrutura e Dashboard

| Tarefa da divisão | Status | Evidência e próximo passo |
| --- | --- | --- |
| Criar e configurar o projeto Angular | Feito | App standalone Angular 21 configurado em `package.json`, `angular.json` e `src/main.ts`. A base do catálogo veio da entrega original de Lorena Torres. |
| Configurar rotas em `app.routes.ts` | Feito | `/` abre `/dashboard`; `/catalogo` é a consulta de produtos; `/produtos` e `/categorias` são as telas de gestão em [`app.routes.ts`](../src/app/app.routes.ts). |
| Criar layout principal, sidebar e header | Validado pela desenvolvedora | [`app.component.ts`](../src/app/app.component.ts) organiza o layout. A sidebar tem **Catálogo** separado do grupo **Estoque**, que contém **Produtos** e **Categorias**. Em telas pequenas, uma seta no header abre o menu sobre a página; a seta de fechar, o fundo escurecido, a navegação e Escape o fecham. A sidebar permanece fixa na rolagem da página. |
| Desenvolver a tela Dashboard | Feito | Página em `src/app/pages/dashboard` com cards, alertas, últimas movimentações e estados de carregamento, vazio e erro. |
| Mostrar total de produtos e quantidade em estoque | Feito | `GET /api/produtos`: contagem dos cadastros e soma de `quantidadeEmEstoque`. |
| Mostrar produtos com estoque baixo | Feito | `GET /api/produtos/estoque-baixo`: contagem e tabela; o back-end define baixo como `quantidadeEmEstoque <= estoqueMinimo`. |
| Consumir a API para alimentar os indicadores | Feito; integração consultada | [`dashboard-api.ts`](../src/app/services/dashboard-api.ts) usa endpoints reais. As consultas GET de produtos, categorias, estoque baixo e movimentações responderam HTTP 200 pela API e pelo proxy Angular. |
| Ajustar responsividade | Validado pela desenvolvedora | Menu sobreposto, cabeçalho móvel e cards da lista foram conferidos após os ajustes das novas imagens. |

### Complementos implementados pela Pessoa 1

Estes itens foram acrescentados ao front-end após a base original de Produtos e Categorias. Eles ficam sob responsabilidade da Pessoa 1, mesmo quando aparecem nas telas de gestão da Pessoa 2.

| Complemento | Status | Evidência e próximo passo |
| --- | --- | --- |
| Catálogo de consulta separado da gestão | Validado pela desenvolvedora | Nova rota `/catalogo` com cards, busca por nome ou código, filtro por categoria e exibição de preço e disponibilidade vindos da API. O menu Catálogo não duplica mais a página `/produtos`. Esta tela não depende da Pessoa 3, responsável por movimentações. |
| Detalhes do produto | Validado pela desenvolvedora | Modal com categoria, preço, saldo, mínimo, situação e código; ação usa ícone de olho. O novo visual foi confirmado. |
| Detalhes da categoria | Validado pela desenvolvedora | Modal com nome, descrição e total de produtos vinculados; ação usa ícone de olho. |
| Paginação de produtos e categorias | Validado pela desenvolvedora | Até 8 produtos e 5 categorias por página, com contagem, números e controles Anterior/Próximo. |
| Avisos de confirmação após ações | Validado pela desenvolvedora | Mensagens temporárias no canto inferior direito após cadastro, edição ou exclusão concluídos pela API. |
| Formulário de produto sem campos de saldo | Implementado; conferir no navegador | Os campos de estoque inicial e atual foram removidos do cadastro e da edição. O formulário explica que o saldo começa em 0 e muda por movimentações. Substitui o ajuste de saldo antes validado. A integração de movimentações está em outra branch. |
| Reformulação visual e responsividade das telas de gestão | Validado pela desenvolvedora | Tabelas, cards móveis, modais de cadastro/edição/detalhes, paleta Inter/laranja e sidebar móvel sobreposta seguem as referências e foram conferidos. |
| Atalho do Dashboard para itens em atenção | Validado pela desenvolvedora | “Ver itens em atenção” abre `/produtos?estoque=baixo`; a listagem mostra apenas produtos com saldo igual ou inferior ao mínimo e oferece “Mostrar todos”. |

**Entrega funcional da Pessoa 1:** navegação, Dashboard e catálogo de consulta ligados à API, com os complementos acima. A tabela de movimentações é somente leitura; o modal de entrada/saída nesta branch ainda não grava na API. A integração está em outra branch da Pessoa 3.

## Pessoa 2 — Produtos e Categorias

| Tarefa da divisão | Status | Evidência e próximo passo |
| --- | --- | --- |
| Listagem de produtos | Validado pela desenvolvedora | Tabela com código, nome, categoria, preço, quantidade, status e ações em ícones. No celular, cada produto aparece em um card legível, com informações em duas colunas e ações abaixo. Busca, filtro, abas e botão laranja seguem a referência visual. |
| Formulário de cadastro de produtos | Fluxo anterior validado; ajuste pendente de conferência | O modal envia `nome`, `preco`, `categoriaId`, `codigoBarras` opcional e `estoqueMinimo`. A nova regra cria o produto com saldo 0; a remoção do campo de saldo ainda precisa de conferência no navegador. |
| Formulário de edição de produtos | Fluxo anterior validado; ajuste pendente de conferência | A edição de dados cadastrais continua no modal. O campo de saldo foi removido conforme o novo contrato e ainda precisa de conferência no navegador. |
| Exclusão de produtos | Fluxo anterior validado; novo contrato a conferir | A API atualizada deve bloquear com `409` a exclusão de produtos com movimentações. O modal explica essa regra e mostra a mensagem devolvida pela API. |
| Listagem de categorias | Validado pela desenvolvedora | Tabela com nome, descrição, contagem de produtos e ações em ícones. Busca, abas e botão laranja seguem a referência visual. |
| Cadastro de categorias | Validado pela desenvolvedora | Modal e chamada `POST` existentes; fluxo e novo visual confirmados em execução. |
| Edição e exclusão de categorias | Validado pela desenvolvedora | A desenvolvedora confirmou edição e exclusão funcionando, inclusive após o ajuste visual do formulário. |
| Busca de produtos por nome | Validado pela desenvolvedora | A busca por nome funcionou na conferência manual. O front também aceita busca por código de barras. |
| Validação dos formulários | Validado pela desenvolvedora | Os casos de cadastro, edição e valores inválidos foram conferidos em execução. O roteiro utilizado está abaixo. |
| Integração com a API Java | Feito; cadastros validados | [`catalogo-api.ts`](../src/app/services/catalogo-api.ts) centraliza GET/POST/PUT/DELETE de produtos e categorias. Os fluxos de cadastro de ambos foram confirmados pela desenvolvedora. |

**Entrega funcional original da Pessoa 2:** cadastros, edição, exclusão, busca e validações confirmados pela desenvolvedora. Detalhes, paginação, avisos e os novos ajustes visuais são complementos da Pessoa 1, registrados acima.

**Ideia para uma etapa futura — lixeira de produtos:** o contrato atual bloqueia a exclusão de produtos com movimentações. Uma lixeira exigiria uma nova decisão da equipe e endpoints de arquivamento, consulta e restauração no backend, além da rota/tela no Angular. Esta ideia ainda não faz parte das tarefas implementadas.

### Como validar os formulários

Use uma categoria e um produto de teste. Em cada tentativa inválida, clique em **Salvar** e confira que o modal continua aberto, o campo mostra a mensagem correspondente e nenhum registro novo aparece na lista.

1. Em **Novo produto**, deixe o nome vazio, não escolha categoria e deixe o preço vazio; tente salvar. Corrija um campo por vez e confira que os avisos desaparecem conforme os valores ficam válidos.
2. Digite preço negativo ou com mais de duas casas decimais; depois teste letras, números negativos e valores vazios em **Estoque mínimo**. Esses valores devem ser recusados. Zero é permitido no estoque mínimo. Confira também que não há campos para informar saldo.
3. Em **Código de barras**, digite letras ou menos de 8 dígitos; deve aparecer o aviso. Com 8 a 14 dígitos, o campo deve ser aceito. Tente cadastrar outro produto com o mesmo código para conferir a mensagem da API.
4. Em **Editar produto**, altere nome, preço ou estoque mínimo e confira que o saldo permanece igual em **Detalhes** e no Dashboard. Depois que a branch de movimentações for integrada, faça uma entrada e uma saída para conferir as alterações de saldo.
5. Em **Nova categoria**, tente salvar o nome vazio. Confira também os limites de 60 caracteres no nome e 200 na descrição. Tente cadastrar outra categoria com o mesmo nome para conferir a mensagem de duplicidade.

Os casos de validação foram conferidos pela desenvolvedora em execução.

## Pessoa 3 — Movimentação de estoque

| Tarefa da divisão | Status | Evidência e próximo passo |
| --- | --- | --- |
| Criar tela de movimentações | Pendente | Não existe rota `/movimentacoes` nem página própria de histórico completo. Há um modal global no header e consulta recente no Dashboard. |
| Criar formulário de entrada de produtos | Parcial | O modal tem opção Entrada, mas nesta branch o botão Salvar não chama `POST /api/movimentacoes/entrada`. A integração está em outra branch. |
| Criar formulário de saída de produtos | Parcial | O modal tem opção Saída, mas nesta branch o botão Salvar não chama `POST /api/movimentacoes/saida`. A integração está em outra branch. |
| Selecionar produtos cadastrados | Parcial | O modal consulta `GET /api/produtos`, mas nesta branch usa um produto fictício caso a consulta falhe. Corrigir ao integrar a outra branch. |
| Informar a quantidade movimentada | Parcial | O modal tem campo de quantidade inteira positiva; falta enviar o valor para a API nesta branch. |
| Exibir o tipo de movimentação | Parcial | O Dashboard mostra `ENTRADA`/`SAIDA` nas últimas movimentações; falta exibir na tela completa e nos formulários. |
| Exibir histórico de movimentações | Parcial | O Dashboard consulta `GET /api/movimentacoes`, mas mostra só cinco registros. Falta a página de histórico completo. |
| Exibir data e quantidade movimentada | Parcial | A tabela recente do Dashboard mostra esses campos. Repetir na página de histórico, com formatação clara. |
| Mostrar mensagens de sucesso e erro | Parcial | O modal atual mostra sucesso sem gravar dados. Integrar os `POST` e exibir erros da API, inclusive estoque insuficiente, antes de considerar o fluxo funcional. |
| Integrar com a API Java | Parcial | Existe `GET /api/movimentacoes` no Dashboard e `GET /api/produtos` no modal. Faltam nesta branch os `POST` de entrada/saída e a atualização dos dados após salvar. |

**Entrega da Pessoa 3:** integração do modal concluída em outra branch, ainda ausente nesta. A consulta recente no Dashboard não substitui uma página de histórico completo.

## Pendências para concluir a revisão do front-end

1. **Continuar a revisão visual do Dashboard.** Sidebar, catálogo, produtos, categorias, menu móvel, cards, modais, tabelas, abas e paginação foram validados pela desenvolvedora. O Dashboard e elementos adicionais do header ainda podem ser comparados com a referência; não exibir nome, percentuais ou notificações fictícias.
2. **Repetir a conferência de responsividade quando a Pessoa 3 entregar sua tela.** O layout atual foi validado pela desenvolvedora.
3. **Validar a regra de exclusão da API atualizada.** Produto com movimentações deve permanecer cadastrado e devolver `409`; categoria com produtos vinculados também deve ser protegida conforme o contrato do backend.
4. **Implementar a entrega da Pessoa 3.** Criar página, formulários de entrada e saída, seleção de produtos, quantidade, histórico completo, mensagens e chamadas `POST`. Depois conectar a rota no menu, as ações do Dashboard e a atualização dos indicadores após movimentar estoque.
5. **Validar o fluxo completo de estoque.** Com uma categoria e um produto cadastrados, registrar entrada, confirmar o novo saldo e o histórico; registrar saída válida e conferir saldo; testar saída acima do estoque disponível e quantidade inválida.

## Evidências e dependências

- O build de produção Angular foi executado sem erros na branch `feat/dashboard-layout`.
- As novas páginas de produtos e categorias foram renderizadas no navegador em largura de desktop e móvel. Também foram inspecionados o menu sobreposto e os modais móveis de cadastro de produto e categoria. Os números e estados exibidos continuam vindo da API, sem dados fictícios.
- A versão anterior do backend local teve 17 testes de integração para cadastro com saldo inicial, ajuste na edição e arquivamento. Esses testes documentam a proposta antiga e não validam o contrato atual da equipe. A desenvolvedora confirmou a exclusão anterior no navegador; a nova regra `409` ainda precisa ser conferida em conjunto com a API atualizada.
- A API local e o proxy Angular responderam HTTP 200 nas consultas de produtos, categorias, estoque baixo e movimentações. O Dashboard não usa números de exemplo como dados reais.
- O back-end local em `sistema-estoque-backend/` é ignorado pelo Git do front-end. O [repasse técnico anterior](Integracao-backend-local.md) ficou preservado como histórico e **não** deve ser usado como contrato atual. A integração de movimentações foi concluída em outra branch e ainda não consta nesta.
- O histórico dos arquivos originais de Produtos e Categorias continua atribuído a Lorena Torres no Git, após a movimentação do Angular para a raiz.
