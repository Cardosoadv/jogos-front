import type { ApiError } from './api'

export type { ApiSuccess, ApiError, ApiResult } from './api'

// Formato do jogo retornado pelos endpoints GET /api/games e /api/games/(:id),
// espelhando GameService::toArray() na API (app/Services/GameService.php).
export interface Game {
  id: number
  title: string
  description: string | null
  category: string | null
  cover_image: string | null
  active: boolean
  created_at: string | null
  updated_at: string | null
}

// POST /api/games retorna o jogo criado na chave `game` no nível raiz do JSON
// (GameService::create() usa BaseService::success(), que faz array_merge no
// nível raiz — o resultado NÃO é aninhado em `data`).
export interface GameCreateSuccess {
  status: 'success'
  message?: string
  game: Game
}

export type GameCreateResult = GameCreateSuccess | ApiError
