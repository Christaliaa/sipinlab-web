import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import AppLayout from '@/layouts/AppLayout.vue'
import LoginView from '@/views/LoginView.vue'
import ProfilView from '@/views/ProfilView.vue'

const routes = [
  {
    path: '/login',
    name: 'login',
    component: LoginView,
    meta: { title: 'Masuk', guest: true },
  },
  {
    path: '/',
    component: AppLayout,
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'dashboard',
        component: () => import('@/views/DashboardView.vue'),
        meta: { title: 'Dasbor' },
      },
      {
        path: 'alat',
        name: 'alat',
        component: () => import('@/views/alat/AlatListView.vue'),
        meta: { title: 'Data Alat' },
      },
      {
        path: 'alat/tambah',
        name: 'alat-tambah',
        component: () => import('@/views/alat/AlatFormView.vue'),
        meta: { title: 'Tambah Alat' },
      },
      {
        path: 'alat/:id',
        name: 'alat-detail',
        component: () => import('@/views/alat/DetailAlatView.vue'),
        props: true,
        meta: { title: 'Detail Alat' },
      },
      {
        path: 'alat/:id/ubah',
        name: 'alat-ubah',
        component: () => import('@/views/alat/AlatFormView.vue'),
        props: true,
        meta: { title: 'Ubah Alat' },
      },
      {
        path: 'kategori',
        name: 'kategori',
        component: () => import('@/views/KategoriView.vue'),
        meta: { title: 'Kategori' },
      },
      {
        path: 'profil',
        name: 'profil',
        component: ProfilView,
        meta: { title: 'Profil' },
      },
      {
        path: 'peminjaman',
        name: 'peminjaman',
        component: () => import('@/views/peminjaman/PeminjamanListView.vue'),
        meta: { title: 'Peminjaman' },
      },
      {
        path: 'peminjaman/tambah',
        name: 'peminjaman-tambah',
        component: () => import('@/views/peminjaman/PeminjamanFormView.vue'),
        meta: { title: 'Catat Peminjaman' },
      },
      {
        path: 'peminjaman/:id/cetak',
        name: 'peminjaman-cetak',
        component: () => import('@/views/peminjaman/CetakPeminjamanView.vue'),
        props: true,
        meta: { title: 'Cetak Bukti Peminjaman' },
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/views/NotFoundView.vue'),
    meta: { title: 'Halaman Tidak Ditemukan' },
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

router.beforeEach((to) => {
  const auth = useAuthStore()

  if (to.matched.some((record) => record.meta.requiresAuth) && !auth.isAuthenticated) {
    return {
      name: 'login',
      query: { redirect: to.fullPath },
    }
  }

  if (to.meta.guest && auth.isAuthenticated) {
    return { name: 'dashboard' }
  }
})

router.afterEach((to) => {
  document.title = to.meta.title
    ? `${to.meta.title} · SIPINLAB`
    : 'SIPINLAB'
})

export default router

