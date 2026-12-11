<script setup>
import { onMounted, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useToastStore } from '@/stores/toast'
import {
  getPeminjaman,
  kembalikanPeminjaman,
} from '@/services/peminjamanService'
import { pesanGalat } from '@/utils/errors'
import { formatTanggal } from '@/utils/format'

import AppIcon from '@/components/base/AppIcon.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseInput from '@/components/base/BaseInput.vue'
import StatusBadge from '@/components/base/StatusBadge.vue'
import PaginationBar from '@/components/base/PaginationBar.vue'
import EmptyState from '@/components/base/EmptyState.vue'
import AlertMessage from '@/components/base/AlertMessage.vue'

const router = useRouter()
const toast = useToastStore()

const tabs = [
  { value: '', label: 'Semua' },
  { value: 'dipinjam', label: 'Dipinjam' },
  { value: 'terlambat', label: 'Terlambat' },
  { value: 'dikembalikan', label: 'Dikembalikan' },
]

const daftar = ref([])

const meta = ref({
  current_page: 1,
  last_page: 1,
  from: 0,
  to: 0,
  total: 0,
})

const filter = reactive({
  status: '',
  search: '',
  page: 1,
})

const loading = ref(false)
const galat = ref('')
const prosesId = ref(null)

let penunda

async function muat() {
  loading.value = true
  galat.value = ''

  try {
    const hasil = await getPeminjaman({
      ...filter,
      per_page: 8,
    })

    daftar.value = hasil.data ?? []
    meta.value = hasil.meta ?? meta.value
  } catch (error) {
    galat.value = pesanGalat(error)
  } finally {
    loading.value = false
  }
}

function pilihTab(status) {
  filter.status = status
  filter.page = 1
  muat()
}

function pindahHalaman(halaman) {
  filter.page = halaman
  muat()
}

async function kembalikan(peminjaman) {
  const konfirmasi = window.confirm(
    `Catat pengembalian ${peminjaman.jumlah} unit ${peminjaman.alat?.nama ?? 'alat'} dari ${peminjaman.nama_peminjam}?`,
  )

  if (!konfirmasi) return

  prosesId.value = peminjaman.id

  try {
    const hasil = await kembalikanPeminjaman(peminjaman.id)

    toast.success(hasil.message || 'Pengembalian berhasil dicatat.')

    await muat()
  } catch (error) {
    toast.error(pesanGalat(error))
  } finally {
    prosesId.value = null
  }
}

watch(
  () => filter.search,
  () => {
    clearTimeout(penunda)

    penunda = setTimeout(() => {
      filter.page = 1
      muat()
    }, 400)
  },
)

onMounted(muat)
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h1>Peminjaman</h1>
        <p>Catat dan pantau peminjaman alat.</p>
      </div>

      <BaseButton @click="router.push('/peminjaman/tambah')">
        <AppIcon name="plus" :size="18" />
        Catat Peminjaman
      </BaseButton>
    </div>

    <section class="card">
      <div class="tabs" role="tablist" aria-label="Filter status peminjaman">
        <button
          v-for="tab in tabs"
          :key="tab.value"
          type="button"
          role="tab"
          class="tab"
          :class="{ active: filter.status === tab.value }"
          :aria-selected="filter.status === tab.value"
          @click="pilihTab(tab.value)"
        >
          {{ tab.label }}
        </button>
      </div>

      <div class="toolbar">
        <BaseInput
          v-model="filter.search"
          placeholder="Cari kode, nama peminjam, NIM, atau alat..."
        />
      </div>

      <AlertMessage :message="galat" />

      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>Kode</th>
              <th>Peminjam</th>
              <th>Alat</th>
              <th>Tgl. Pinjam</th>
              <th>Rencana Kembali</th>
              <th>Status</th>
              <th class="text-right">Aksi</th>
            </tr>
          </thead>

          <tbody :class="{ memuat: loading }">
            <tr v-for="p in daftar" :key="p.id">
              <td>
                <code>{{ p.kode }}</code>
              </td>

              <td>
                <strong>{{ p.nama_peminjam }}</strong>
                <div class="text-muted">{{ p.nim }}</div>
              </td>

              <td>
                {{ p.alat?.nama ?? '-' }}
                <span class="text-muted">× {{ p.jumlah }}</span>
              </td>

              <td class="nowrap">
                {{ formatTanggal(p.tanggal_pinjam) }}
              </td>

              <td class="nowrap">
                {{ formatTanggal(p.tanggal_kembali_rencana) }}

                <div v-if="p.tanggal_kembali" class="text-muted">
                  Kembali {{ formatTanggal(p.tanggal_kembali) }}
                </div>
              </td>

              <td>
                <StatusBadge
                  :value="p.terlambat ? 'terlambat' : p.status"
                />
              </td>

              <td>
                <div class="actions">
                  <BaseButton
                    v-if="p.status === 'dipinjam'"
                    variant="secondary"
                    size="sm"
                    :loading="prosesId === p.id"
                    @click="kembalikan(p)"
                  >
                    <AppIcon name="undo" :size="16" />
                    Kembalikan
                  </BaseButton>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="loading && daftar.length === 0" class="loading-state">
        Memuat data peminjaman...
      </div>

      <EmptyState
        v-if="!loading && !galat && daftar.length === 0"
        message="Belum ada data peminjaman."
      />

      <PaginationBar
        :meta="meta"
        @change="pindahHalaman"
      />
    </section>
  </div>
</template>

<style scoped>
.tabs {
  display: flex;
  gap: var(--space-1);
  border-bottom: 1px solid var(--color-border);
  margin-bottom: var(--space-4);
  overflow-x: auto;
}

.tab {
  border: 0;
  background: none;
  padding: var(--space-2) var(--space-4);
  font-weight: 600;
  color: var(--color-text-muted);
  border-bottom: 2px solid transparent;
  cursor: pointer;
  white-space: nowrap;
}

.tab.active {
  color: var(--color-primary);
  border-bottom-color: var(--color-primary);
}

.memuat {
  opacity: 0.5;
}

.loading-state {
  padding: var(--space-4);
  text-align: center;
  color: var(--color-text-muted);
}

code {
  white-space: nowrap;
  font-size: var(--font-size-xs);
  background: var(--color-bg);
  padding: 2px 6px;
  border-radius: var(--radius-sm);
}
</style>
