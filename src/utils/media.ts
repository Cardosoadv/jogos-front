import { getApiBaseUrl } from '../composables/useApiConfig'

// A API retorna avatares e capas como caminhos relativos ao seu próprio
// document root (ex.: "uploads/avatars/x.png"), não como URLs absolutas.
// Como o front pode estar servido em uma origem diferente da API (outra
// porta/domínio), o caminho precisa ser resolvido contra a origem da API
// (o baseUrl configurado sem o sufixo "/api"), e não contra a origem do front.
export function resolveMediaUrl(path: string | null | undefined): string | null {
  if (!path) return null
  if (/^https?:\/\//i.test(path)) return path

  const apiOrigin = getApiBaseUrl().replace(/\/api\/?$/, '').replace(/\/+$/, '')

  return `${apiOrigin}/${path.replace(/^\//, '')}`
}
