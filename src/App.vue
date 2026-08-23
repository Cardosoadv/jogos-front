<script setup lang="ts">
import { ref, reactive, watch, computed, onMounted, onUnmounted } from 'vue'
import PlayersPanel from './components/players/PlayersPanel.vue'
import GamesPanel from './components/games/GamesPanel.vue'
import LoginModal from './components/auth/LoginModal.vue'
import { apiConfig } from './composables/useApiConfig'
import { useAuth } from './composables/useAuth'
import { resolveMediaUrl } from './utils/media'

// --- Types & Interfaces ---
export interface Game {
  id: number
  title: string
  category: 'acao' | 'arcade' | 'cassino' | 'rpg' | 'estrategia'
  image: string
  rating: number
  playersCount: number
  isHot?: boolean
  isNew?: boolean
  isJackpot?: boolean
  jackpotValue?: string
  description: string
}

export interface LeaderboardUser {
  rank: number
  name: string
  avatar: string
  score: number
  prize: string
  badge?: string
}

// --- State Management ---
const activeTab = ref<'home' | 'games' | 'leaderboard' | 'wallet' | 'players' | 'manageGames'>('home')
const selectedCategory = ref<string>('todos')
const searchQuery = ref<string>('')
const sortBy = ref<'popular' | 'recent' | 'rating'>('popular')
const currentLanguage = ref<'pt-BR' | 'en' | 'es'>('pt-BR')

// Autenticação nativa por Sessão CodeIgniter Shield
const {
  user,
  isAuthenticated,
  isAdmin,
  isLoginModalOpen,
  checkSession,
  logout,
  openLoginModal,
  closeLoginModal,
} = useAuth()

// User State sincronizado com a sessão Shield
const player = reactive({
  id: 0,
  username: 'Visitante',
  email: '',
  avatar: 'https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=150&auto=format&fit=crop&q=80',
  level: 42,
  xp: 8450,
  nextLevelXp: 10000,
  balance: 1450.0,
  coins: 12500,
  isAuthenticated: false,
})

watch(
  user,
  (currentUser) => {
    if (currentUser) {
      player.id = currentUser.id
      player.username = currentUser.username || currentUser.name || 'Jogador'
      player.email = currentUser.email || ''
      player.avatar =
        resolveMediaUrl(currentUser.avatar) ||
        'https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=150&auto=format&fit=crop&q=80'
      player.isAuthenticated = true
    } else {
      player.id = 0
      player.username = 'Visitante'
      player.email = ''
      player.avatar =
        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80'
      player.isAuthenticated = false
    }
  },
  { immediate: true },
)

async function handleLogout() {
  await logout()
  showProfileModal.value = false
}

// Modals
const showGameModal = ref(false)
const selectedGame = ref<Game | null>(null)
const showWalletModal = ref(false)
const showProfileModal = ref(false)

// Mini Game Canvas State
const canvasRef = ref<HTMLCanvasElement | null>(null)
const gameState = ref<'idle' | 'playing' | 'gameover'>('idle')
const gameScore = ref(0)
const gameCoinsCollected = ref(0)

// --- Games Catalog ---
const games = ref<Game[]>([
  {
    id: 1,
    title: 'Cyber Neon Runner 2077',
    category: 'acao',
    image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600&auto=format&fit=crop&q=80',
    rating: 4.9,
    playersCount: 3420,
    isHot: true,
    description: 'Corra pelas ruas iluminadas por néon da metrópole futurista desviando de obstáculos e acumulando criptomoedas.'
  },
  {
    id: 2,
    title: 'Nexus Space Odyssey',
    category: 'arcade',
    image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80',
    rating: 4.8,
    playersCount: 2150,
    isNew: true,
    description: 'Pilote sua espaçonave através de campos de asteroides e combata frotas alienígenas em tempo real.'
  },
  {
    id: 3,
    title: 'Golden Dragon Slots',
    category: 'cassino',
    image: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=600&auto=format&fit=crop&q=80',
    rating: 4.95,
    playersCount: 5210,
    isHot: true,
    isJackpot: true,
    jackpotValue: 'R$ 850.000',
    description: 'Gire os rolos místico do Dragão Dourado com multiplicadores gigantescos e giros grátis acumulativos.'
  },
  {
    id: 4,
    title: 'Shadow Realm RPG',
    category: 'rpg',
    image: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=600&auto=format&fit=crop&q=80',
    rating: 4.7,
    playersCount: 1890,
    description: 'Explore masmorras sombrias, enfrente chefões lendários e evolua seus equipamentos mágicos.'
  },
  {
    id: 5,
    title: 'Galactic Tactics',
    category: 'estrategia',
    image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=600&auto=format&fit=crop&q=80',
    rating: 4.6,
    playersCount: 1340,
    isNew: true,
    description: 'Construa sua base espacial, gerencie recursos e domine territórios intergalácticos.'
  },
  {
    id: 6,
    title: 'Mega Fruit Frenzy 777',
    category: 'cassino',
    image: 'https://images.unsplash.com/photo-1596838132731-3301c3fd4317?w=600&auto=format&fit=crop&q=80',
    rating: 4.85,
    playersCount: 4100,
    isJackpot: true,
    jackpotValue: 'R$ 320.000',
    description: 'Slot arcade clássico de frutas neon com giros bônus e prêmio acumulado em tempo real.'
  }
])

