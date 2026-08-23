import type { ApiError } from './api'

export type { ApiSuccess, ApiError, ApiResult } from './api'

// Formato do jogador retornado pelos endpoints GET /api/players e /api/players/(:id),
// espelhando PlayerService::toArray() na API (app/Services/PlayerService.php).
export interface Player {
  id: number
  username: string | null
  email: string
  name: string | null
  avatar: string | null
  birth_date: string | null
  phone: string | null
  bio: string | null
  active: boolean
  last_active: string | null
  created_at: string | null
  updated_at: string | null
}

// POST /api/players retorna o jogador registrado na chave `player` no nível
// raiz do JSON (PlayerService::register() usa BaseService::success(), que faz
// array_merge no nível raiz — o resultado NÃO é aninhado em `data`).
export interface PlayerRegisterSuccess {
  status: 'success'
  message?: string
  player: Player
}

export type PlayerRegisterResult = PlayerRegisterSuccess | ApiError
