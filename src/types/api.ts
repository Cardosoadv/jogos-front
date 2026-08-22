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
