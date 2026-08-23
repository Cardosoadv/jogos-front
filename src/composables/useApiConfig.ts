import { reactive, watch } from 'vue'

const STORAGE_KEY_BASE_URL = 'jogos_api_base_url'
const STORAGE_KEY_TOKEN = 'jogos_api_token'
const STORAGE_KEY_IS_ADMIN = 'jogos_api_is_admin'

// Estado compartilhado (singleton) com a URL base da API e o token de acesso
// (Bearer) usado pelas rotas protegidas pelo filtro `tokens` do Shield.
// Persistido em localStorage para sobreviver a recarregamentos da página.
export const apiConfig = reactive({
  baseUrl: localStorage.getItem(STORAGE_KEY_BASE_URL) ?? 'http://localhost:8080/api',
  token: localStorage.getItem(STORAGE_KEY_TOKEN) ?? '',
  // Apenas controla a exibição dos controles de gestão de jogos na UI
  // (criar/editar/excluir/capa). A autorização de fato é sempre validada
  // pela API através da permissão `games.manage` do token configurado acima.
  isAdmin: localStorage.getItem(STORAGE_KEY_IS_ADMIN) === '1',
})

watch(
  () => apiConfig.baseUrl,
  (value) => localStorage.setItem(STORAGE_KEY_BASE_URL, value),
)

watch(
  () => apiConfig.token,
  (value) => localStorage.setItem(STORAGE_KEY_TOKEN, value),
)

watch(
  () => apiConfig.isAdmin,
  (value) => localStorage.setItem(STORAGE_KEY_IS_ADMIN, value ? '1' : '0'),
)
