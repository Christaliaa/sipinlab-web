<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRegisterSW } from 'virtual:pwa-register/vue'

const installPrompt = ref(null)
const isInstalling = ref(false)
const installMessage = ref('')

const {
  needRefresh,
  offlineReady,
  updateServiceWorker,
} = useRegisterSW({
  immediate: true,
})

function handleBeforeInstallPrompt(event) {
  event.preventDefault()
  installPrompt.value = event
}

async function installApp() {
  if (!installPrompt.value) return

  isInstalling.value = true

  try {
    await installPrompt.value.prompt()
    const choice = await installPrompt.value.userChoice

    installMessage.value =
      choice.outcome === 'accepted'
        ? 'Aplikasi SIPINLAB berhasil ditambahkan.'
        : 'Pemasangan aplikasi dibatalkan.'

    installPrompt.value = null
  } catch (error) {
    console.error('Gagal memasang aplikasi:', error)
    installMessage.value = 'Pemasangan aplikasi gagal.'
  } finally {
    isInstalling.value = false
  }
}

function closeOfflineReady() {
  offlineReady.value = false
}

function closeRefreshPrompt() {
  needRefresh.value = false
}

async function refreshApp() {
  await updateServiceWorker(true)
}

onMounted(() => {
  window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
})

onUnmounted(() => {
  window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
})
</script>

<template>
  <div class="pwa-container">
    <Transition name="pwa">
      <div v-if="installPrompt" class="pwa-card">
        <div class="pwa-content">
          <strong>Pasang SIPINLAB</strong>
          <p>Tambahkan aplikasi ke perangkat agar lebih mudah diakses.</p>
        </div>

        <button
          class="pwa-button"
          :disabled="isInstalling"
          @click="installApp"
        >
          {{ isInstalling ? 'Memproses...' : 'Pasang' }}
        </button>
      </div>
    </Transition>

    <Transition name="pwa">
      <div v-if="needRefresh" class="pwa-card">
        <div class="pwa-content">
          <strong>Pembaruan tersedia</strong>
          <p>Versi terbaru SIPINLAB sudah tersedia. Perbarui aplikasi sekarang.</p>
        </div>

        <button class="pwa-button" @click="refreshApp">
          Perbarui
        </button>

        <button
          class="pwa-close"
          aria-label="Tutup pemberitahuan"
          @click="closeRefreshPrompt"
        >
          &times;
        </button>
      </div>
    </Transition>

    <Transition name="pwa">
      <div v-if="offlineReady" class="pwa-card">
        <div class="pwa-content">
          <strong>Aplikasi siap digunakan luring</strong>
          <p>SIPINLAB telah disiapkan agar dapat dibuka tanpa koneksi internet.</p>
        </div>

        <button class="pwa-close" @click="closeOfflineReady">
          &times;
        </button>
      </div>
    </Transition>

    <Transition name="pwa">
      <div v-if="installMessage" class="pwa-message" role="status">
        {{ installMessage }}
        <button class="pwa-close" @click="installMessage = ''">
          &times;
        </button>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.pwa-container {
  position: fixed;
  right: 20px;
  bottom: 20px;
  z-index: 9998;
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: min(92%, 380px);
}

.pwa-card,
.pwa-message {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  color: #1f2937;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  box-shadow: 0 8px 24px rgb(0 0 0 / 10%);
}

.pwa-content {
  flex: 1;
}

.pwa-content strong {
  display: block;
  font-size: 14px;
}

.pwa-content p {
  margin: 5px 0 0;
  color: #64748b;
  font-size: 12px;
  line-height: 1.5;
}

.pwa-button {
  padding: 9px 14px;
  color: #ffffff;
  font-size: 12px;
  font-weight: 600;
  background: #0e7c66;
  border: 0;
  border-radius: 8px;
  cursor: pointer;
  white-space: nowrap;
}

.pwa-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.pwa-close {
  padding: 2px 6px;
  color: #64748b;
  font-size: 20px;
  background: transparent;
  border: 0;
  cursor: pointer;
}

.pwa-message {
  font-size: 13px;
}

.pwa-enter-active,
.pwa-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.pwa-enter-from,
.pwa-leave-to {
  opacity: 0;
  transform: translateY(10px);
}

@media (max-width: 480px) {
  .pwa-container {
    right: 12px;
    bottom: 12px;
  }
}
</style>
