import { reactive, watch } from 'vue'

const STORAGE_KEY_BASE_URL = 'jogos_api_base_url'
const STORAGE_KEY_TOKEN = 'jogos_api_token'

// Estado compartilhado (singleton) com a URL base da API e o token de acesso
// (Bearer) usado pelas rotas protegidas pelo filtro `tokens` do Shield.
// Persistido em localStorage para sobreviver a recarregamentos da página.
export const apiConfig = reactive({
  baseUrl: localStorage.getItem(STORAGE_KEY_BASE_URL) ?? 'http://localhost:8080/api',
  token: localStorage.getItem(STORAGE_KEY_TOKEN) ?? '',
})

watch(
  () => apiConfig.baseUrl,
  (value) => localStorage.setItem(STORAGE_KEY_BASE_URL, value),
)

watch(
  () => apiConfig.token,
  (value) => localStorage.setItem(STORAGE_KEY_TOKEN, value),
)
