<script setup lang="ts">
import { reactive, ref } from 'vue'
import { registerPlayer } from '../../services/playerService'
import type { Player } from '../../types/player'

const emit = defineEmits<{
  registered: [player: Player]
}>()

const form = reactive({
  email: '',
  password: '',
  password_confirm: '',
  username: '',
  name: '',
  birth_date: '',
  phone: '',
  bio: '',
})

const submitting = ref(false)
const successMessage = ref('')
const errorMessage = ref('')
const fieldErrors = ref<Record<string, string>>({})

function resetForm() {
  form.email = ''
  form.password = ''
  form.password_confirm = ''
  form.username = ''
  form.name = ''
  form.birth_date = ''
  form.phone = ''
  form.bio = ''
}

async function handleSubmit() {
  submitting.value = true
  successMessage.value = ''
  errorMessage.value = ''
  fieldErrors.value = {}

  try {
    const result = await registerPlayer({
      email: form.email,
      password: form.password,
      password_confirm: form.password_confirm,
      username: form.username || undefined,
      name: form.name || undefined,
      birth_date: form.birth_date || undefined,
      phone: form.phone || undefined,
      bio: form.bio || undefined,
    })

    if (result.status === 'error') {
      errorMessage.value = result.message
      fieldErrors.value = result.errors ?? {}
      return
    }

    successMessage.value = result.message ?? 'Jogador registrado com sucesso.'
    const player = (result.data as { player: Player } | undefined)?.player
    resetForm()

    if (player) {
      emit('registered', player)
    }
  } catch {
    errorMessage.value = 'Não foi possível conectar à API. Verifique o endpoint configurado.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <form class="register-form" @submit.prevent="handleSubmit">
    <p v-if="successMessage" class="form-alert success">✅ {{ successMessage }}</p>
    <p v-if="errorMessage" class="form-alert error">⚠️ {{ errorMessage }}</p>

    <div class="form-grid">
      <label class="field">
        <span>E-mail *</span>
        <input v-model="form.email" type="email" required autocomplete="email" />
        <span v-if="fieldErrors.email" class="field-error">{{ fieldErrors.email }}</span>
      </label>

      <label class="field">
        <span>Apelido (username)</span>
        <input v-model="form.username" type="text" autocomplete="off" maxlength="30" />
        <span v-if="fieldErrors.username" class="field-error">{{ fieldErrors.username }}</span>
      </label>

      <label class="field">
        <span>Senha *</span>
        <input v-model="form.password" type="password" required autocomplete="new-password" />
        <span v-if="fieldErrors.password" class="field-error">{{ fieldErrors.password }}</span>
      </label>

      <label class="field">
        <span>Confirmar senha *</span>
        <input v-model="form.password_confirm" type="password" required autocomplete="new-password" />
      </label>

      <label class="field">
        <span>Nome</span>
        <input v-model="form.name" type="text" maxlength="150" />
        <span v-if="fieldErrors.name" class="field-error">{{ fieldErrors.name }}</span>
      </label>

      <label class="field">
        <span>Data de nascimento</span>
        <input v-model="form.birth_date" type="date" />
        <span v-if="fieldErrors.birth_date" class="field-error">{{ fieldErrors.birth_date }}</span>
      </label>

      <label class="field">
        <span>Telefone</span>
        <input v-model="form.phone" type="tel" maxlength="20" />
        <span v-if="fieldErrors.phone" class="field-error">{{ fieldErrors.phone }}</span>
      </label>

      <label class="field field-wide">
        <span>Bio</span>
        <textarea v-model="form.bio" rows="3" maxlength="500"></textarea>
        <span v-if="fieldErrors.bio" class="field-error">{{ fieldErrors.bio }}</span>
      </label>
    </div>

    <button class="btn-primary-glow" type="submit" :disabled="submitting">
      {{ submitting ? 'Registrando...' : '🚀 Registrar Jogador' }}
    </button>
  </form>
</template>

<style scoped>
.register-form {
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
  max-width: 720px;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  font-size: 0.85rem;
  color: var(--color-text-muted);
}

.field-wide {
  grid-column: 1 / -1;
}

.field input,
.field textarea {
  background: rgba(30, 41, 59, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.12);
  color: var(--color-text-main);
  padding: 0.6rem 0.8rem;
  border-radius: var(--radius-sm);
  font-family: var(--font-main);
  resize: vertical;
}

.field input:focus,
.field textarea:focus {
  outline: none;
  border-color: var(--primary-cyan);
}

.field-error {
  color: var(--accent-pink);
  font-size: 0.75rem;
}

.form-alert {
  padding: 0.7rem 1rem;
  border-radius: var(--radius-sm);
  font-size: 0.85rem;
  font-weight: 600;
}

.form-alert.success {
  background: rgba(16, 185, 129, 0.15);
  color: var(--accent-green);
  border: 1px solid rgba(16, 185, 129, 0.3);
}

.form-alert.error {
  background: rgba(247, 37, 133, 0.12);
  color: var(--accent-pink);
  border: 1px solid rgba(247, 37, 133, 0.3);
}

.btn-primary-glow:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