// --- Leaderboard Data ---
const leaderboard = ref<LeaderboardUser[]>([
  { rank: 1, name: 'Vortex_Master', avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80', score: 184500, prize: 'R$ 5.000,00', badge: '🥇 Lendário' },
  { rank: 2, name: 'CyberQueen', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80', score: 162300, prize: 'R$ 3.000,00', badge: '🥈 Mestre' },
  { rank: 3, name: 'NeonSniper', avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=100&auto=format&fit=crop&q=80', score: 145900, prize: 'R$ 1.500,00', badge: '🥉 Pro' },
  { rank: 4, name: 'ShadowPixel', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80', score: 129000, prize: '50.000 Moedas' },
  { rank: 5, name: 'StarGazer', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&auto=format&fit=crop&q=80', score: 118400, prize: '25.000 Moedas' }
])

// Filtered Games
const filteredGames = computed(() => {
  return games.value.filter(game => {
    const matchesCategory = selectedCategory.value === 'todos' || game.category === selectedCategory.value
    const matchesSearch = game.title.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
                          game.description.toLowerCase().includes(searchQuery.value.toLowerCase())
    return matchesCategory && matchesSearch
  }).sort((a, b) => {
    if (sortBy.value === 'popular') return b.playersCount - a.playersCount
    if (sortBy.value === 'rating') return b.rating - a.rating
    return b.id - a.id
  })
})

// --- Game Engine Canvas Simulation ---
let animationFrameId: number | null = null
let playerPos = { x: 175, y: 320, width: 40, height: 40 }
let obstacles: { x: number, y: number, size: number, speed: number }[] = []
let coins: { x: number, y: number, radius: number }[] = []

const openGameModal = (game: Game) => {
  selectedGame.value = game
  showGameModal.value = true
  gameState.value = 'idle'
  gameScore.value = 0
  gameCoinsCollected.value = 0
}

const closeGameModal = () => {
  showGameModal.value = false
  if (animationFrameId) cancelAnimationFrame(animationFrameId)
}

const startCanvasGame = () => {
  gameState.value = 'playing'
  gameScore.value = 0
  gameCoinsCollected.value = 0
  playerPos.x = 175
  obstacles = []
  coins = []
  
  if (canvasRef.value) {
    canvasRef.value.focus()
  }
  
  gameLoop()
}

const handleKeyDown = (e: KeyboardEvent) => {
  if (gameState.value !== 'playing') return
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
    playerPos.x = Math.max(10, playerPos.x - 25)
  } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
    playerPos.x = Math.min(350, playerPos.x + 25)
  }
}

const gameLoop = () => {
  const canvas = canvasRef.value
  if (!canvas || gameState.value !== 'playing') return
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  // Clear & Draw Background
  ctx.fillStyle = '#0f172a'
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  // Draw Grid Lines (Futuristic Cyber Road)
  ctx.strokeStyle = 'rgba(0, 242, 254, 0.15)'
  ctx.lineWidth = 1
  for (let x = 0; x < canvas.width; x += 40) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, canvas.height)
    ctx.stroke()
  }

  // Spawn Obstacles
  if (Math.random() < 0.04) {
    obstacles.push({
      x: Math.random() * (canvas.width - 40),
      y: -30,
      size: 30 + Math.random() * 15,
      speed: 3 + Math.random() * 3
    })
  }

  // Spawn Coins
  if (Math.random() < 0.03) {
    coins.push({
      x: 20 + Math.random() * (canvas.width - 40),
      y: -20,
      radius: 10
    })
  }

  // Update & Draw Obstacles
  ctx.fillStyle = '#f72585'
  for (let i = obstacles.length - 1; i >= 0; i--) {
    const obs = obstacles[i]
    obs.y += obs.speed
    
    // Glow effect
    ctx.shadowColor = '#f72585'
    ctx.shadowBlur = 10
    ctx.fillRect(obs.x, obs.y, obs.size, obs.size)
    ctx.shadowBlur = 0

    // Collision Check
    if (
      playerPos.x < obs.x + obs.size &&
      playerPos.x + playerPos.width > obs.x &&
      playerPos.y < obs.y + obs.size &&
      playerPos.y + playerPos.height > obs.y
    ) {
      gameState.value = 'gameover'
      // Add rewards to player profile
      player.coins += gameCoinsCollected.value * 10
      player.xp += gameScore.value
      return
    }

    if (obs.y > canvas.height) {
      obstacles.splice(i, 1)
      gameScore.value += 10
    }
  }

  // Update & Draw Coins
  ctx.fillStyle = '#ffb703'
  for (let i = coins.length - 1; i >= 0; i--) {
    const coin = coins[i]
    coin.y += 3.5

    ctx.beginPath()
    ctx.arc(coin.x, coin.y, coin.radius, 0, Math.PI * 2)
    ctx.fill()

    // Coin Pickup Collision
    const dist = Math.hypot(playerPos.x + 20 - coin.x, playerPos.y + 20 - coin.y)
    if (dist < coin.radius + 20) {
      gameCoinsCollected.value++
      coins.splice(i, 1)
    } else if (coin.y > canvas.height) {
      coins.splice(i, 1)
    }
  }

  // Draw Player Spaceship / Avatar
  ctx.shadowColor = '#00f2fe'
  ctx.shadowBlur = 15
  ctx.fillStyle = '#00f2fe'
  ctx.beginPath()
  ctx.moveTo(playerPos.x + 20, playerPos.y)
  ctx.lineTo(playerPos.x, playerPos.y + 40)
  ctx.lineTo(playerPos.x + 40, playerPos.y + 40)
  ctx.closePath()
  ctx.fill()
  ctx.shadowBlur = 0

  animationFrameId = requestAnimationFrame(gameLoop)
}

onMounted(async () => {
  window.addEventListener('keydown', handleKeyDown)
  await checkSession()
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyDown)
  if (animationFrameId) cancelAnimationFrame(animationFrameId)
})
</script>

