<script setup lang="ts">
import { reactive, ref, watch } from 'vue'
import { deletePlayer, getPlayer, updatePlayer, uploadPlayerAvatar } from '../../services/playerService'
import type { Player } from '../../types/player'
import { resolveMediaUrl } from '../../utils/media'

const props = defineProps<{
  playerId: number
}>()

const emit = defineEmits<{
  close: []
  updated: []
  deleted: []
}>()

const player = ref<Player | null>(null)
const loading = ref(false)
const loadError = ref('')

const editing = ref(false)
const saving = ref(false)
const saveError = ref('')
const saveSuccess = ref('')
const editForm = reactive({
  name: '',
  birth_date: '',
  phone: '',
  bio: '',
})

const avatarInput = ref<HTMLInputElement | null>(null)
const uploadingAvatar = ref(false)
const avatarError = ref('')

const deleting = ref(false)
const deleteError = ref('')

async function loadPlayer() {
  loading.value = true
  loadError.value = ''

  try {
    const result = await getPlayer(props.playerId)

    if (result.status === 'error') {
      loadError.value = result.message
      return
    }

    player.value = (result.data as Player | undefined) ?? null

    if (player.value) {
      editForm.name = player.value.name ?? ''
      editForm.birth_date = player.value.birth_date ?? ''
      editForm.phone = player.value.phone ?? ''
      editForm.bio = player.value.bio ?? ''
    }
  } catch {
    loadError.value = 'Não foi possível conectar à API. Verifique o endpoint configurado.'
  } finally {
    loading.value = false
  }
}

watch(() => props.playerId, loadPlayer, { immediate: true })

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
    const result = await updatePlayer(props.playerId, {
      name: editForm.name || undefined,
      birth_date: editForm.birth_date || undefined,
      phone: editForm.phone || undefined,
      bio: editForm.bio || undefined,
    })

    if (result.status === 'error') {
      saveError.value = result.message
      return
    }

    saveSuccess.value = result.message ?? 'Jogador atualizado com sucesso.'
    editing.value = false
    await loadPlayer()
    emit('updated')
  } catch {
    saveError.value = 'Não foi possível conectar à API. Verifique o endpoint configurado.'
  } finally {
    saving.value = false
  }
}

function triggerAvatarPicker() {
  avatarInput.value?.click()
}

async function handleAvatarChange(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return

  uploadingAvatar.value = true
  avatarError.value = ''

  try {
    const result = await uploadPlayerAvatar(props.playerId, file)

    if (result.status === 'error') {
      avatarError.value = result.message
      return
    }

    await loadPlayer()
    emit('updated')
  } catch {
    avatarError.value = 'Não foi possível conectar à API. Verifique o endpoint configurado.'
  } finally {
    uploadingAvatar.value = false
    if (avatarInput.value) avatarInput.value.value = ''
  }
}

async function confirmDelete() {
  if (!window.confirm('Tem certeza que deseja excluir este jogador? Esta ação não pode ser desfeita.')) {
    return
  }

  deleting.value = true
  deleteError.value = ''

  try {
    const result = await deletePlayer(props.playerId)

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
    <div class="modal-card player-modal">
      <button class="btn-close-modal" @click="emit('close')">✖</button>

      <div v-if="loading" class="state-text">Carregando jogador...</div>
      <div v-else-if="loadError" class="form-alert error">⚠️ {{ loadError }}</div>

      <template v-else-if="player">
        <div class="player-header">
          <div class="avatar-wrapper">
            <img
              :src="resolveMediaUrl(player.avatar) ?? 'https://via.placeholder.com/96?text=%3F'"
              :alt="player.username ?? player.email"
              class="large-avatar"
            />
            <button class="btn-avatar-edit" :disabled="uploadingAvatar" @click="triggerAvatarPicker">
              {{ uploadingAvatar ? '⏳' : '📷' }}
            </button>
            <input
              ref="avatarInput"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              class="hidden-file-input"
              @change="handleAvatarChange"
            />
          </div>
          <div>
            <h3>{{ player.name || player.username || 'Jogador sem nome' }}</h3>
            <p>{{ player.email }}</p>
            <span class="status-badge" :class="{ inactive: !player.active }">
              {{ player.active ? '🟢 Ativo' : '⚪ Inativo' }}
            </span>
          </div>
        </div>

        <p v-if="avatarError" class="form-alert error">⚠️ {{ avatarError }}</p>

        <dl v-if="!editing" class="player-info-grid">
          <div class="info-item">
            <dt>Username</dt>
            <dd>{{ player.username || '—' }}</dd>
          </div>
          <div class="info-item">
            <dt>Data de nascimento</dt>
            <dd>{{ player.birth_date || '—' }}</dd>
          </div>
          <div class="info-item">
            <dt>Telefone</dt>
            <dd>{{ player.phone || '—' }}</dd>
          </div>
          <div class="info-item">
            <dt>Última atividade</dt>
            <dd>{{ player.last_active || '—' }}</dd>
          </div>
          <div class="info-item info-wide">
            <dt>Bio</dt>
            <dd>{{ player.bio || '—' }}</dd>
          </div>
        </dl>

        <form v-else class="edit-form" @submit.prevent="saveChanges">
          <label class="field">
            <span>Nome</span>
            <input v-model="editForm.name" type="text" maxlength="150" />
          </label>
          <label class="field">
            <span>Data de nascimento</span>
            <input v-model="editForm.birth_date" type="date" />
          </label>
          <label class="field">
            <span>Telefone</span>
            <input v-model="editForm.phone" type="tel" maxlength="20" />
          </label>
          <label class="field field-wide">
            <span>Bio</span>
            <textarea v-model="editForm.bio" rows="3" maxlength="500"></textarea>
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

        <div v-if="!editing" class="player-actions">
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
.player-modal {
  max-width: 560px;
  text-align: left;
}

.state-text {
  color: var(--color-text-muted);
  padding: 1rem 0;
}

.player-header {
  display: flex;
  align-items: center;
  gap: 1.2rem;
  margin-bottom: 1.5rem;
}

.avatar-wrapper {
  position: relative;
}

.large-avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid var(--primary-cyan);
}

.btn-avatar-edit {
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

.status-badge {
  display: inline-block;
  margin-top: 0.4rem;
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--accent-green);
}

.status-badge.inactive {
  color: var(--color-text-dim);
}

.player-info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.info-item dt {
  font-size: 0.7rem;
  color: var(--color-text-dim);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.info-item dd {
  font-size: 0.9rem;
  margin-top: 0.2rem;
}

.info-wide {
  grid-column: 1 / -1;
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

.player-actions {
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
