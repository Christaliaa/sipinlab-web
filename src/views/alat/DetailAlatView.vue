<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getAlatById } from '@/services/alatService'
import { getPeminjaman } from '@/services/peminjamanService'
import AppIcon from '@/components/base/AppIcon.vue'
import BaseButton from '@/components/base/BaseButton.vue'

const route = useRoute()
const router = useRouter()

const alat = ref(null)
const riwayat = ref([])
const loading = ref(true)
const error = ref('')

function formatTanggal(tanggal) {
  if (!tanggal) return '-'

  return new Date(`${tanggal}T00:00:00`).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })
}

function formatKondisi(kondisi) {
  const kondisiMap = {
    baik: 'Baik',
    rusak_ringan: 'Rusak Ringan',
    rusak_berat: 'Rusak Berat',
  }

  return kondisiMap[kondisi] || kondisi || '-'
}

function formatStatus(status) {
  const statusMap = {
    dipinjam: 'Dipinjam',
    dikembalikan: 'Dikembalikan',
  }

  return statusMap[status] || status || '-'
}

async function muatDetail() {
  loading.value = true
  error.value = ''

  try {
    const id = route.params.id

    alat.value = await getAlatById(id)

    const response = await getPeminjaman({
      search: alat.value.kode,
      per_page: 100,
    })

    riwayat.value = response.data || []
  } catch (err) {
    console.error('Gagal memuat detail alat:', err)
    error.value =
      err.response?.data?.message ||
      'Gagal memuat detail alat. Silakan coba kembali.'
  } finally {
    loading.value = false
  }
}

onMounted(muatDetail)
</script>

<template>
  <div class="detail-page">
    <div class="page-header">
      <div>
        <button class="back-button" @click="router.push('/alat')">
          <AppIcon name="arrow-left" :size="16" />
          Kembali ke Data Alat
        </button>

        <h1>Detail Alat</h1>
        <p>Informasi lengkap alat dan riwayat peminjaman.</p>
      </div>

      <BaseButton
        v-if="alat"
        variant="primary"
        @click="router.push(`/alat/${alat.id}/ubah`)"
      >
        <AppIcon name="pencil" :size="16" />
        Ubah Alat
      </BaseButton>
    </div>

    <div v-if="loading" class="state-message">
      Memuat detail alat...
    </div>

    <div v-else-if="error" class="error-message">
      {{ error }}
      <button @click="muatDetail">Coba Lagi</button>
    </div>

    <template v-else-if="alat">
      <section class="detail-card">
        <div class="card-heading">
          <div>
            <span class="section-label">INFORMASI ALAT</span>
            <h2>{{ alat.nama }}</h2>
            <span class="alat-code">{{ alat.kode }}</span>
          </div>

          <span class="condition-badge" :class="alat.kondisi">
            {{ formatKondisi(alat.kondisi) }}
          </span>
        </div>

        <div class="detail-grid">
          <div class="detail-item">
            <span>Kode Alat</span>
            <strong>{{ alat.kode || '-' }}</strong>
          </div>

          <div class="detail-item">
            <span>Nama Alat</span>
            <strong>{{ alat.nama || '-' }}</strong>
          </div>

          <div class="detail-item">
            <span>Kategori</span>
            <strong>{{ alat.kategori?.nama || '-' }}</strong>
          </div>

          <div class="detail-item">
            <span>Merek</span>
            <strong>{{ alat.merek || '-' }}</strong>
          </div>

          <div class="detail-item">
            <span>Lokasi</span>
            <strong>{{ alat.lokasi || '-' }}</strong>
          </div>

          <div class="detail-item">
            <span>Kondisi</span>
            <strong>{{ formatKondisi(alat.kondisi) }}</strong>
          </div>

          <div class="detail-item">
            <span>Jumlah Total</span>
            <strong>{{ alat.jumlah_total }} unit</strong>
          </div>

          <div class="detail-item">
            <span>Jumlah Tersedia</span>
            <strong>{{ alat.jumlah_tersedia }} unit</strong>
          </div>

          <div class="detail-item">
            <span>Jumlah Dipinjam</span>
            <strong>
              {{ alat.jumlah_total - alat.jumlah_tersedia }} unit
            </strong>
          </div>

          <div class="detail-item full-width">
            <span>Keterangan</span>
            <strong>{{ alat.keterangan || 'Tidak ada keterangan.' }}</strong>
          </div>
        </div>
      </section>

      <section class="history-card">
        <div class="history-heading">
          <div>
            <span class="section-label">AKTIVITAS</span>
            <h2>Riwayat Peminjaman</h2>
            <p>Daftar transaksi peminjaman alat ini.</p>
          </div>

          <span class="history-count">
            {{ riwayat.length }} transaksi
          </span>
        </div>

        <div v-if="riwayat.length" class="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Kode Peminjaman</th>
                <th>Nama Peminjam</th>
                <th>NIM</th>
                <th>Jumlah</th>
                <th>Tanggal Pinjam</th>
                <th>Rencana Kembali</th>
                <th>Tanggal Kembali</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              <tr v-for="item in riwayat" :key="item.id">
                <td>
                  <strong>{{ item.kode }}</strong>
                </td>
                <td>{{ item.nama_peminjam }}</td>
                <td>{{ item.nim }}</td>
                <td>{{ item.jumlah }} unit</td>
                <td>{{ formatTanggal(item.tanggal_pinjam) }}</td>
                <td>{{ formatTanggal(item.tanggal_kembali_rencana) }}</td>
                <td>{{ formatTanggal(item.tanggal_kembali) }}</td>
                <td>
                  <span
                    class="status-badge"
                    :class="item.status"
                  >
                    {{ formatStatus(item.status) }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-else class="empty-history">
          <AppIcon name="clipboard-list" :size="30" />
          <strong>Belum ada riwayat peminjaman</strong>
          <p>Alat ini belum memiliki transaksi peminjaman.</p>
        </div>
      </section>
    </template>
  </div>
</template>

<style scoped>
.detail-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.page-header,
.card-heading,
.history-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}

