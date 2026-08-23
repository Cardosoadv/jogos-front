<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { listGames } from '../../services/gameService'
import type { Game } from '../../types/game'
import GameCreateForm from './GameCreateForm.vue'
import GameDetailModal from './GameDetailModal.vue'
import { useAuth } from '../../composables/useAuth'
import { resolveMediaUrl } from '../../utils/media'

const subTab = ref<'list' | 'create'>('list')
const { isAdmin, isAuthenticated, openLoginModal } = useAuth()

const games = ref<Game[]>([])
const loading = ref(false)
const loadError = ref('')
const page = ref(1)
const perPage = 12

const selectedGameId = ref<number | null>(null)

async function fetchGames() {
  loading.value = true
  loadError.value = ''

  try {
    const result = await listGames(page.value, perPage)

    if (result.status === 'error') {
      loadError.value = result.message
      games.value = []
      return
    }

    games.value = (result.data as Game[] | undefined) ?? []
  } catch {
    loadError.value = 'Não foi possível conectar à API. Verifique a conexão com o servidor.'
    games.value = []
  } finally {
    loading.value = false
  }
}

function nextPage() {
  page.value += 1
  fetchGames()
}

function prevPage() {
  if (page.value <= 1) return
  page.value -= 1
  fetchGames()
}

function openGame(id: number) {
  selectedGameId.value = id
}

function closeGameModal() {
  selectedGameId.value = null
}

function handleCreated() {
  subTab.value = 'list'
  page.value = 1
  fetchGames()
}

function handleDeleted() {
  fetchGames()
}

onMounted(fetchGames)
</script>

<template>
  <div class="games-panel">
    <div class="section-title-box">
      <h2>🎮 Gestão de Jogos</h2>
      <p>Endpoints REST do catálogo de jogos (<code>/api/games</code>) da API do Portal de Jogos.</p>
    </div>

    <div class="panel-subnav">
      <button :class="['pill-btn', { active: subTab === 'list' }]" @click="subTab = 'list'">
        📋 Catálogo
      </button>
      <button
        v-if="isAdmin"
        :class="['pill-btn', { active: subTab === 'create' }]"
        @click="subTab = 'create'"
      >
        ➕ Novo Jogo
      </button>
      <button class="pill-btn refresh-btn" v-if="subTab === 'list'" @click="fetchGames">
        🔄 Atualizar
      </button>
    </div>

    <div v-if="!isAuthenticated" class="auth-notice-bar">
      <span>ℹ️ Faça login com uma conta administradora para cadastrar, editar e gerenciar jogos.</span>
      <button class="btn-notice-login" @click="openLoginModal">🔐 Fazer Login</button>
    </div>
    <p v-else-if="!isAdmin" class="hint-text">
      ℹ️ Sua conta atual não possui permissão de administrador (<code>games.manage</code>) para cadastrar ou editar jogos.
    </p>

    <section v-if="subTab === 'create'" class="panel-content">
      <GameCreateForm @created="handleCreated" />
    </section>

    <section v-else class="panel-content">
      <div v-if="loading" class="state-text">Carregando jogos...</div>
      <p v-else-if="loadError" class="form-alert error">⚠️ {{ loadError }}</p>
      <p v-else-if="games.length === 0" class="state-text">Nenhum jogo cadastrado.</p>

      <div v-else class="games-admin-grid">
        <div v-for="g in games" :key="g.id" class="game-admin-card" @click="openGame(g.id)">
          <img
            :src="resolveMediaUrl(g.cover_image) ?? 'https://via.placeholder.com/280x160?text=Sem+Capa'"
            :alt="g.title"
            class="game-admin-cover"
          />
          <div class="game-admin-info">
            <span class="game-admin-title">{{ g.title }}</span>
            <span v-if="g.category" class="category-badge">{{ g.category.toUpperCase() }}</span>
          </div>
          <span class="status-dot" :class="{ inactive: !g.active }" :title="g.active ? 'Publicado' : 'Rascunho'"></span>
        </div>
      </div>

      <div v-if="!loading && !loadError" class="pagination-bar">
        <button class="btn-secondary-glass" :disabled="page <= 1" @click="prevPage">⬅ Anterior</button>
        <span class="page-indicator">Página {{ page }}</span>
        <button class="btn-secondary-glass" :disabled="games.length < perPage" @click="nextPage">Próxima ➡</button>
      </div>
    </section>

    <GameDetailModal
      v-if="selectedGameId !== null"
      :game-id="selectedGameId"
      @close="closeGameModal"
      @updated="fetchGames"
      @deleted="handleDeleted"
    />
  </div>
</template>

<style scoped>
.games-panel {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.panel-subnav {
  display: flex;
  gap: 0.6rem;
  flex-wrap: wrap;
}

.refresh-btn {
  margin-left: auto;
}

.hint-text {
  font-size: 0.85rem;
  color: var(--color-text-muted);
  background: rgba(0, 242, 254, 0.08);
  border: 1px solid rgba(0, 242, 254, 0.2);
  padding: 0.7rem 1rem;
  border-radius: var(--radius-sm);
}

.panel-content {
  min-height: 120px;
}

.state-text {
  color: var(--color-text-muted);
  padding: 1rem 0;
}

.games-admin-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 1.2rem;
}

.game-admin-card {
  background: var(--bg-card);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: var(--radius-md);
  overflow: hidden;
  cursor: pointer;
  transition: var(--transition-fast);
  position: relative;
}

.game-admin-card:hover {
  border-color: var(--primary-cyan);
  box-shadow: var(--glow-cyan);
  transform: translateY(-4px);
}

.game-admin-cover {
  width: 100%;
  height: 130px;
  object-fit: cover;
  display: block;
}

.game-admin-info {
  padding: 0.8rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}

.game-admin-title {
  font-weight: 700;
  font-size: 0.95rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.category-badge {
  align-self: flex-start;
  background: rgba(255, 255, 255, 0.08);
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 0.7rem;
  color: var(--color-text-muted);
}

.status-dot {
  position: absolute;
  top: 0.7rem;
  right: 0.7rem;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--accent-green);
  box-shadow: 0 0 8px var(--accent-green);
}

.status-dot.inactive {
  background: var(--color-text-dim);
  box-shadow: none;
}

.pagination-bar {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1.2rem;
  margin-top: 1.5rem;
}

.page-indicator {
  font-size: 0.85rem;
  color: var(--color-text-muted);
}

.form-alert {
  padding: 0.7rem 1rem;
  border-radius: var(--radius-sm);
  font-size: 0.85rem;
  font-weight: 600;
}

.form-alert.error {
  background: rgba(247, 37, 133, 0.12);
  color: var(--accent-pink);
  border: 1px solid rgba(247, 37, 133, 0.3);
}

.auth-notice-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  background: rgba(0, 240, 255, 0.08);
  border: 1px solid rgba(0, 240, 255, 0.25);
  border-radius: var(--radius-sm);
  padding: 0.8rem 1.2rem;
  margin-bottom: 1.5rem;
  font-size: 0.85rem;
  color: var(--color-text);
}

.btn-notice-login {
  background: linear-gradient(135deg, #00f0ff, #7000ff);
  color: #fff;
  border: none;
  border-radius: var(--radius-sm);
  padding: 0.4rem 0.9rem;
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
  transition: transform 0.15s, box-shadow 0.2s;
}

.btn-notice-login:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 240, 255, 0.35);
}
</style>