<template>
  <div class="gaming-portal">
    <!-- Navbar Header -->
    <header class="header-glass">
      <div class="header-container">
        <!-- Logo -->
        <div class="brand-logo" @click="activeTab = 'home'">
          <div class="logo-icon">
            <span class="icon-spark">⚡</span>
          </div>
          <div class="brand-text">
            <span class="brand-title">NEXUS<span class="highlight">GAMES</span></span>
            <span class="brand-sub">PORTAL VUE 3</span>
          </div>
        </div>

        <!-- Navigation Tabs -->
        <nav class="nav-links">
          <button 
            :class="['nav-item', { active: activeTab === 'home' }]"
            @click="activeTab = 'home'"
          >
            🕹️ Início
          </button>
          <button 
            :class="['nav-item', { active: activeTab === 'games' }]"
            @click="activeTab = 'games'"
          >
            🎮 Catálogo
          </button>
          <button
            :class="['nav-item', { active: activeTab === 'leaderboard' }]"
            @click="activeTab = 'leaderboard'"
          >
            🏆 Ranking
          </button>
          <button
            :class="['nav-item', { active: activeTab === 'players' }]"
            @click="activeTab = 'players'"
          >
            👤 Jogadores
          </button>
          <button
            :class="['nav-item', { active: activeTab === 'manageGames' }]"
            @click="activeTab = 'manageGames'"
          >
            🛠️ Gerenciar Jogos
          </button>
        </nav>

        <!-- Player Bar & Wallet -->
        <div class="header-right">
          <!-- Multi-language Select -->
          <div class="lang-selector">
            <select v-model="currentLanguage" class="lang-select">
              <option value="pt-BR">🇧🇷 PT</option>
              <option value="en">🇺🇸 EN</option>
              <option value="es">🇪🇸 ES</option>
            </select>
          </div>

          <!-- Se autenticado: Carteira e Avatar -->
          <template v-if="isAuthenticated">
            <!-- Balance Pill -->
            <div class="wallet-pill" @click="showWalletModal = true" title="Ver Carteira">
              <div class="balance-item">
                <span class="label">Saldo</span>
                <span class="value">R$ {{ player.balance.toFixed(2) }}</span>
              </div>
              <div class="coins-item">
                <span class="coin-icon">🪙</span>
                <span class="value">{{ player.coins.toLocaleString() }}</span>
              </div>
              <button class="btn-deposit-sm">+</button>
            </div>

            <!-- User Profile Avatar -->
            <div class="user-avatar-badge" @click="showProfileModal = true" title="Ver Perfil da Sessão">
              <img :src="player.avatar" :alt="player.username" class="avatar-img" />
              <span class="lvl-badge">LV {{ player.level }}</span>
            </div>
          </template>

          <!-- Se não autenticado: Botões de Login e Registro -->
          <template v-else>
            <div class="header-auth-group">
              <button class="btn-auth-login" @click="openLoginModal">
                🔐 Entrar
              </button>
              <button class="btn-auth-register" @click="activeTab = 'players'">
                Cadastrar
              </button>
            </div>
          </template>
        </div>
      </div>
    </header>

    <!-- Main Content Area -->
    <main class="main-body">
      <!-- HOME TAB -->
      <section v-if="activeTab === 'home' || activeTab === 'games'" class="content-section">
        <!-- Hero Banner (Game of the Week) -->
        <div class="hero-banner" v-if="activeTab === 'home'">
          <div class="hero-overlay"></div>
          <div class="hero-content">
            <div class="badge-tag">🔥 JOGO EM DESTAQUE</div>
            <h1 class="hero-title">CYBER NEON RUNNER 2077</h1>
            <p class="hero-desc">
              Domine as pistas cibernéticas em ritmo acelerado, desvie dos drones de segurança e concorra a bônus diários acumulativos no ranking global!
            </p>

            <div class="hero-meta">
              <div class="meta-item"><span class="icon">⭐</span> 4.9/5.0</div>
              <div class="meta-item"><span class="icon">🟢</span> 3.420 Jogadores Online</div>
              <div class="meta-item jackpot-text"><span class="icon">💎</span> Jackpot: R$ 850.000</div>
            </div>

            <div class="hero-actions">
              <button class="btn-primary-glow" @click="openGameModal(games[0])">
                ▶️ JOGAR AGORA
              </button>
              <button class="btn-secondary-glass" @click="activeTab = 'games'">
                🔍 Explorar Catálogo
              </button>
            </div>
          </div>
        </div>

        <!-- System Stats Bar -->
        <div class="stats-grid">
          <div class="stat-card">
            <span class="stat-icon">🎮</span>
            <div class="stat-info">
              <span class="stat-value">48+</span>
              <span class="stat-label">Jogos Disponíveis</span>
            </div>
          </div>
          <div class="stat-card">
            <span class="stat-icon">🔥</span>
            <div class="stat-info">
              <span class="stat-value">14.290</span>
              <span class="stat-label">Jogadores Conectados</span>
            </div>
          </div>
          <div class="stat-card">
            <span class="stat-icon">💰</span>
            <div class="stat-info">
              <span class="stat-value">R$ 2.45M</span>
              <span class="stat-label">Prêmios Pagos</span>
            </div>
          </div>
          <div class="stat-card">
            <span class="stat-icon">⚡</span>
            <div class="stat-info">
              <span class="stat-value">API Ready</span>
              <span class="stat-label">Status do Servidor</span>
            </div>
          </div>
        </div>

        <!-- Filter & Search Controls -->
        <div class="controls-bar">
          <div class="category-pills">
            <button 
              v-for="cat in [
                { id: 'todos', label: 'Todos os Jogos' },
                { id: 'acao', label: '⚡ Ação' },
                { id: 'arcade', label: '👾 Arcade' },
                { id: 'cassino', label: '🎰 Cassino / Slots' },
                { id: 'rpg', label: '⚔️ RPG' },
                { id: 'estrategia', label: '♟️ Estratégia' }
              ]"
              :key="cat.id"
              :class="['pill-btn', { active: selectedCategory === cat.id }]"
              @click="selectedCategory = cat.id"
            >
              {{ cat.label }}
            </button>
          </div>

          <div class="search-filter-box">
            <input 
              v-model="searchQuery"
              type="text"
              placeholder="Buscar jogo..."
              class="search-input"
            />
            <select v-model="sortBy" class="sort-select">
              <option value="popular">Mais Populares</option>
              <option value="rating">Melhor Avaliados</option>
              <option value="recent">Mais Recentes</option>
            </select>
          </div>
        </div>

        <!-- Games Grid -->
        <div class="games-grid">
          <div 
            v-for="game in filteredGames" 
            :key="game.id" 
            class="game-card"
            @click="openGameModal(game)"
          >
            <div class="card-thumb">
              <img :src="game.image" :alt="game.title" loading="lazy" />
              <div class="card-tags">
                <span v-if="game.isHot" class="tag tag-hot">🔥 HOT</span>
                <span v-if="game.isNew" class="tag tag-new">✨ NOVO</span>
                <span v-if="game.isJackpot" class="tag tag-jackpot">💰 {{ game.jackpotValue }}</span>
              </div>
              <div class="hover-overlay">
                <button class="btn-play-card">▶️ JOGAR</button>
              </div>
            </div>

            <div class="card-content">
              <div class="card-header">
                <h3 class="card-title">{{ game.title }}</h3>
                <span class="card-rating">★ {{ game.rating }}</span>
              </div>
              <p class="card-desc">{{ game.description }}</p>
              <div class="card-footer">
                <span class="online-players">👥 {{ game.playersCount }} online</span>
                <span class="category-badge">{{ game.category.toUpperCase() }}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- LEADERBOARD TAB -->
      <section v-if="activeTab === 'leaderboard'" class="content-section">
        <div class="section-title-box">
          <h2>🏆 Ranking dos Campeões da Semana</h2>
          <p>Dispute com milhares de jogadores e ganhe recompensas em dinheiro e moedas virtuais no final de cada temporada.</p>
        </div>

        <div class="leaderboard-container">
          <div 
            v-for="user in leaderboard" 
            :key="user.rank"
            :class="['leaderboard-card', `rank-${user.rank}`]"
          >
            <div class="rank-num">#{{ user.rank }}</div>
            <img :src="user.avatar" :alt="user.name" class="leaderboard-avatar" />
            <div class="leaderboard-info">
              <div class="leaderboard-name-row">
                <span class="player-name">{{ user.name }}</span>
                <span v-if="user.badge" class="rank-badge">{{ user.badge }}</span>
              </div>
              <span class="player-score">PONTUAÇÃO: {{ user.score.toLocaleString() }} pts</span>
            </div>
            <div class="leaderboard-prize">
              <span class="prize-label">Prêmio Estipulado</span>
              <span class="prize-value">{{ user.prize }}</span>
            </div>
          </div>
        </div>
      </section>

      <!-- PLAYERS TAB (Telas do módulo de Jogadores da API REST) -->
      <section v-if="activeTab === 'players'" class="content-section">
        <PlayersPanel />
      </section>

      <!-- MANAGE GAMES TAB (CRUD do módulo de Jogos da API REST) -->
      <section v-if="activeTab === 'manageGames'" class="content-section">
        <GamesPanel />
      </section>
    </main>

    <!-- FOOTER -->
    <footer class="footer-glass">
      <div class="footer-container">
        <div class="footer-col">
          <span class="brand-title">NEXUS<span class="highlight">GAMES</span></span>
          <p class="footer-text">Plataforma de jogos online Single File Vue 3 + TypeScript integrada com API REST CodeIgniter 4.</p>
        </div>
        <div class="footer-col text-right">
          <p class="copyright">© 2026 Nexus Games Portal. Todos os direitos reservados.</p>
          <p class="version-tag">Versão Front-end: <strong>v1.2.0 (SemVer)</strong> | Build: Vite Single File</p>
        </div>
      </div>
    </footer>

    <!-- GAME MODAL (INTERACTIVE CANVAS GAME) -->
    <div v-if="showGameModal" class="modal-backdrop" @click.self="closeGameModal">
      <div class="modal-card game-modal">
        <button class="btn-close-modal" @click="closeGameModal">✖</button>
        <div class="modal-header">
          <h2>🎮 {{ selectedGame?.title }}</h2>
          <span class="category-badge">{{ selectedGame?.category.toUpperCase() }}</span>
        </div>

        <div class="canvas-game-container">
          <div v-if="gameState === 'idle'" class="canvas-overlay">
            <h3>Controles do Jogo</h3>
            <p>Use as teclas <strong>A / D</strong> ou <strong>Seta Esquerda / Seta Direita</strong> para desviar das barreiras rosa e coletar moedas douradas!</p>
            <button class="btn-primary-glow" @click="startCanvasGame">INICIAR JOGO</button>
          </div>

          <div v-if="gameState === 'gameover'" class="canvas-overlay">
            <h3 class="text-danger">FIM DE JOGO!</h3>
            <p>Pontuação: <strong>{{ gameScore }} pts</strong></p>
            <p>Moedas Coletadas: <strong>+{{ gameCoinsCollected }} 🪙</strong></p>
            <button class="btn-primary-glow" @click="startCanvasGame">JOGAR NOVAMENTE</button>
          </div>

          <canvas 
            ref="canvasRef" 
            width="400" 
            height="400" 
            tabindex="0"
            class="game-canvas"
          ></canvas>
        </div>

        <div class="modal-footer-info">
          <span>Pontuação Atual: <strong>{{ gameScore }}</strong></span>
          <span>Moedas: <strong>{{ gameCoinsCollected }} 🪙</strong></span>
        </div>
      </div>
    </div>

    <!-- WALLET MODAL -->
    <div v-if="showWalletModal" class="modal-backdrop" @click.self="showWalletModal = false">
      <div class="modal-card wallet-modal">
        <button class="btn-close-modal" @click="showWalletModal = false">✖</button>
        <h2>💳 Minha Carteira Virtual</h2>
        <div class="wallet-balances">
          <div class="balance-box">
            <span class="box-label">Saldo Principal</span>
            <span class="box-value">R$ {{ player.balance.toFixed(2) }}</span>
          </div>
          <div class="balance-box alt">
            <span class="box-label">Moedas de Jogo (Coins)</span>
            <span class="box-value">🪙 {{ player.coins.toLocaleString() }}</span>
          </div>
        </div>

        <div class="wallet-actions-grid">
          <button class="btn-action deposit" @click="player.balance += 100; showWalletModal = false">
            ➕ Simular Depósito (+R$ 100)
          </button>
          <button class="btn-action withdraw" @click="if (player.balance >= 50) player.balance -= 50; showWalletModal = false">
            ➖ Simular Saque (-R$ 50)
          </button>
        </div>
      </div>
    </div>

    <!-- PROFILE & API CONFIG MODAL -->
    <div v-if="showProfileModal" class="modal-backdrop" @click.self="showProfileModal = false">
      <div class="modal-card profile-modal">
        <button class="btn-close-modal" @click="showProfileModal = false">✖</button>
        <div class="profile-header">
          <img :src="player.avatar" class="large-avatar" />
          <div>
            <h3>{{ player.username }}</h3>
            <p>{{ player.email }}</p>
            <div class="badges-row">
              <span class="lvl-badge">Nível {{ player.level }} (XP {{ player.xp }} / {{ player.nextLevelXp }})</span>
              <span v-if="isAdmin" class="admin-shield-badge">🛡️ Administrador (Shield)</span>
            </div>
          </div>
        </div>

        <div class="api-config-box">
          <h4>⚙️ Configurações da API Backend (REST)</h4>
          <label>Endpoint Base:</label>
          <input v-model="apiConfig.baseUrl" type="text" class="input-api-endpoint" />
          <p class="help-text">
            Autenticação integrada com <strong>CodeIgniter Shield</strong> via Sessão HTTP (cookies <code>ci_session</code>).
          </p>

          <div v-if="isAuthenticated" class="profile-actions-box">
            <button class="btn-logout-shield" @click="handleLogout">
              🚪 Encerrar Sessão (Logout)
            </button>
          </div>
          <div v-else class="profile-actions-box">
            <button class="btn-login-shield" @click="showProfileModal = false; openLoginModal()">
              🔐 Entrar com sua Conta
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- LOGIN MODAL -->
    <LoginModal
      v-if="isLoginModalOpen"
      @close="closeLoginModal"
      @switchToRegister="activeTab = 'players'; closeLoginModal()"
    />
  </div>
