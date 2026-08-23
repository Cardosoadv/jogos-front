<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { listPlayers } from '../../services/playerService'
import type { Player } from '../../types/player'
import PlayerRegisterForm from './PlayerRegisterForm.vue'
import PlayerDetailModal from './PlayerDetailModal.vue'
import { useAuth } from '../../composables/useAuth'
import { resolveMediaUrl } from '../../utils/media'

const subTab = ref<'list' | 'register'>('list')
const { isAuthenticated, openLoginModal } = useAuth()

const players = ref<Player[]>([])
const loading = ref(false)
const loadError = ref('')
const page = ref(1)
const perPage = 12

const selectedPlayerId = ref<number | null>(null)

async function fetchPlayers() {
  loading.value = true
  loadError.value = ''

  try {
    const result = await listPlayers(page.value, perPage)

    if (result.status === 'error') {
      loadError.value = result.message
      players.value = []
      return
    }

    players.value = (result.data as Player[] | undefined) ?? []
  } catch {
    loadError.value = 'Não foi possível conectar à API. Verifique a conexão com o servidor.'
    players.value = []
  } finally {
    loading.value = false
  }
}

function nextPage() {
  page.value += 1
  fetchPlayers()
}

function prevPage() {
  if (page.value <= 1) return
  page.value -= 1
  fetchPlayers()
}

function openPlayer(id: number) {
  selectedPlayerId.value = id
}

function closePlayerModal() {
  selectedPlayerId.value = null
}

function handleRegistered() {
  subTab.value = 'list'
  page.value = 1
  fetchPlayers()
}

function handleDeleted() {
  fetchPlayers()
}

onMounted(fetchPlayers)
</script>

<template>
  <div class="players-panel">
    <div class="section-title-box">
      <h2>👤 Gestão de Jogadores</h2>
      <p>Endpoints REST do módulo de Jogadores (<code>/api/players</code>) da API do Portal de Jogos.</p>
    </div>

    <div class="panel-subnav">
      <button :class="['pill-btn', { active: subTab === 'list' }]" @click="subTab = 'list'">
        📋 Listar Jogadores
      </button>
      <button :class="['pill-btn', { active: subTab === 'register' }]" @click="subTab = 'register'">
        ➕ Registrar Jogador
      </button>
      <button class="pill-btn refresh-btn" v-if="subTab === 'list'" @click="fetchPlayers">
        🔄 Atualizar
      </button>
    </div>

    <div v-if="!isAuthenticated" class="auth-notice-bar">
      <span>ℹ️ Você não está autenticado. Para visualizar e gerenciar jogadores, faça login.</span>
      <button class="btn-notice-login" @click="openLoginModal">🔐 Fazer Login</button>
    </div>

    <section v-if="subTab === 'register'" class="panel-content">
      <PlayerRegisterForm @registered="handleRegistered" />
    </section>

    <section v-else class="panel-content">
      <div v-if="loading" class="state-text">Carregando jogadores...</div>
      <p v-else-if="loadError" class="form-alert error">⚠️ {{ loadError }}</p>
      <p v-else-if="players.length === 0" class="state-text">Nenhum jogador encontrado.</p>

      <div v-else class="players-grid">
        <div v-for="p in players" :key="p.id" class="player-card" @click="openPlayer(p.id)">
          <img
            :src="resolveMediaUrl(p.avatar) ?? 'https://via.placeholder.com/64?text=%3F'"
            :alt="p.username ?? p.email"
            class="player-avatar"
          />
          <div class="player-card-info">
            <span class="player-card-name">{{ p.name || p.username || 'Sem nome' }}</span>
            <span class="player-card-email">{{ p.email }}</span>
          </div>
          <span class="status-dot" :class="{ inactive: !p.active }" :title="p.active ? 'Ativo' : 'Inativo'"></span>
        </div>
      </div>

      <div v-if="!loading && !loadError" class="pagination-bar">
        <button class="btn-secondary-glass" :disabled="page <= 1" @click="prevPage">⬅ Anterior</button>
        <span class="page-indicator">Página {{ page }}</span>
        <button class="btn-secondary-glass" :disabled="players.length < perPage" @click="nextPage">Próxima ➡</button>
      </div>
    </section>

    <PlayerDetailModal
      v-if="selectedPlayerId !== null"
      :player-id="selectedPlayerId"
      @close="closePlayerModal"
      @updated="fetchPlayers"
      @deleted="handleDeleted"
    />
  </div>
</template>

<style scoped>
.players-panel {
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

.players-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 1rem;
}

.player-card {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  background: var(--bg-card);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: var(--radius-md);
  padding: 0.9rem 1.1rem;
  cursor: pointer;
  transition: var(--transition-fast);
  position: relative;
}

.player-card:hover {
  border-color: var(--primary-cyan);
  box-shadow: var(--glow-cyan);
  transform: translateY(-2px);
}

.player-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
}

.player-card-info {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.player-card-name {
  font-weight: 700;
  font-size: 0.95rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.player-card-email {
  font-size: 0.75rem;
  color: var(--color-text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.status-dot {
  position: absolute;
  top: 0.8rem;
  right: 0.8rem;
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
