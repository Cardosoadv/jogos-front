<script setup lang="ts">
import { reactive, ref, watch } from 'vue'
import { deleteGame, getGame, updateGame, uploadGameCover } from '../../services/gameService'
import type { Game } from '../../types/game'
import { useAuth } from '../../composables/useAuth'
import { resolveMediaUrl } from '../../utils/media'

const { isAdmin } = useAuth()

const props = defineProps<{
  gameId: number
}>()

const emit = defineEmits<{
  close: []
  updated: []
  deleted: []
}>()

const game = ref<Game | null>(null)
const loading = ref(false)
const loadError = ref('')

const editing = ref(false)
const saving = ref(false)
const saveError = ref('')
const saveSuccess = ref('')
const editForm = reactive({
  title: '',
  category: '',
  description: '',
  active: true,
})

const coverInput = ref<HTMLInputElement | null>(null)
const uploadingCover = ref(false)
const coverError = ref('')

const deleting = ref(false)
const deleteError = ref('')

async function loadGame() {
  loading.value = true
  loadError.value = ''

  try {
    const result = await getGame(props.gameId)

    if (result.status === 'error') {
      loadError.value = result.message
      return
    }

    game.value = (result.data as Game | undefined) ?? null

    if (game.value) {
      editForm.title = game.value.title
      editForm.category = game.value.category ?? ''
      editForm.description = game.value.description ?? ''
      editForm.active = game.value.active
    }
  } catch {
    loadError.value = 'Não foi possível conectar à API. Verifique o endpoint configurado.'
  } finally {
    loading.value = false
  }
}

watch(() => props.gameId, loadGame, { immediate: true })

function startEditing() {
  editing.value = true
  saveError.value = ''
  saveSuccess.value = ''
}

async function saveChanges() {
  saving.value = true
  saveError.value = ''
  saveSuccess.value = ''

  try {
    const result = await updateGame(props.gameId, {
      title: editForm.title,
      category: editForm.category || undefined,
      description: editForm.description || undefined,
      active: editForm.active,
    })

    if (result.status === 'error') {
      saveError.value = result.message
      return
    }

    saveSuccess.value = result.message ?? 'Jogo atualizado com sucesso.'
    editing.value = false
    await loadGame()
    emit('updated')
  } catch {
    saveError.value = 'Não foi possível conectar à API. Verifique o endpoint configurado.'
  } finally {
    saving.value = false
  }
}

function triggerCoverPicker() {
  coverInput.value?.click()
}

async function handleCoverChange(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return

  uploadingCover.value = true
  coverError.value = ''

  try {
    const result = await uploadGameCover(props.gameId, file)

    if (result.status === 'error') {
      coverError.value = result.message
      return
    }

    await loadGame()
    emit('updated')
  } catch {
    coverError.value = 'Não foi possível conectar à API. Verifique o endpoint configurado.'
  } finally {
    uploadingCover.value = false
    if (coverInput.value) coverInput.value.value = ''
  }
}

async function confirmDelete() {
  if (!window.confirm('Tem certeza que deseja excluir este jogo? Esta ação não pode ser desfeita.')) {
    return
  }

  deleting.value = true
  deleteError.value = ''

  try {
    const result = await deleteGame(props.gameId)

    if (result.status === 'error') {
      deleteError.value = result.message
      return
    }

    emit('deleted')
    emit('close')
  } catch {
    deleteError.value = 'Não foi possível conectar à API. Verifique o endpoint configurado.'
  } finally {
    deleting.value = false
  }
}
</script>

