# Relatório de Evolução do Sistema (Front-end)

**Versão Atual do Sistema**: `1.1.0`
**Data**: 2026-08-22

---

## Histórico de Alterações e Versões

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
