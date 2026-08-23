import { getApiBaseUrl } from '../composables/useApiConfig'
import type { ApiResult, Player } from '../types/player'

export interface LoginCredentials {
  login?: string
  email?: string
  username?: string
  password: string
  remember?: boolean
}

export interface AuthUserData {
  user: Player & {
    groups?: string[]
    permissions?: string[]
  }
  isAdmin: boolean
}

export interface AuthResponse {
  status: 'success' | 'error'
  message?: string
  data?: AuthUserData
  errors?: Record<string, string>
}

async function parseResponse<T>(response: Response): Promise<T> {
  try {
    return (await response.json()) as T
  } catch {
    return {
      status: 'error',
      message: `Resposta inválida do servidor (HTTP ${response.status}).`,
    } as T
  }
}

/**
 * Autentica o usuário no CodeIgniter Shield via Sessão HTTP (cookies).
 */
export async function loginUser(credentials: LoginCredentials): Promise<AuthResponse> {
  const response = await fetch(`${getApiBaseUrl()}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(credentials),
  })

  return parseResponse<AuthResponse>(response)
}

/**
 * Encerra a sessão ativa do usuário no CodeIgniter Shield.
 */
export async function logoutUser(): Promise<ApiResult> {
  const response = await fetch(`${getApiBaseUrl()}/auth/logout`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
  })

  return parseResponse<ApiResult>(response)
}

/**
 * Recupera os dados do usuário autenticado pela sessão HTTP atual.
 */
export async function getAuthenticatedUser(): Promise<AuthResponse> {
  const response = await fetch(`${getApiBaseUrl()}/auth/me`, {
    method: 'GET',
    credentials: 'include',
  })

  return parseResponse<AuthResponse>(response)
}
