<script setup lang="ts">
import { ref } from 'vue'
import { useAuth } from '../../composables/useAuth'

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'switchToRegister'): void
  (e: 'loginSuccess'): void
}>()

const { login, isLoading, authError } = useAuth()

const form = ref({
  login: '',
  password: '',
  remember: true,
})

const localError = ref('')

async function handleSubmit() {
  localError.value = ''

  if (!form.value.login.trim()) {
    localError.value = 'Por favor, informe seu e-mail ou apelido.'
    return
  }

  if (!form.value.password) {
    localError.value = 'Por favor, informe sua senha.'
    return
  }

  const result = await login({
    login: form.value.login.trim(),
    password: form.value.password,
    remember: form.value.remember,
  })

  if (result.status === 'success') {
    emit('loginSuccess')
    emit('close')
  }
}
</script>

<template>
  <div class="modal-backdrop" @click.self="emit('close')">
    <div class="modal-card auth-modal">
      <button class="btn-close-modal" @click="emit('close')" aria-label="Fechar">✖</button>

      <div class="auth-header">
        <div class="auth-icon-badge">🔐</div>
        <h2>Entrar no Portal de Jogos</h2>
        <p>Autentique-se com sua conta para acessar recursos exclusivos e gestão de jogos.</p>
      </div>

      <div v-if="localError || authError" class="auth-alert error">
        ⚠️ {{ localError || authError }}
      </div>

      <form @submit.prevent="handleSubmit" class="auth-form">
        <div class="form-group">
          <label for="auth-login">E-mail ou Apelido (Username):</label>
          <input
            id="auth-login"
            v-model="form.login"
            type="text"
            placeholder="seu_email@dominio.com ou apelido"
            class="form-input"
            required
            autocomplete="username"
            :disabled="isLoading"
          />
        </div>

        <div class="form-group">
          <label for="auth-password">Senha:</label>
          <input
            id="auth-password"
            v-model="form.password"
            type="password"
            placeholder="Sua senha de acesso"
            class="form-input"
            required
            autocomplete="current-password"
            :disabled="isLoading"
          />
        </div>

        <div class="form-row remember-row">
          <label class="checkbox-label">
            <input v-model="form.remember" type="checkbox" :disabled="isLoading" />
            <span>Lembrar-me neste navegador</span>
          </label>
        </div>

        <button type="submit" class="btn-submit-auth" :disabled="isLoading">
          <span v-if="isLoading">🔄 Autenticando...</span>
          <span v-else>🚀 Entrar</span>
        </button>

        <div class="auth-footer">
          <span>Não possui uma conta?</span>
          <button type="button" class="btn-link" @click="emit('switchToRegister')">
            Cadastre-se agora
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.auth-modal {
  max-width: 440px;
  width: 90%;
  background: #131722;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  padding: 2rem;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.6), 0 0 20px rgba(0, 240, 255, 0.15);
  position: relative;
  animation: modalPop 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes modalPop {
  from {
    opacity: 0;
    transform: scale(0.95) translateY(10px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

.btn-close-modal {
  position: absolute;
  top: 1.2rem;
  right: 1.2rem;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: #fff;
  border-radius: 50%;
  width: 32px;
  height: 32px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.btn-close-modal:hover {
  background: rgba(255, 59, 48, 0.2);
  border-color: rgba(255, 59, 48, 0.4);
  color: #ff453a;
}

.auth-header {
  text-align: center;
  margin-bottom: 1.5rem;
}

.auth-icon-badge {
  font-size: 2.2rem;
  margin-bottom: 0.5rem;
}

.auth-header h2 {
  font-size: 1.4rem;
  font-weight: 700;
  color: #fff;
  margin-bottom: 0.4rem;
}

.auth-header p {
  font-size: 0.85rem;
  color: rgba(255, 255, 255, 0.6);
  line-height: 1.4;
}

.auth-alert {
  padding: 0.8rem 1rem;
  border-radius: 8px;
  font-size: 0.85rem;
  margin-bottom: 1.2rem;
}

.auth-alert.error {
  background: rgba(255, 69, 58, 0.15);
  border: 1px solid rgba(255, 69, 58, 0.4);
  color: #ff6b6b;
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  text-align: left;
}

.form-group label {
  font-size: 0.82rem;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.8);
}

.form-input {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 8px;
  padding: 0.75rem 1rem;
  color: #fff;
  font-size: 0.95rem;
  transition: border-color 0.2s, box-shadow 0.2s;
  outline: none;
}

.form-input:focus {
  border-color: #00f0ff;
  box-shadow: 0 0 10px rgba(0, 240, 255, 0.25);
}

.remember-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.82rem;
  color: rgba(255, 255, 255, 0.7);
  cursor: pointer;
}

.btn-submit-auth {
  background: linear-gradient(135deg, #00f0ff, #7000ff);
  color: #fff;
  border: none;
  border-radius: 8px;
  padding: 0.85rem;
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.15s, box-shadow 0.2s, opacity 0.2s;
  box-shadow: 0 4px 15px rgba(0, 240, 255, 0.3);
}

.btn-submit-auth:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 240, 255, 0.45);
}

.btn-submit-auth:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.auth-footer {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  font-size: 0.85rem;
  color: rgba(255, 255, 255, 0.6);
  margin-top: 0.5rem;
}

.btn-link {
  background: none;
  border: none;
  color: #00f0ff;
  font-weight: 600;
  font-size: 0.85rem;
  cursor: pointer;
  text-decoration: underline;
  padding: 0;
}

.btn-link:hover {
  color: #7000ff;
}
</style>
