import { apiConfig } from '../composables/useApiConfig'
import type { ApiResult, Game, GameCreateResult } from '../types/game'

// Cliente HTTP para o módulo de Jogos (App\Controllers\Api\Game),
// cobrindo todas as rotas registradas em app/Routes/Routes.php:
//   GET    /api/games            -> listGames (público)
//   GET    /api/games/(:num)     -> getGame (público)
//   POST   /api/games            -> createGame (somente administradores)
//   PUT    /api/games/(:num)     -> updateGame (somente administradores)
//   DELETE /api/games/(:num)     -> deleteGame (somente administradores)
//   POST   /api/games/(:num)/cover -> uploadGameCover (somente administradores)

function authHeaders(extra: Record<string, string> = {}): Record<string, string> {
  const headers: Record<string, string> = { ...extra }

  if (apiConfig.token) {
    headers.Authorization = `Bearer ${apiConfig.token}`
  }

  return headers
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

export interface GamePayload {
  title: string
  description?: string
  category?: string
  active?: boolean
}

export async function listGames(page = 1, perPage = 20): Promise<ApiResult<Game[]>> {
  const url = `${apiConfig.baseUrl}/games?page=${page}&per_page=${perPage}`
  const response = await fetch(url, { headers: authHeaders() })

  return parseResponse<ApiResult<Game[]>>(response)
}

export async function getGame(id: number): Promise<ApiResult<Game>> {
  const response = await fetch(`${apiConfig.baseUrl}/games/${id}`, {
    headers: authHeaders(),
  })

  return parseResponse<ApiResult<Game>>(response)
}

export async function createGame(payload: GamePayload): Promise<GameCreateResult> {
  const response = await fetch(`${apiConfig.baseUrl}/games`, {
    method: 'POST',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  })

  return parseResponse<GameCreateResult>(response)
}

export async function updateGame(id: number, payload: Partial<GamePayload>): Promise<ApiResult> {
  const response = await fetch(`${apiConfig.baseUrl}/games/${id}`, {
    method: 'PUT',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  })

  return parseResponse<ApiResult>(response)
}

export async function deleteGame(id: number): Promise<ApiResult> {
  const response = await fetch(`${apiConfig.baseUrl}/games/${id}`, {
    method: 'DELETE',
    headers: authHeaders(),
  })

  return parseResponse<ApiResult>(response)
}

export async function uploadGameCover(id: number, file: File): Promise<ApiResult> {
  const formData = new FormData()
  formData.append('cover', file)

  const response = await fetch(`${apiConfig.baseUrl}/games/${id}/cover`, {
    method: 'POST',
    headers: authHeaders(),
    body: formData,
  })

  return parseResponse<ApiResult>(response)
}