.page-header h1 {
  margin: 14px 0 4px;
  font-size: 25px;
  font-weight: 700;
}

.page-header p,
.history-heading p {
  margin: 0;
  color: var(--text-muted, #64748b);
  font-size: 14px;
}

.back-button {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--text-muted, #64748b);
  cursor: pointer;
  font-size: 13px;
}

.detail-card,
.history-card {
  padding: 24px;
  border: 1px solid var(--border-color, #e2e8f0);
  border-radius: 12px;
  background: var(--surface, #fff);
}

.card-heading {
  padding-bottom: 22px;
  border-bottom: 1px solid var(--border-color, #e2e8f0);
}

.section-label {
  color: var(--text-muted, #64748b);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1px;
}

.card-heading h2,
.history-heading h2 {
  margin: 7px 0;
  font-size: 19px;
  font-weight: 700;
}

.alat-code {
  color: var(--text-muted, #64748b);
  font-size: 13px;
}

.condition-badge,
.status-badge {
  display: inline-block;
  padding: 5px 10px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  background: #dcfce7;
  color: #166534;
}

.condition-badge.rusak_ringan {
  background: #fef3c7;
  color: #92400e;
}

.condition-badge.rusak_berat {
  background: #fee2e2;
  color: #991b1b;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 22px;
  padding-top: 24px;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.detail-item span {
  color: var(--text-muted, #64748b);
  font-size: 13px;
}

.detail-item strong {
  font-size: 14px;
  font-weight: 600;
  overflow-wrap: anywhere;
}

.full-width {
  grid-column: 1 / -1;
}

.history-heading {
  margin-bottom: 20px;
}

.history-count {
  padding: 6px 12px;
  border-radius: 20px;
  background: var(--surface-secondary, #f1f5f9);
  font-size: 12px;
  font-weight: 600;
}

.table-wrapper {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  white-space: nowrap;
  font-size: 13px;
}

th,
td {
  padding: 13px 14px;
  border-bottom: 1px solid var(--border-color, #e2e8f0);
  text-align: left;
}

th {
  color: var(--text-muted, #64748b);
  background: var(--surface-secondary, #f8fafc);
  font-weight: 600;
}

.status-badge.dipinjam {
  background: #dbeafe;
  color: #1d4ed8;
}

.status-badge.dikembalikan {
  background: #dcfce7;
  color: #166534;
}

.empty-history,
.state-message {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 40px 20px;
  color: var(--text-muted, #64748b);
  text-align: center;
}

.empty-history strong {
  color: var(--text-primary, #1e293b);
}

.empty-history p {
  margin: 0;
  font-size: 13px;
}

.error-message {
  padding: 20px;
  border-radius: 10px;
  background: #fee2e2;
  color: #991b1b;
}

.error-message button {
  display: block;
  margin-top: 10px;
  padding: 7px 12px;
  border: 0;
  border-radius: 6px;
  cursor: pointer;
}

@media (max-width: 640px) {
  .page-header,
  .card-heading,
  .history-heading {
    align-items: flex-start;
  }

  .detail-card,
  .history-card {
    padding: 16px;
  }

  .detail-grid {
    grid-template-columns: 1fr;
  }

  .full-width {
    grid-column: auto;
  }
}
</style>
