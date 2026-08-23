# Relatório de Evolução do Sistema (Front-end)

**Versão Atual do Sistema**: `1.2.1`
**Data**: 2026-08-23

---

## Histórico de Alterações e Versões

### [v1.2.1] - 2026-08-23
#### Corrigido:
- **Normalização de URL e Tratamento de Barras Duplicadas na API REST**:
  - Implementada função `normalizeBaseUrl` e helper `getApiBaseUrl()` em `src/composables/useApiConfig.ts` para sanitizar a URL base configurada (removendo barras finais no localStorage e inputs).
  - Atualizados `src/services/gameService.ts`, `src/services/playerService.ts` e `src/utils/media.ts` para consumirem a URL normalizada, eliminando erros de rota gerados por caminhos com barra dupla (ex.: `/api//games`).
- **Configurações do Sistema**:
  - Atualizada a versão do sistema em `package.json`, `README.md` e `.agents/relatorio_evolucao.md` para `1.2.1`.

### [v1.2.0] - 2026-08-22
#### Adicionado:
- **Telas do Módulo de Jogos (CRUD com imagem de capa, integração com `/api/games`)**:
  - Criada a aba "🛠️ Gerenciar Jogos" com o painel `GamesPanel.vue`, cobrindo os endpoints do controller `App\Controllers\Api\Game` da API:
    - **Catálogo público** (`GET /api/games`), visível a qualquer visitante, sem autenticação.
    - **Criação** (`POST /api/games`) via `GameCreateForm.vue`, com upload opcional de imagem de capa já no cadastro (encadeando `POST /api/games` + `POST /api/games/(:id)/cover`).
    - **Visualização, edição, exclusão e upload de capa** (`GET`/`PUT`/`DELETE /api/games/(:id)`, `POST /api/games/(:id)/cover`) via `GameDetailModal.vue`.
  - **Controle de acesso na UI**: os controles de criar/editar/excluir/enviar capa só aparecem com o novo toggle "🛡️ Modo Administrador" (persistido em `useApiConfig`), ativado no modal de perfil. Deixado explícito que esse toggle apenas controla a exibição — a autorização real é sempre validada pela API através da permissão `games.manage` do token configurado.
  - Criados `src/types/game.ts` e `src/services/gameService.ts`, seguindo o mesmo padrão do módulo de Jogadores.
- **Correções**:
  - Corrigido bug de parsing das respostas de criação: `POST /api/players` e `POST /api/games` retornam a entidade criada em uma chave própria (`player`/`game`) no nível raiz do JSON, não aninhada em `data` — o front lia `result.data`, que nunca existia nessas respostas, então o evento de "registrado/criado" nunca dependia de dados reais. Corrigido com os novos tipos `PlayerRegisterResult`/`GameCreateResult` e leitura direta da chave correta.
  - Corrigido carregamento de avatar/capa: a API retorna esses campos como caminho relativo ao seu próprio domínio (ex.: `uploads/avatars/x.png`), mas as telas tentavam carregá-los relativos à origem do front. Criado `src/utils/media.ts` (`resolveMediaUrl`) para resolver a URL absoluta contra a origem da API configurada, usado em `PlayersPanel`, `PlayerDetailModal`, `GamesPanel` e `GameDetailModal`.
  - Extraídos os tipos `ApiSuccess`/`ApiError`/`ApiResult` para `src/types/api.ts` (antes duplicados em `player.ts`), reexportados para não quebrar os pontos de uso existentes.
- **Validado manualmente** de ponta a ponta contra a API real rodando localmente (SQLite): criação com upload de capa, listagem, edição, exclusão e ocultação correta dos controles de administrador para um token sem a permissão `games.manage`.
- **Configurações do Sistema**:
  - Atualizada a versão do sistema em `package.json`, `README.md`, no rodapé da aplicação e em `.agents/relatorio_evolucao.md` para `1.2.0`.

### [v1.1.0] - 2026-08-22
#### Adicionado:
- **Telas do Módulo de Jogadores (integração com `/api/players`)**:
  - Criada a aba de navegação "👤 Jogadores" com o painel `PlayersPanel.vue`, cobrindo todos os endpoints já implementados no controller `App\Controllers\Api\Player` da API:
    - **Listagem paginada** (`GET /api/players`) em grade de cartões com status ativo/inativo.
    - **Registro público de jogador** (`POST /api/players`) via `PlayerRegisterForm.vue`, com validação de campos e exibição de erros retornados pela API.
    - **Visualização e edição** (`GET`/`PUT` `/api/players/(:id)`) via `PlayerDetailModal.vue`.
    - **Exclusão de jogador** (`DELETE /api/players/(:id)`) com confirmação.
    - **Upload de avatar** (`POST /api/players/(:id)/avatar`) com pré-visualização e substituição da imagem.
  - Criado cliente HTTP tipado em `src/services/playerService.ts` e tipos em `src/types/player.ts`, respeitando o envelope de resposta JSON (`status`, `message`, `data`, `errors`) documentado em `.agents/DesignPatterns.md` da API.
  - Criado composable `src/composables/useApiConfig.ts` para configurar e persistir (localStorage) a URL base da API e o token de acesso (Bearer) usados pelas rotas protegidas pelo filtro `tokens` do Shield; campo de token adicionado ao modal de perfil existente.
  - Promovidos estilos de botões, pílulas e modais (`btn-primary-glow`, `btn-secondary-glass`, `pill-btn`, `modal-backdrop`, `modal-card`, `btn-close-modal`) para `src/style.css` (global), permitindo reuso consistente entre `App.vue` e os novos componentes de tela.
  - Criado `.agents/DesignPatterns.md` (v1.0.0) documentando a arquitetura em camadas do front-end (`types -> services -> composables -> components`), espelhando o padrão já adotado no repositório da API.
- **Configurações do Sistema**:
  - Atualizada a versão do sistema em `package.json`, `README.md`, no rodapé da aplicação e em `.agents/relatorio_evolucao.md` para `1.1.0`.

### [v1.0.0] - 2026-08-22
#### Adicionado:
- **Inicialização do Projeto Front-end**:
  - Criado o projeto Vue 3 com TypeScript e Vite.
  - Configurado o plugin `vite-plugin-singlefile` em `vite.config.ts` para empacotar toda a aplicação SPA (HTML, CSS e JavaScript inline) em um **único arquivo HTML** de distribuição em `dist/index.html`.
- **Interface e Design System (UI/UX)**:
  - Implementado design com estética moderna no modo escuro, suporte a Glassmorphic CSS, cores neon (Cyan/Purple/Gold), e fontes Google ('Outfit' e 'Rajdhani').
  - Criado catálogo dinâmico de jogos com filtros por categoria, busca reativa e ordenação.
  - Implementado simulador de jogo arcade interativo via HTML5 Canvas em TypeScript (`Cyber Neon Runner 2077`).
  - Adicionadas janelas modais para simulador de carteira de jogador (saldo, moedas e bônus) e configuração de integração com API REST.
  - Suporte a internacionalização (i18n) no cabeçalho (PT-BR, EN, ES) alinhado com o backend.
- **Configurações e Versionamento**:
  - Definida versão inicial `1.0.0` (SemVer) nos metadados do `package.json`, `README.md` e `.agents/relatorio_evolucao.md`.