</template>

<style scoped>
/* Scoped Component Layout & Typography */
.gaming-portal {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

/* Header */
.header-glass {
  position: sticky;
  top: 0;
  z-index: 100;
  background: var(--bg-glass);
  backdrop-filter: blur(16px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.header-container {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0.8rem 1.5rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
}

.brand-logo {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  cursor: pointer;
}

.logo-icon {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: var(--grad-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.4rem;
  box-shadow: var(--glow-cyan);
}

.brand-text {
  display: flex;
  flex-direction: column;
}

.brand-title {
  font-family: var(--font-display);
  font-weight: 800;
  font-size: 1.4rem;
  letter-spacing: 1px;
}

.brand-title .highlight {
  color: var(--primary-cyan);
}

.brand-sub {
  font-size: 0.65rem;
  color: var(--color-text-muted);
  letter-spacing: 2px;
}

/* Nav */
.nav-links {
  display: flex;
  gap: 0.5rem;
}

.nav-item {
  background: transparent;
  border: none;
  color: var(--color-text-muted);
  padding: 0.6rem 1.2rem;
  font-family: var(--font-main);
  font-weight: 600;
  font-size: 0.95rem;
  border-radius: var(--radius-full);
  cursor: pointer;
  transition: var(--transition-fast);
}

.nav-item:hover, .nav-item.active {
  color: #fff;
  background: rgba(255, 255, 255, 0.1);
}

.nav-item.active {
  background: var(--grad-primary);
  box-shadow: var(--glow-cyan);
}

/* Header Right */
.header-right {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.lang-select {
  background: rgba(30, 41, 59, 0.8);
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.1);
  padding: 0.4rem 0.6rem;
  border-radius: var(--radius-sm);
  cursor: pointer;
}

.wallet-pill {
  display: flex;
  align-items: center;
  gap: 1rem;
  background: rgba(30, 41, 59, 0.7);
  border: 1px solid rgba(255, 255, 255, 0.12);
  padding: 0.4rem 0.8rem;
  border-radius: var(--radius-full);
  cursor: pointer;
  transition: var(--transition-fast);
}

.wallet-pill:hover {
  border-color: var(--primary-cyan);
  box-shadow: var(--glow-cyan);
}

.balance-item, .coins-item {
  display: flex;
  flex-direction: column;
}

.balance-item .label {
  font-size: 0.65rem;
  color: var(--color-text-muted);
}

.balance-item .value {
  font-weight: 700;
  color: var(--accent-green);
  font-size: 0.9rem;
}

.coins-item {
  flex-direction: row;
  align-items: center;
  gap: 0.3rem;
  font-weight: 700;
  color: var(--accent-gold);
}

.btn-deposit-sm {
  background: var(--accent-green);
  color: #fff;
  border: none;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  font-weight: 800;
  cursor: pointer;
}

.user-avatar-badge {
  position: relative;
  cursor: pointer;
}

.avatar-img {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 2px solid var(--primary-cyan);
  object-fit: cover;
}

.lvl-badge {
  position: absolute;
  bottom: -4px;
  right: -4px;
  background: var(--accent-purple);
  color: #fff;
  font-size: 0.6rem;
  font-weight: 800;
  padding: 1px 5px;
  border-radius: var(--radius-full);
}

/* Main */
.main-body {
  flex: 1;
  max-width: 1280px;
  margin: 0 auto;
  width: 100%;
  padding: 2rem 1.5rem;
}

/* Hero Banner */
.hero-banner {
  position: relative;
  border-radius: var(--radius-lg);
  overflow: hidden;
  min-height: 380px;
  background-image: url('https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1400&auto=format&fit=crop&q=80');
  background-size: cover;
  background-position: center;
  display: flex;
  align-items: center;
  padding: 3rem;
  margin-bottom: 2rem;
  box-shadow: var(--shadow-card);
}

.hero-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, #090d16 0%, rgba(9, 13, 22, 0.85) 50%, transparent 100%);
}

.hero-content {
  position: relative;
  z-index: 2;
  max-width: 600px;
}

.badge-tag {
  display: inline-block;
  background: var(--grad-accent);
  color: #fff;
  font-size: 0.75rem;
  font-weight: 800;
  padding: 0.3rem 0.8rem;
  border-radius: var(--radius-full);
  margin-bottom: 1rem;
}

.hero-title {
  font-family: var(--font-display);
  font-size: 2.8rem;
  font-weight: 800;
  line-height: 1.1;
  margin-bottom: 1rem;
  text-shadow: 0 0 20px rgba(0, 0, 0, 0.8);
}

.hero-desc {
  color: var(--color-text-muted);
  font-size: 1rem;
  line-height: 1.5;
  margin-bottom: 1.5rem;
}

.hero-meta {
  display: flex;
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.meta-item {
  font-size: 0.9rem;
  font-weight: 600;
}

.jackpot-text {
  color: var(--accent-gold);
}

.hero-actions {
  display: flex;
  gap: 1rem;
}

.btn-primary-glow {
  background: var(--grad-primary);
  color: #000;
  font-weight: 800;
  border: none;
  padding: 0.9rem 2rem;
  border-radius: var(--radius-full);
  font-size: 1rem;
  cursor: pointer;
  box-shadow: var(--glow-cyan);
  transition: var(--transition-fast);
}

.btn-primary-glow:hover {
  transform: translateY(-2px);
  box-shadow: 0 0 30px rgba(0, 242, 254, 0.6);
}

.btn-secondary-glass {
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.2);
  padding: 0.9rem 1.8rem;
  border-radius: var(--radius-full);
  font-weight: 600;
  cursor: pointer;
  backdrop-filter: blur(10px);
}

/* System Stats Row */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1.2rem;
  margin-bottom: 2.5rem;
}

.stat-card {
  background: var(--bg-card);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: var(--radius-md);
  padding: 1.2rem;
  display: flex;
  align-items: center;
  gap: 1rem;
}

.stat-icon {
  font-size: 2rem;
}

.stat-info {
  display: flex;
  flex-direction: column;
}

.stat-value {
  font-family: var(--font-display);
  font-size: 1.4rem;
  font-weight: 700;
  color: var(--primary-cyan);
}

.stat-label {
  font-size: 0.8rem;
  color: var(--color-text-muted);
}

/* Controls Bar */
.controls-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
  margin-bottom: 2rem;
}

.category-pills {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.pill-btn {
  background: rgba(30, 41, 59, 0.6);
  border: 1px solid rgba(255, 255, 255, 0.08);
  color: var(--color-text-muted);
  padding: 0.6rem 1.2rem;
  border-radius: var(--radius-full);
  font-weight: 600;
  font-size: 0.85rem;
  cursor: pointer;
  transition: var(--transition-fast);
}

.pill-btn.active, .pill-btn:hover {
  background: rgba(0, 242, 254, 0.15);
  border-color: var(--primary-cyan);
  color: var(--primary-cyan);
}

.search-filter-box {
  display: flex;
  gap: 0.8rem;
}

.search-input, .sort-select {
  background: rgba(30, 41, 59, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.12);
  color: #fff;
  padding: 0.6rem 1rem;
  border-radius: var(--radius-md);
  font-family: var(--font-main);
}

.search-input:focus, .sort-select:focus {
  outline: none;
  border-color: var(--primary-cyan);
}

/* Games Grid */
.games-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.5rem;
}

.game-card {
  background: var(--bg-card);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: var(--radius-md);
  overflow: hidden;
  cursor: pointer;
  transition: var(--transition-smooth);
}

.game-card:hover {
  transform: translateY(-6px);
  border-color: var(--primary-cyan);
  box-shadow: var(--shadow-card), var(--glow-cyan);
}

.card-thumb {
  position: relative;
  height: 170px;
  overflow: hidden;
}

.card-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: var(--transition-smooth);
}

