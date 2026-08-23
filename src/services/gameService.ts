import { getApiBaseUrl } from '../composables/useApiConfig'
import type { ApiResult, Game, GameCreateResult } from '../types/game'

// Cliente HTTP para o módulo de Jogos (App\Controllers\Api\Game),
// cobrindo todas as rotas registradas em app/Routes/Routes.php:
//   GET    /api/games            -> listGames (público)
//   GET    /api/games/(:num)     -> getGame (público)
//   POST   /api/games            -> createGame (sessão Shield + permissão games.manage)
//   PUT    /api/games/(:num)     -> updateGame (sessão Shield + permissão games.manage)
//   DELETE /api/games/(:num)     -> deleteGame (sessão Shield + permissão games.manage)
//   POST   /api/games/(:num)/cover -> uploadGameCover (sessão Shield + permissão games.manage)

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
  const url = `${getApiBaseUrl()}/games?page=${page}&per_page=${perPage}`
  const response = await fetch(url, {
    credentials: 'include',
  })

  return parseResponse<ApiResult<Game[]>>(response)
}

export async function getGame(id: number): Promise<ApiResult<Game>> {
  const response = await fetch(`${getApiBaseUrl()}/games/${id}`, {
    credentials: 'include',
  })

  return parseResponse<ApiResult<Game>>(response)
}

export async function createGame(payload: GamePayload): Promise<GameCreateResult> {
  const response = await fetch(`${getApiBaseUrl()}/games`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  })

  return parseResponse<GameCreateResult>(response)
}

export async function updateGame(id: number, payload: Partial<GamePayload>): Promise<ApiResult> {
  const response = await fetch(`${getApiBaseUrl()}/games/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  })

  return parseResponse<ApiResult>(response)
}

export async function deleteGame(id: number): Promise<ApiResult> {
  const response = await fetch(`${getApiBaseUrl()}/games/${id}`, {
    method: 'DELETE',
    credentials: 'include',
  })

  return parseResponse<ApiResult>(response)
}

export async function uploadGameCover(id: number, file: File): Promise<ApiResult> {
  const formData = new FormData()
  formData.append('cover', file)

  const response = await fetch(`${getApiBaseUrl()}/games/${id}/cover`, {
    method: 'POST',
    credentials: 'include',
    body: formData,
  })

  return parseResponse<ApiResult>(response)
}
