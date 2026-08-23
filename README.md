# Portal de Jogos - Frontend (Vue 3 + TypeScript + Vite Single File)

**Versão**: `v1.2.1`  
**Arquitetura**: Single Page Application (SPA) empacotada em **Arquivo Único** (Single-File HTML).

---

## 🚀 Sobre o Projeto

Aplicação de front-end do Portal de Jogos desenvolvida com **Vue 3 (Composition API & `<script setup>`)**, **TypeScript** e **Vite**. O projeto está configurado via `vite-plugin-singlefile` para permitir a compilação de todo o código da aplicação (HTML, CSS e JavaScript inline) em um único arquivo de distribuição (`dist/index.html`), facilitando a distribuição, hospedagem e integração direta com motores backend como o CodeIgniter 4 API.

---

## ✨ Funcionalidades

- 👤 **Gestão de Jogadores (API REST)**: Telas integradas ao módulo `/api/players` da API (listar com paginação, registrar, visualizar, editar dados, excluir e enviar avatar), autenticando via token Bearer configurável no perfil.
- 🎮 **Gestão de Jogos (API REST)**: Telas integradas ao módulo `/api/games` da API (catálogo público, criação, edição, exclusão e upload de imagem de capa). Cadastro/edição/exclusão são restritos a administradores, controlados pelo "Modo Administrador" no perfil.
- 🎮 **Catálogo de Jogos Dinâmico**: Filtros por categoria (Ação, Arcade, Cassino, RPG, Estratégia), busca em tempo real e ordenação.
- ⚡ **Simulador de Jogo Interativo**: Mini-jogo arcade construído em HTML5 Canvas e TypeScript (`Cyber Neon Runner 2077`) com detecção de colisões e pontuação.
- 🏆 **Ranking Globais (Leaderboards)**: Exibição dos melhores jogadores, pontuações e premiações.
- 💳 **Gestão de Carteira e Perfil**: Modal com simulação de saldo, moedas (coins), depósitos e configuração de endpoint da API REST.
- 🌐 **Internacionalização (i18n)**: Suporte a múltiplos idiomas no cabeçalho (Português, Inglês e Espanhol).
- 🎨 **Design Moderno e Glassmorphism**: Tema escuro com efeitos de neon, sombras suaves e responsividade total.

---

## 🛠️ Instalação e Execução

### Pré-requisitos
- Node.js (v18+ recomendado)
- npm

### 1. Instalar dependências
```bash
npm install
```

### 2. Executar em ambiente de desenvolvimento (Dev Server)
```bash
npm run dev
```

### 3. Compilar em Arquivo Único (Build Single File)
```bash
npm run build
```
O arquivo gerado será compilado em `dist/index.html`.

---

## 📑 Versionamento

Seguimos o padrão **SemVer (Semantic Versioning)**.  
Consulte o histórico detalhado de alterações no arquivo de relatório de evolução em [.agents/relatorio_evolucao.md](file:///d:/codes/xampp/jogos/front/.agents/relatorio_evolucao.md).
