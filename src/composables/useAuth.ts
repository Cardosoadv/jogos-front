import { ref, computed } from 'vue'
import {
  loginUser,
  logoutUser,
  getAuthenticatedUser,
  type LoginCredentials,
  type AuthResponse,
} from '../services/authService'
import type { Player } from '../types/player'

// Estado compartilhado (singleton) de autenticação por sessão do Shield
const user = ref<(Player & { groups?: string[]; permissions?: string[] }) | null>(null)
const isAdmin = ref(false)
const isLoading = ref(false)
const authError = ref('')
const isLoginModalOpen = ref(false)

const isAuthenticated = computed(() => user.value !== null)

export function useAuth() {
  async function checkSession(): Promise<boolean> {
    isLoading.value = true
    authError.value = ''

    try {
      const response = await getAuthenticatedUser()

      if (response.status === 'success' && response.data?.user) {
        user.value = response.data.user
        isAdmin.value = Boolean(response.data.isAdmin)
        return true
      } else {
        user.value = null
        isAdmin.value = false
        return false
      }
    } catch {
      user.value = null
      isAdmin.value = false
      return false
    } finally {
      isLoading.value = false
    }
  }

  async function login(credentials: LoginCredentials): Promise<AuthResponse> {
    isLoading.value = true
    authError.value = ''

    try {
      const response = await loginUser(credentials)

      if (response.status === 'success' && response.data?.user) {
        user.value = response.data.user
        isAdmin.value = Boolean(response.data.isAdmin)
        isLoginModalOpen.value = false
      } else {
        authError.value = response.message ?? 'Falha ao autenticar.'
      }

      return response
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Erro ao tentar realizar login.'
      authError.value = message
      return {
        status: 'error',
        message,
      }
    } finally {
      isLoading.value = false
    }
  }

  async function logout(): Promise<void> {
    isLoading.value = true
    try {
      await logoutUser()
    } finally {
      user.value = null
      isAdmin.value = false
      isLoading.value = false
    }
  }

  function openLoginModal() {
    authError.value = ''
    isLoginModalOpen.value = true
  }

  function closeLoginModal() {
    authError.value = ''
    isLoginModalOpen.value = false
  }

  return {
    user,
    isAdmin,
    isLoading,
    authError,
    isAuthenticated,
    isLoginModalOpen,
    checkSession,
    login,
    logout,
    openLoginModal,
    closeLoginModal,
  }
}
