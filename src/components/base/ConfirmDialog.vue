<script setup>
import { computed, onBeforeUnmount, watch } from 'vue'
import AppIcon from '@/components/base/AppIcon.vue'
import BaseButton from '@/components/base/BaseButton.vue'

const props = defineProps({
  show: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    default: 'Konfirmasi penghapusan',
  },
  message: {
    type: String,
    default: 'Apakah Anda yakin ingin menghapus data ini?',
  },
  itemName: {
    type: String,
    default: '',
  },
  loading: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['cancel', 'confirm'])

const pesanLengkap = computed(() => {
  return props.itemName
    ? `${props.message} "${props.itemName}"?`
    : props.message
})

function tutupDenganEscape(event) {
  if (event.key === 'Escape' && props.show && !props.loading) {
    emit('cancel')
  }
}

watch(
  () => props.show,
  (terbuka) => {
    if (terbuka) {
      document.addEventListener('keydown', tutupDenganEscape)
    } else {
      document.removeEventListener('keydown', tutupDenganEscape)
    }
  },
)

onBeforeUnmount(() => {
  document.removeEventListener('keydown', tutupDenganEscape)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="dialog">
      <div
        v-if="show"
        class="dialog-overlay"
        @click.self="!loading && emit('cancel')"
      >
        <section
          class="dialog-card"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="dialog-title"
          aria-describedby="dialog-description"
        >
          <div class="dialog-content">
            <h2 id="dialog-title">{{ title }}</h2>
            <p id="dialog-description">{{ pesanLengkap }}</p>
          </div>

          <div class="dialog-actions">
            <BaseButton
              variant="secondary"
              :disabled="loading"
              @click="emit('cancel')"
            >
              Batal
            </BaseButton>

            <BaseButton
              variant="danger"
              :loading="loading"
              @click="emit('confirm')"
            >
              <AppIcon name="trash" :size="16" />
              Hapus
            </BaseButton>
          </div>
        </section>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.dialog-overlay {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgb(15 23 42 / 55%);
  backdrop-filter: blur(3px);
}

.dialog-card {
  width: 100%;
  max-width: 420px;
  padding: 24px;
  background: var(--color-surface, #fff);
  border: 1px solid var(--color-border, #e5e7eb);
  border-radius: var(--radius-lg, 16px);
  box-shadow: 0 20px 50px rgb(0 0 0 / 18%);
}

.dialog-content h2 {
  margin: 0 0 8px;
  color: var(--color-text, #111827);
  font-size: 18px;
  font-weight: 700;
}

.dialog-content p {
  margin: 0;
  color: var(--color-text-muted, #64748b);
  font-size: 14px;
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 24px;
}

.dialog-enter-active,
.dialog-leave-active {
  transition: opacity 0.2s ease;
}

.dialog-enter-active .dialog-card,
.dialog-leave-active .dialog-card {
  transition: transform 0.2s ease;
}

.dialog-enter-from,
.dialog-leave-to {
  opacity: 0;
}

.dialog-enter-from .dialog-card,
.dialog-leave-to .dialog-card {
  transform: translateY(12px) scale(0.98);
}
</style>
