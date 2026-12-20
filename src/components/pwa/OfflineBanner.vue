<script setup>
import { useOnlineStatus } from '@/composables/useOnlineStatus'

const { isOnline } = useOnlineStatus()
</script>

<template>
  <Transition name="offline">
    <div v-if="!isOnline" class="offline-banner" role="alert">
      <span class="offline-indicator"></span>
      <div>
        <strong>Anda sedang luring</strong>
        <p>Koneksi internet terputus. Beberapa fitur mungkin tidak tersedia.</p>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.offline-banner {
  position: fixed;
  top: 16px;
  left: 50%;
  z-index: 9999;
  display: flex;
  align-items: center;
  gap: 12px;
  width: min(92%, 520px);
  padding: 14px 18px;
  color: #7c2d12;
  background: #fff7ed;
  border: 1px solid #fed7aa;
  border-radius: 12px;
  box-shadow: 0 8px 24px rgb(0 0 0 / 10%);
  transform: translateX(-50%);
}

.offline-indicator {
  flex: 0 0 10px;
  width: 10px;
  height: 10px;
  background: #ea580c;
  border-radius: 50%;
}

.offline-banner strong {
  display: block;
  font-size: 14px;
}

.offline-banner p {
  margin: 3px 0 0;
  font-size: 12px;
  line-height: 1.5;
}

.offline-enter-active,
.offline-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.offline-enter-from,
.offline-leave-to {
  opacity: 0;
  transform: translate(-50%, -12px);
}
</style>
