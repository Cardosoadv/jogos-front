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

// Envelope padrão de resposta JSON definido em .agents/DesignPatterns.md da API.
export interface ApiSuccess<T = undefined> {
  status: 'success'
  message?: string
  data?: T
  meta?: Record<string, unknown>
}

export interface ApiError {
  status: 'error'
  message: string
  errors?: Record<string, string>
  meta?: Record<string, unknown>
}

export type ApiResult<T = undefined> = ApiSuccess<T> | ApiError
