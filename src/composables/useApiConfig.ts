import { reactive, watch } from 'vue'

const STORAGE_KEY_BASE_URL = 'jogos_api_base_url'

export function normalizeBaseUrl(url?: string | null): string {
  if (!url) return 'http://localhost:8080/api'
  const trimmed = url.trim()
  return trimmed ? trimmed.replace(/\/+$/, '') : 'http://localhost:8080/api'
}

export function getApiBaseUrl(): string {
  return normalizeBaseUrl(apiConfig.baseUrl)
}

// Estado compartilhado (singleton) com a URL base da API
// Persistido em localStorage para sobreviver a recarregamentos da página.
export const apiConfig = reactive({
  baseUrl: normalizeBaseUrl(localStorage.getItem(STORAGE_KEY_BASE_URL)),
})

watch(
  () => apiConfig.baseUrl,
  (value) => localStorage.setItem(STORAGE_KEY_BASE_URL, normalizeBaseUrl(value)),
)
