import { getApiBaseUrl } from '../composables/useApiConfig'
import type { ApiResult, Player, PlayerRegisterResult } from '../types/player'

// Cliente HTTP para o módulo de Jogadores (App\Controllers\Api\Player),
// cobrindo todas as rotas registradas em app/Routes/Routes.php:
//   POST   /api/players            -> registerPlayer (público)
//   GET    /api/players            -> listPlayers (sessão Shield)
//   GET    /api/players/(:num)     -> getPlayer (sessão Shield)
//   PUT    /api/players/(:num)     -> updatePlayer (sessão Shield)
//   DELETE /api/players/(:num)     -> deletePlayer (sessão Shield)
//   POST   /api/players/(:num)/avatar -> uploadPlayerAvatar (sessão Shield)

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

export interface RegisterPlayerPayload {
  email: string
  password: string
  password_confirm: string
  username?: string
  name?: string
  birth_date?: string
  phone?: string
  bio?: string
}

export interface UpdatePlayerPayload {
  name?: string
  birth_date?: string
  phone?: string
  bio?: string
}

export async function listPlayers(page = 1, perPage = 20): Promise<ApiResult<Player[]>> {
  const url = `${getApiBaseUrl()}/players?page=${page}&per_page=${perPage}`
  const response = await fetch(url, {
    credentials: 'include',
  })

  return parseResponse<ApiResult<Player[]>>(response)
}

export async function getPlayer(id: number): Promise<ApiResult<Player>> {
  const response = await fetch(`${getApiBaseUrl()}/players/${id}`, {
    credentials: 'include',
  })

  return parseResponse<ApiResult<Player>>(response)
}

export async function registerPlayer(
  payload: RegisterPlayerPayload,
): Promise<PlayerRegisterResult> {
  const response = await fetch(`${getApiBaseUrl()}/players`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  })

  return parseResponse<PlayerRegisterResult>(response)
}

export async function updatePlayer(
  id: number,
  payload: UpdatePlayerPayload,
): Promise<ApiResult> {
  const response = await fetch(`${getApiBaseUrl()}/players/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  })

  return parseResponse<ApiResult>(response)
}

export async function deletePlayer(id: number): Promise<ApiResult> {
  const response = await fetch(`${getApiBaseUrl()}/players/${id}`, {
    method: 'DELETE',
    credentials: 'include',
  })

  return parseResponse<ApiResult>(response)
}

export async function uploadPlayerAvatar(id: number, file: File): Promise<ApiResult> {
  const formData = new FormData()
  formData.append('avatar', file)

  const response = await fetch(`${getApiBaseUrl()}/players/${id}/avatar`, {
    method: 'POST',
    credentials: 'include',
    body: formData,
  })

  return parseResponse<ApiResult>(response)
}
