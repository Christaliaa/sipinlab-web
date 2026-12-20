<script setup>
import { onMounted, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useToastStore } from '@/stores/toast'

import {
  getPeminjaman,
  kembalikanPeminjaman,
} from '@/services/peminjamanService'

import { pesanGalat } from '@/utils/errors'
import { formatTanggal, tanggalInput } from '@/utils/format'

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
const exporting = ref(false)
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

function hitungHariTerlambat(peminjaman) {
  const tanggalRencana = peminjaman.tanggal_kembali_rencana

  const tanggalAkhir =
    peminjaman.tanggal_kembali ||
    (peminjaman.status !== 'dikembalikan' ? tanggalInput() : null)

  if (!tanggalRencana || !tanggalAkhir) return 0

  const rencana = new Date(`${tanggalRencana}T00:00:00`)
  const akhir = new Date(`${tanggalAkhir}T00:00:00`)

  const selisih = Math.floor(
    (akhir.getTime() - rencana.getTime()) / (1000 * 60 * 60 * 24),
  )

  return Math.max(0, selisih)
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

function cetakPeminjaman(id) {
  router.push({
    name: 'peminjaman-cetak',
    params: { id },
  })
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

// Mengamankan isi CSV agar karakter khusus tidak merusak kolom.
function escapeCsv(value) {
  let text = String(value ?? '')

  // Mencegah teks dianggap sebagai formula oleh spreadsheet.
  if (/^[=+\-@]/.test(text)) {
    text = `'${text}`
  }

  return `"${text.replace(/"/g, '""')}"`
}

// Mengekspor seluruh data sesuai tab dan pencarian aktif.
async function exportCsv() {
  exporting.value = true

  try {
    const seluruhData = []
    let halaman = 1
    let halamanTerakhir = 1

    do {
      const hasil = await getPeminjaman({
        status: filter.status,
        search: filter.search,
        page: halaman,
        per_page: 100,
      })

      seluruhData.push(...(hasil.data ?? []))

      halamanTerakhir = Number(hasil.meta?.last_page ?? 1)
      halaman += 1
    } while (halaman <= halamanTerakhir)

    if (seluruhData.length === 0) {
      toast.error('Tidak ada data peminjaman untuk diekspor.')
      return
    }

    const headers = [
      'Kode Transaksi',
      'Nama Peminjam',
      'NIM',
      'Kode Alat',
      'Nama Alat',
      'Jumlah',
      'Tanggal Pinjam',
      'Rencana Kembali',
      'Tanggal Kembali Aktual',
      'Hari Terlambat',
      'Status',
      'Catatan',
    ]

    const rows = seluruhData.map((p) => {
      const hariTerlambat = hitungHariTerlambat(p)

      const status = p.terlambat
        ? 'Terlambat'
        : p.status === 'dikembalikan'
          ? 'Dikembalikan'
          : 'Dipinjam'

      return [
        p.kode,
        p.nama_peminjam,
        p.nim,
        p.alat?.kode ?? '',
        p.alat?.nama ?? '',
        p.jumlah,
        p.tanggal_pinjam,
        p.tanggal_kembali_rencana,
        p.tanggal_kembali ?? '',
        hariTerlambat,
        status,
        p.catatan ?? '',
      ]
    })

    // Gunakan titik koma agar kolom terpisah di Excel
    // dengan pengaturan regional yang menggunakan titik koma.
    const delimiter = ';'

    const isiCsv = [
      headers.map(escapeCsv).join(delimiter),
      ...rows.map((row) => row.map(escapeCsv).join(delimiter)),
    ].join('\r\n')

    // BOM UTF-8 agar karakter terbaca dengan benar di Excel.
    const blob = new Blob(
      ['\uFEFF', isiCsv],
      { type: 'text/csv;charset=utf-8;' },
    )

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    const namaStatus = filter.status || 'semua'

    link.href = url
    link.download = `peminjaman-${namaStatus}-${tanggalInput()}.csv`

    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    URL.revokeObjectURL(url)

    toast.success(
      `${seluruhData.length} data peminjaman berhasil diekspor.`,
    )
  } catch (error) {
    toast.error(pesanGalat(error))
  } finally {
    exporting.value = false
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

      <div class="header-actions">
        <BaseButton
          variant="secondary"
          :loading="exporting"
          :disabled="exporting"
          @click="exportCsv"
        >
          <AppIcon name="download" :size="18" />
          Export CSV
        </BaseButton>

        <BaseButton @click="router.push('/peminjaman/tambah')">
          <AppIcon name="plus" :size="18" />
          Catat Peminjaman
        </BaseButton>
      </div>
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
              <th>Terlambat (hari)</th>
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
                <span
                  v-if="hitungHariTerlambat(p) > 0"
                  class="late-days"
                >
                  {{ hitungHariTerlambat(p) }} hari
                </span>

                <span v-else class="text-muted">-</span>
              </td>

              <td>
                <StatusBadge
                  :value="p.terlambat ? 'terlambat' : p.status"
                />
              </td>

              <td>
                <div class="actions">
                  <BaseButton
                    variant="ghost"
                    size="sm"
                    @click="cetakPeminjaman(p.id)"
                  >
                    <AppIcon name="printer" :size="16" />
                    Cetak
                  </BaseButton>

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
.header-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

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

.late-days {
  color: var(--color-danger);
  font-weight: 600;
  white-space: nowrap;
}

@media (max-width: 640px) {
  .header-actions {
    width: 100%;
    flex-wrap: wrap;
  }
}
</style>
