<!--
  Skill / Architecture Documentation: Game Portal Frontend (SPA)
  Version: 1.0.0
  Date: 2026-08-22
  Framework: Vue 3 (Composition API + <script setup>) + TypeScript + Vite
-->

# Game Portal Frontend - Design Patterns & Architectural Guidelines

## 1. Overview & System Scope
This project is the **Single Page Application (SPA)** frontend for the Game Portal, built with **Vue 3**, **TypeScript** and **Vite**, packaged via `vite-plugin-singlefile` into a single distributable `dist/index.html`. It consumes the RESTful **Game Portal API** (see the sibling `jogos-api` repository and its own `.agents/DesignPatterns.md`).

---

## 2. Layered Structure

```
src/
  types/         -> TypeScript interfaces mirroring the API's JSON contracts
  services/      -> Typed HTTP clients (fetch wrappers), one per API resource
  composables/   -> Shared reactive state (e.g. API base URL, auth token)
  components/    -> Feature screens, grouped by domain (e.g. players/)
  App.vue        -> Shell: navigation tabs, global modals, top-level layout
```

### 2.1 Types (`src/types`)
- Plain TypeScript interfaces that mirror the API's entity shape and its standard JSON envelope (`status`, `message`, `data`, `errors`, `meta`), as documented in the API's `DesignPatterns.md`.
- No business logic; declarative shape definitions only.

### 2.2 Services (`src/services`)
- One module per API resource (e.g. `playerService.ts` for `/api/players`).
- Wrap `fetch`, attach the `Authorization: Bearer <token>` header when a token is configured, and always resolve to the typed `ApiResult<T>` envelope — callers branch on `status` instead of relying on thrown exceptions for expected API errors.
- Services are the **only** place that knows API URLs and HTTP verbs. Components never call `fetch` directly.

### 2.3 Composables (`src/composables`)
- Small reactive singletons shared across components (e.g. `useApiConfig.ts` holds the API base URL and access token, persisted to `localStorage`).
- No DOM access, no component lifecycle coupling.

### 2.4 Components (`src/components/<domain>/`)
- Grouped by domain/feature (e.g. `players/` for the Player module screens).
- A panel component (e.g. `PlayersPanel.vue`) owns the screen's local state (pagination, active sub-view) and composes smaller, focused components (list, form, modal).
- Screens call **Services**, never build request bodies or URLs inline.

### 2.5 Shared UI Primitives (`src/style.css`)
- Design tokens (colors, radii, shadows, gradients) are defined once as CSS custom properties in `:root`.
- Reusable building blocks shared across components (buttons, pills, modal shell) live in the **global** stylesheet, since Vue's `<style scoped>` does not leak into child components. Component-specific layout stays in that component's own `<style scoped>` block.

---

## 3. API Integration Standard
- Every service function returns `Promise<ApiResult<T>>`, matching the API's response schema. UI code checks `result.status === 'error'` and renders `result.message` / `result.errors` accordingly — never assumes a request "just worked".
- The API base URL and Bearer access token are user-configurable at runtime (Profile modal in `App.vue`) via the `useApiConfig` composable, since this SPA can point at any deployment of the backend.
- Endpoints protected by the API's `tokens` filter (Shield personal access tokens) require the token to be set; screens surface a hint when it is missing instead of failing silently.

---

## 4. File & System Versioning Standards (SemVer)
- **Versioning Standard**: Semantic Versioning 2.0.0 (`MAJOR.MINOR.PATCH`), kept in sync across `package.json`, `README.md` and the footer version tag in `App.vue`.
- **Change Log Maintenance**: System evolution, architectural updates, and version increments must be logged in `.agents/relatorio_evolucao.md`.