.game-card:hover .card-thumb img {
  transform: scale(1.08);
}

.card-tags {
  position: absolute;
  top: 10px;
  left: 10px;
  display: flex;
  gap: 5px;
}

.tag {
  font-size: 0.65rem;
  font-weight: 800;
  padding: 3px 8px;
  border-radius: var(--radius-sm);
  color: #fff;
}

.tag-hot { background: #ef4444; }
.tag-new { background: #3b82f6; }
.tag-jackpot { background: var(--accent-gold); color: #000; }

.hover-overlay {
  position: absolute;
  inset: 0;
  background: rgba(15, 23, 42, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: var(--transition-fast);
}

.game-card:hover .hover-overlay {
  opacity: 1;
}

.btn-play-card {
  background: var(--grad-primary);
  color: #000;
  font-weight: 800;
  border: none;
  padding: 0.6rem 1.4rem;
  border-radius: var(--radius-full);
  cursor: pointer;
}

.card-content {
  padding: 1.2rem;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.card-title {
  font-size: 1.1rem;
  font-weight: 700;
}

.card-rating {
  font-size: 0.85rem;
  color: var(--accent-gold);
  font-weight: 700;
}

.card-desc {
  font-size: 0.8rem;
  color: var(--color-text-muted);
  line-height: 1.4;
  margin-bottom: 1rem;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.75rem;
  color: var(--color-text-dim);
}

.category-badge {
  background: rgba(255, 255, 255, 0.08);
  padding: 2px 6px;
  border-radius: 4px;
}

/* Leaderboard */
.section-title-box {
  margin-bottom: 2rem;
}

.section-title-box h2 {
  font-family: var(--font-display);
  font-size: 2rem;
  margin-bottom: 0.5rem;
}

.leaderboard-container {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.leaderboard-card {
  background: var(--bg-card);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: var(--radius-md);
  padding: 1.2rem 1.8rem;
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.rank-1 { border-color: var(--accent-gold); box-shadow: 0 0 15px rgba(255, 183, 3, 0.2); }
.rank-2 { border-color: #cbd5e1; }
.rank-3 { border-color: #b45309; }

.rank-num {
  font-family: var(--font-display);
  font-size: 1.8rem;
  font-weight: 800;
  width: 40px;
}

.leaderboard-avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  object-fit: cover;
}

.leaderboard-info {
  flex: 1;
}

.player-name {
  font-weight: 700;
  font-size: 1.1rem;
}

.rank-badge {
  font-size: 0.75rem;
  margin-left: 0.5rem;
}

.player-score {
  display: block;
  font-size: 0.8rem;
  color: var(--color-text-muted);
}

.leaderboard-prize {
  text-align: right;
}

.prize-label {
  display: block;
  font-size: 0.7rem;
  color: var(--color-text-dim);
}

.prize-value {
  font-weight: 800;
  color: var(--accent-green);
  font-size: 1.1rem;
}

/* Modals */
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.85);
  backdrop-filter: blur(10px);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
}

.modal-card {
  position: relative;
  background: #0f172a;
  border: 1px solid rgba(0, 242, 254, 0.3);
  border-radius: var(--radius-lg);
  padding: 2rem;
  width: 100%;
  max-width: 520px;
  box-shadow: 0 0 40px rgba(0, 242, 254, 0.2);
}

.btn-close-modal {
  position: absolute;
  top: 15px;
  right: 15px;
  background: transparent;
  border: none;
  color: #fff;
  font-size: 1.2rem;
  cursor: pointer;
}

/* Interactive Canvas Game */
.canvas-game-container {
  position: relative;
  width: 400px;
  height: 400px;
  margin: 1.5rem auto;
  border-radius: var(--radius-md);
  overflow: hidden;
  border: 2px solid var(--primary-cyan);
}

.game-canvas {
  width: 100%;
  height: 100%;
  outline: none;
}

.canvas-overlay {
  position: absolute;
  inset: 0;
  background: rgba(15, 23, 42, 0.9);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  text-align: center;
  gap: 1rem;
  z-index: 10;
}

.modal-footer-info {
  display: flex;
  justify-content: space-between;
  font-weight: 700;
}

/* Footer */
.footer-glass {
  background: var(--bg-glass);
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  padding: 2rem 0;
  margin-top: 4rem;
}

.footer-container {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.copyright {
  font-size: 0.85rem;
  color: var(--color-text-muted);
}

.version-tag {
  font-size: 0.75rem;
  color: var(--color-text-dim);
}

/* Profile & API Config Modal */
.profile-header {
  display: flex;
  align-items: center;
  gap: 1.2rem;
  margin-bottom: 1.5rem;
}

.profile-header p {
  color: var(--color-text-muted);
  font-size: 0.85rem;
}

.api-config-box {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  padding-top: 1.2rem;
}

.api-config-box h4 {
  margin-bottom: 0.4rem;
}

.api-config-box label {
  display: block;
  font-size: 0.8rem;
  color: var(--color-text-muted);
  margin-top: 0.6rem;
}

.input-api-endpoint {
  display: block;
  width: 100%;
  background: rgba(30, 41, 59, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.12);
  color: var(--color-text-main);
  padding: 0.6rem 0.8rem;
  border-radius: var(--radius-sm);
  font-family: var(--font-main);
  margin-top: 0.3rem;
}

.input-api-endpoint:focus {
  outline: none;
  border-color: var(--primary-cyan);
}

.help-text {
  font-size: 0.75rem;
  color: var(--color-text-dim);
  margin-top: 0.8rem;
}

.badges-row {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  flex-wrap: wrap;
  margin-top: 0.3rem;
}

.admin-shield-badge {
  background: rgba(255, 183, 3, 0.15);
  border: 1px solid rgba(255, 183, 3, 0.4);
  color: #ffb703;
  font-size: 0.75rem;
  font-weight: 700;
  padding: 0.2rem 0.6rem;
  border-radius: 20px;
}

.header-auth-group {
  display: flex;
  align-items: center;
  gap: 0.8rem;
}

.btn-auth-login {
  background: linear-gradient(135deg, #00f0ff, #7000ff);
  color: #fff;
  border: none;
  border-radius: 8px;
  padding: 0.55rem 1.1rem;
  font-size: 0.88rem;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0, 240, 255, 0.3);
  transition: transform 0.15s, box-shadow 0.2s;
}

.btn-auth-login:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 18px rgba(0, 240, 255, 0.45);
}

.btn-auth-register {
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.15);
  color: #fff;
  border-radius: 8px;
  padding: 0.55rem 1rem;
  font-size: 0.88rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s, border-color 0.2s;
}

.btn-auth-register:hover {
  background: rgba(255, 255, 255, 0.15);
  border-color: rgba(255, 255, 255, 0.3);
}

.profile-actions-box {
  margin-top: 1.2rem;
}

.btn-logout-shield {
  width: 100%;
  background: rgba(255, 69, 58, 0.15);
  border: 1px solid rgba(255, 69, 58, 0.4);
  color: #ff6b6b;
  border-radius: 8px;
  padding: 0.75rem 1rem;
  font-size: 0.92rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-logout-shield:hover {
  background: rgba(255, 69, 58, 0.25);
  border-color: rgba(255, 69, 58, 0.6);
  color: #ff453a;
  transform: translateY(-1px);
}

.btn-login-shield {
  width: 100%;
  background: linear-gradient(135deg, #00f0ff, #7000ff);
  color: #fff;
  border: none;
  border-radius: 8px;
  padding: 0.75rem 1rem;
  font-size: 0.92rem;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.15s, box-shadow 0.2s;
  box-shadow: 0 4px 15px rgba(0, 240, 255, 0.3);
}

.btn-login-shield:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 20px rgba(0, 240, 255, 0.45);
}
</style>
