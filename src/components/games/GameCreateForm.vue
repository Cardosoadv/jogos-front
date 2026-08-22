<script setup lang="ts">
import { reactive, ref } from 'vue'
import { createGame, uploadGameCover } from '../../services/gameService'
import type { Game } from '../../types/game'

const emit = defineEmits<{
  created: [game: Game]
}>()

const CATEGORY_SUGGESTIONS = ['acao', 'arcade', 'cassino', 'rpg', 'estrategia']

const form = reactive({
  title: '',
  category: '',
  description: '',
  active: true,
})

const coverFile = ref<File | null>(null)
const coverInput = ref<HTMLInputElement | null>(null)

const submitting = ref(false)
const successMessage = ref('')
const errorMessage = ref('')
const fieldErrors = ref<Record<string, string>>({})

function resetForm() {
  form.title = ''
  form.category = ''
  form.description = ''
  form.active = true
  coverFile.value = null
  if (coverInput.value) coverInput.value.value = ''
}

function handleCoverChange(event: Event) {
  coverFile.value = (event.target as HTMLInputElement).files?.[0] ?? null
}

async function handleSubmit() {
  submitting.value = true
  successMessage.value = ''
  errorMessage.value = ''
  fieldErrors.value = {}

  try {
    const result = await createGame({
      title: form.title,
      category: form.category || undefined,
      description: form.description || undefined,
      active: form.active,
    })

    if (result.status === 'error') {
      errorMessage.value = result.message
      fieldErrors.value = result.errors ?? {}
      return
    }

    const game = result.game

    if (coverFile.value) {
      const coverResult = await uploadGameCover(game.id, coverFile.value)
      if (coverResult.status === 'error') {
        errorMessage.value = `Jogo criado, mas falhou o envio da capa: ${coverResult.message}`
      }
    }

    successMessage.value = result.message ?? 'Jogo criado com sucesso.'
    resetForm()
    emit('created', game)
  } catch {
    errorMessage.value = 'Não foi possível conectar à API. Verifique o endpoint configurado.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <form class="game-form" @submit.prevent="handleSubmit">
    <p v-if="successMessage" class="form-alert success">✅ {{ successMessage }}</p>
    <p v-if="errorMessage" class="form-alert error">⚠️ {{ errorMessage }}</p>

    <div class="form-grid">
      <label class="field field-wide">
        <span>Título *</span>
        <input v-model="form.title" type="text" required maxlength="150" />
        <span v-if="fieldErrors.title" class="field-error">{{ fieldErrors.title }}</span>
      </label>

      <label class="field">
        <span>Categoria</span>
        <input v-model="form.category" type="text" list="category-suggestions" maxlength="50" />
        <datalist id="category-suggestions">
          <option v-for="cat in CATEGORY_SUGGESTIONS" :key="cat" :value="cat" />
        </datalist>
        <span v-if="fieldErrors.category" class="field-error">{{ fieldErrors.category }}</span>
      </label>

      <label class="field checkbox-field">
        <input v-model="form.active" type="checkbox" />
        <span>Publicado (visível no catálogo)</span>
      </label>

      <label class="field field-wide">
        <span>Descrição</span>
        <textarea v-model="form.description" rows="3" maxlength="2000"></textarea>
        <span v-if="fieldErrors.description" class="field-error">{{ fieldErrors.description }}</span>
      </label>

      <label class="field field-wide">
        <span>Imagem de capa</span>
        <input ref="coverInput" type="file" accept="image/png,image/jpeg,image/webp" @change="handleCoverChange" />
      </label>
    </div>

    <button class="btn-primary-glow" type="submit" :disabled="submitting">
      {{ submitting ? 'Criando...' : '🎮 Criar Jogo' }}
    </button>
  </form>
</template>

<style scoped>
.game-form {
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

.checkbox-field {
  flex-direction: row;
  align-items: center;
  gap: 0.6rem;
}

.checkbox-field input {
  width: auto;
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
