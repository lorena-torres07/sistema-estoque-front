# Plano do front-end — Pessoas 1, 2 e 3

Atualizado em 30/11/2026 a partir da divisão de tarefas da equipe, do código Angular e das validações relatadas pela desenvolvedora.

Este plano acompanha **todo o front-end Angular**, dividido entre as Pessoas 1, 2 e 3. As entregas Java/PostgreSQL das Pessoas 4 a 6 não são avaliadas aqui.

**Como ler o status:** “Feito” significa que a funcionalidade está no código. “Validado” indica também confirmação do fluxo em execução. “Parcial” significa que existe apenas parte da tarefa, sem completar a entrega da pessoa responsável. “Verificar” indica código existente que ainda precisa de conferência manual antes da entrega final.

## Ajustes de integração incorporados

| Ajuste | O que foi implementado | Verificação pendente |
| --- | --- | --- |
| F1 — Movimentações reais | O formulário em modal envia entrada e saída à API, mostra saldo após sucesso e mensagem específica de erro. O histórico completo está na rota `/movimentacoes` e recarrega após salvar. | Conferir entrada, saída, atualização sem F5 e saída superior ao saldo com o backend atualizado. |
| F2 — Produto sem campo de saldo | Cadastro e edição enviam apenas dados cadastrais e estoque mínimo. O produto começa com saldo 0; entrada e saída mudam o saldo. | Conferir os formulários e o saldo após criar e editar um produto. |
| F3 — Nome EstoqueUp | Nome unificado na aba, nos títulos das rotas, no menu, no pacote npm e no style guide. | Conferir visualmente aba e navegação. |
| F4 — Documentação | README reúne equipe, tecnologias, execução, telas, endpoints e roteiro manual; este plano acompanha o progresso do front-end. | Manter os resultados dos testes manuais atualizados aqui. |

Os arquivos de patch usados para preparar esses ajustes eram material temporário de aplicação. O contrato atual e as pendências ficam no [README](../README.md) e neste plano.

## Visão geral

| Pessoa | Situação atual | Principal pendência |
| --- | --- | --- |
| 1 — Estrutura, Dashboard e complementos do front-end | Dashboard funcional; catálogo de consulta, navegação, listagem, modais e atalhos validados pela desenvolvedora | Revisão visual ampla do Dashboard permanece como tarefa separada. |
| 2 — Produtos e Categorias | Listagens, cadastros, edição, exclusão e busca validados na versão anterior; formulário sem saldo a conferir | Validar no navegador o novo contrato de produto e o bloqueio de exclusão quando houver movimentações. |
| 3 — Movimentação de estoque | Página própria lista o histórico; formulário em modal registra entrada e saída pela API | Validar busca, filtros, paginação, detalhes, responsividade e fluxo ponta a ponta. |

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
| Formulário de produto sem campos de saldo | Implementado; conferir no navegador | Os campos de estoque inicial e atual foram removidos do cadastro e da edição. O formulário explica que o saldo começa em 0 e muda por movimentações. Substitui o ajuste de saldo antes validado. |
| Página de movimentações e navegação | Implementado; conferir no navegador | A Pessoa 1 acrescentou a rota `/movimentacoes`, o item entre Catálogo e Estoque no menu e “Ver todas” no Dashboard. A busca global fica à direita no cabeçalho; o filtro de tipo foi ampliado para mostrar o texto completo. A página usa a mesma estrutura visual de Produtos, com busca, filtros, paginação e detalhes. O registro em modal reutiliza o fluxo da Pessoa 3. |
| Reformulação visual e responsividade das telas de gestão | Validado pela desenvolvedora | Tabelas, cards móveis, modais de cadastro/edição/detalhes, paleta Inter/laranja e sidebar móvel sobreposta seguem as referências e foram conferidos. |
| Atalho do Dashboard para itens em atenção | Validado pela desenvolvedora | “Ver itens em atenção” abre `/produtos?estoque=baixo`; a listagem mostra apenas produtos com saldo igual ou inferior ao mínimo e oferece “Mostrar todos”. |

**Entrega funcional da Pessoa 1:** navegação, Dashboard, catálogo de consulta e estrutura da página de Movimentações ligados à API, com os complementos acima. A página nova e seus filtros ainda precisam de conferência no navegador.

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
4. Em **Editar produto**, altere nome, preço ou estoque mínimo e confira que o saldo permanece igual em **Detalhes** e no Dashboard. Faça uma entrada e uma saída pelo modal de movimentação para conferir as alterações de saldo.
5. Em **Nova categoria**, tente salvar o nome vazio. Confira também os limites de 60 caracteres no nome e 200 na descrição. Tente cadastrar outra categoria com o mesmo nome para conferir a mensagem de duplicidade.

Os casos de validação foram conferidos pela desenvolvedora em execução.

## Pessoa 3 — Movimentação de estoque

