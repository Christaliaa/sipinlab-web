import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import * as authService from '@/services/authService'

// Store autentikasi pengguna.
export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('sipinlab_token') || '')
  const user = ref(
    JSON.parse(localStorage.getItem('sipinlab_user') || 'null'),
  )

  const isAuthenticated = computed(() => Boolean(token.value))

  async function login(email, password) {
    const data = await authService.login(email, password)

    token.value = data.token
    user.value = data.user

    localStorage.setItem('sipinlab_token', data.token)
    localStorage.setItem('sipinlab_user', JSON.stringify(data.user))

    return data
  }

  async function logout() {
    try {
      await authService.logout()
    } finally {
      // Hapus sesi lokal terlebih dahulu.
      token.value = ''
      user.value = null
      localStorage.removeItem('sipinlab_token')
      localStorage.removeItem('sipinlab_user')

      // Hapus cache API jika Cache API tersedia.
      try {
        if ('caches' in window) {
          await caches.delete('sipinlab-api')
        }
      } catch (error) {
        console.error('Gagal menghapus cache API:', error)
      }
    }
  }

  return {
    token,
    user,
    isAuthenticated,
    login,
    logout,
  }
})