<template>
  <div class="modal-backdrop" @click.self="emit('close')">
    <div class="modal-card game-detail-modal">
      <button class="btn-close-modal" @click="emit('close')">✖</button>

      <div v-if="loading" class="state-text">Carregando jogo...</div>
      <div v-else-if="loadError" class="form-alert error">⚠️ {{ loadError }}</div>

      <template v-else-if="game">
        <div class="game-header">
          <div class="cover-wrapper">
            <img
              :src="resolveMediaUrl(game.cover_image) ?? 'https://via.placeholder.com/160x100?text=Sem+Capa'"
              :alt="game.title"
              class="cover-image"
            />
            <button
              v-if="isAdmin"
              class="btn-cover-edit"
              :disabled="uploadingCover"
              @click="triggerCoverPicker"
            >
              {{ uploadingCover ? '⏳' : '📷' }}
            </button>
            <input
              ref="coverInput"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              class="hidden-file-input"
              @change="handleCoverChange"
            />
          </div>
          <div>
            <h3>{{ game.title }}</h3>
            <span v-if="game.category" class="category-badge">{{ game.category.toUpperCase() }}</span>
            <span class="status-badge" :class="{ inactive: !game.active }">
              {{ game.active ? '🟢 Publicado' : '⚪ Rascunho' }}
            </span>
          </div>
        </div>

        <p v-if="coverError" class="form-alert error">⚠️ {{ coverError }}</p>

        <div v-if="!editing" class="game-description">
          <p>{{ game.description || 'Sem descrição.' }}</p>
        </div>

        <form v-else class="edit-form" @submit.prevent="saveChanges">
          <label class="field">
            <span>Título</span>
            <input v-model="editForm.title" type="text" required maxlength="150" />
          </label>
          <label class="field">
            <span>Categoria</span>
            <input v-model="editForm.category" type="text" maxlength="50" />
          </label>
          <label class="field checkbox-field">
            <input v-model="editForm.active" type="checkbox" />
            <span>Publicado (visível no catálogo)</span>
          </label>
          <label class="field field-wide">
            <span>Descrição</span>
            <textarea v-model="editForm.description" rows="3" maxlength="2000"></textarea>
          </label>

          <p v-if="saveError" class="form-alert error">⚠️ {{ saveError }}</p>

          <div class="edit-actions">
            <button class="btn-secondary-glass" type="button" :disabled="saving" @click="editing = false">
              Cancelar
            </button>
            <button class="btn-primary-glow" type="submit" :disabled="saving">
              {{ saving ? 'Salvando...' : 'Salvar alterações' }}
            </button>
          </div>
        </form>

        <p v-if="saveSuccess" class="form-alert success">✅ {{ saveSuccess }}</p>
        <p v-if="deleteError" class="form-alert error">⚠️ {{ deleteError }}</p>

        <div v-if="!editing && isAdmin" class="game-actions">
          <button class="btn-secondary-glass" @click="startEditing">✏️ Editar</button>
          <button class="btn-action-danger" :disabled="deleting" @click="confirmDelete">
            {{ deleting ? 'Excluindo...' : '🗑️ Excluir' }}
          </button>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.game-detail-modal {
  max-width: 560px;
  text-align: left;
}

.state-text {
  color: var(--color-text-muted);
  padding: 1rem 0;
}

.game-header {
  display: flex;
  align-items: center;
  gap: 1.2rem;
  margin-bottom: 1.5rem;
}

.cover-wrapper {
  position: relative;
  flex-shrink: 0;
}

.cover-image {
  width: 120px;
  height: 80px;
  border-radius: var(--radius-sm);
  object-fit: cover;
  border: 2px solid var(--primary-cyan);
}

.btn-cover-edit {
  position: absolute;
  bottom: -4px;
  right: -4px;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: none;
  background: var(--grad-primary);
  cursor: pointer;
  font-size: 0.85rem;
}

.hidden-file-input {
  display: none;
}

.category-badge {
  display: inline-block;
  background: rgba(255, 255, 255, 0.08);
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 0.7rem;
  margin-top: 0.3rem;
  margin-right: 0.5rem;
}

.status-badge {
  display: inline-block;
  margin-top: 0.3rem;
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--accent-green);
}

.status-badge.inactive {
  color: var(--color-text-dim);
}

.game-description {
  color: var(--color-text-muted);
  font-size: 0.9rem;
  line-height: 1.5;
  margin-bottom: 1.5rem;
}

.edit-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 1rem;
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

.edit-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.8rem;
}

.game-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.8rem;
}

.btn-action-danger {
  background: rgba(247, 37, 133, 0.15);
  border: 1px solid var(--accent-pink);
  color: var(--accent-pink);
  padding: 0.6rem 1.2rem;
  border-radius: var(--radius-full);
  font-weight: 700;
  cursor: pointer;
}

.btn-action-danger:disabled,
.btn-secondary-glass:disabled,
.btn-primary-glow:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.form-alert {
  padding: 0.7rem 1rem;
  border-radius: var(--radius-sm);
  font-size: 0.85rem;
  font-weight: 600;
  margin-bottom: 1rem;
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
</style>