| Tarefa da divisão | Status | Evidência e próximo passo |
| --- | --- | --- |
| Criar tela de movimentações | Implementado; conferir no navegador | A rota `/movimentacoes` lista o histórico completo, com busca por produto/observação/data, filtros por tipo e produto, paginação, detalhes e estados de carregamento, vazio e erro. |
| Criar formulário de entrada de produtos | Implementado; conferir no navegador | O modal envia `POST /api/movimentacoes/entrada` e mostra o saldo devolvido pela API. |
| Criar formulário de saída de produtos | Implementado; conferir no navegador | O modal envia `POST /api/movimentacoes/saida`; a API valida saldo disponível. |
| Selecionar produtos cadastrados | Implementado; conferir no navegador | O modal da página consulta `GET /api/produtos`, mostra os produtos existentes e impede salvar sem seleção. Não usa produto fictício se a consulta falhar. |
| Informar a quantidade movimentada | Implementado; conferir no navegador | O modal exige quantidade inteira positiva e a envia à API. |
| Exibir o tipo de movimentação | Implementado; conferir no navegador | O formulário permite Entrada ou Saída; a página e o Dashboard mostram o tipo de cada registro. |
| Exibir histórico de movimentações | Implementado; conferir no navegador | A página consulta `GET /api/movimentacoes`, ordena pela data e oferece busca, filtros e paginação. O Dashboard mostra cinco registros recentes. |
| Exibir data e quantidade movimentada | Implementado; conferir no navegador | A página, os detalhes e o Dashboard mostram data, quantidade e tipo. |
| Mostrar mensagens de sucesso e erro | Implementado; conferir no navegador | A confirmação só aparece após `POST` bem-sucedido. Erros de conexão e a `mensagem` da API, inclusive saldo insuficiente, aparecem no modal. |
| Integrar com a API Java | Implementado; conferir no navegador | O formulário consulta `GET /api/produtos` e envia os `POST` de entrada/saída. A página consulta `GET /api/movimentacoes` e recarrega após sucesso; as outras telas consultam os dados atuais ao abrir. |

**Entrega da Pessoa 3:** formulário em modal e histórico completo na página estão no código; falta a conferência manual ponta a ponta.

## Pendências para concluir a revisão do front-end

1. **Continuar a revisão visual do Dashboard.** Sidebar, catálogo, produtos, categorias, menu móvel, cards, modais, tabelas, abas e paginação foram validados pela desenvolvedora. O Dashboard e elementos adicionais do header ainda podem ser comparados com a referência; não exibir nome, percentuais ou notificações fictícias.
2. **Conferir a responsividade da página e do modal de movimentações.** A lista vira cards no celular; busca, filtros e botão de cadastro também precisam de conferência em largura móvel.
3. **Validar a regra de exclusão da API atualizada.** Produto com movimentações deve permanecer cadastrado e devolver `409`; categoria com produtos vinculados também deve ser protegida conforme o contrato do backend.
4. **Validar a página de Movimentações.** Conferir busca, filtros por tipo e produto, paginação, modal de detalhes, estados de erro/vazio e abertura do formulário pelo botão “Nova movimentação”.
5. **Validar o fluxo completo de estoque.** Com uma categoria e um produto cadastrados, registrar entrada, confirmar o novo saldo e o histórico; registrar saída válida e conferir saldo; testar saída acima do estoque disponível e quantidade inválida.

## Evidências e dependências

- O build de produção Angular foi executado sem erros na branch `feat/dashboard-layout`.
- Após trazer a `main` para `feat/ajustes-front-estoqueup` em 30/11/2026, `npm run build` passou com o modal integrado e as atualizações das três telas. O fluxo com PostgreSQL e API ainda depende da conferência manual da desenvolvedora.
- O build Angular também passou na branch `feat/pagina-movimentacoes` com a rota, a página e o modal de cadastro. Os filtros e o fluxo com dados reais ainda precisam da conferência da desenvolvedora.
- As novas páginas de produtos e categorias foram renderizadas no navegador em largura de desktop e móvel. Também foram inspecionados o menu sobreposto e os modais móveis de cadastro de produto e categoria. Os números e estados exibidos continuam vindo da API, sem dados fictícios.
- A versão anterior do backend local teve 17 testes de integração para cadastro com saldo inicial, ajuste na edição e arquivamento. Esses testes documentam a proposta antiga e não validam o contrato atual da equipe. A desenvolvedora confirmou a exclusão anterior no navegador; a nova regra `409` ainda precisa ser conferida em conjunto com a API atualizada.
- A API local e o proxy Angular responderam HTTP 200 nas consultas de produtos, categorias, estoque baixo e movimentações. O Dashboard não usa números de exemplo como dados reais.
- O back-end local em `sistema-estoque-backend/` é ignorado pelo Git do front-end. O [repasse técnico anterior](Integracao-backend-local.md) ficou preservado como histórico e **não** deve ser usado como contrato atual. A integração de movimentações já está no código; sua execução ainda precisa ser validada pela desenvolvedora.
- O histórico dos arquivos originais de Produtos e Categorias continua atribuído a Lorena Torres no Git, após a movimentação do Angular para a raiz.
