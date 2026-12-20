<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'

import { getPeminjamanById } from '@/services/peminjamanService'
import { pesanGalat } from '@/utils/errors'
import { formatTanggal } from '@/utils/format'

import BaseButton from '@/components/base/BaseButton.vue'
import AlertMessage from '@/components/base/AlertMessage.vue'

const props = defineProps({
  id: {
    type: [String, Number],
    required: true,
  },
})

const router = useRouter()

const peminjaman = ref(null)
const loading = ref(true)
const error = ref('')

async function muatDetail() {
  loading.value = true
  error.value = ''

  try {
    peminjaman.value = await getPeminjamanById(props.id)
  } catch (err) {
    error.value = pesanGalat(err)
  } finally {
    loading.value = false
  }
}

function cetak() {
  window.print()
}

onMounted(muatDetail)
</script>

<template>
  <div class="print-page">
    <div class="page-header no-print">
      <div>
        <h1>Bukti Peminjaman</h1>
        <p>Pratinjau bukti transaksi peminjaman alat.</p>
      </div>

      <div class="actions">
        <BaseButton variant="secondary" @click="router.back()">
          Kembali
        </BaseButton>

        <BaseButton
          v-if="peminjaman"
          @click="cetak"
        >
          Cetak Bukti
        </BaseButton>
      </div>
    </div>

    <div v-if="loading" class="state-message no-print">
      Memuat bukti peminjaman...
    </div>

    <div v-else-if="error" class="card no-print">
      <AlertMessage :message="error" />

      <BaseButton variant="secondary" @click="muatDetail">
        Coba Lagi
      </BaseButton>
    </div>

    <article v-else-if="peminjaman" class="receipt">
      <header class="receipt-header">
        <div>
          <h2>SIPINLAB</h2>
          <p>Sistem Informasi Peminjaman Laboratorium</p>
        </div>

        <div class="receipt-label">
          BUKTI PEMINJAMAN
        </div>
      </header>

      <div class="receipt-code">
        <span>Kode Transaksi</span>
        <strong>{{ peminjaman.kode }}</strong>
      </div>

      <section class="receipt-section">
        <h3>Identitas Peminjam</h3>

        <div class="receipt-grid">
          <div>
            <span>Nama Peminjam</span>
            <strong>{{ peminjaman.nama_peminjam }}</strong>
          </div>

          <div>
            <span>NIM</span>
            <strong>{{ peminjaman.nim }}</strong>
          </div>
        </div>
      </section>

      <section class="receipt-section">
        <h3>Informasi Alat</h3>

        <table>
          <thead>
            <tr>
              <th>Kode Alat</th>
              <th>Nama Alat</th>
              <th>Jumlah</th>
            </tr>
          </thead>

          <tbody>
            <tr>
              <td>{{ peminjaman.alat?.kode || '-' }}</td>
              <td>{{ peminjaman.alat?.nama || '-' }}</td>
              <td>{{ peminjaman.jumlah }} unit</td>
            </tr>
          </tbody>
        </table>
      </section>

      <section class="receipt-section">
        <h3>Informasi Transaksi</h3>

        <div class="receipt-grid">
          <div>
            <span>Tanggal Pinjam</span>
            <strong>
              {{ formatTanggal(peminjaman.tanggal_pinjam) }}
            </strong>
          </div>

          <div>
            <span>Rencana Kembali</span>
            <strong>
              {{ formatTanggal(peminjaman.tanggal_kembali_rencana) }}
            </strong>
          </div>

          <div>
            <span>Tanggal Kembali Aktual</span>
            <strong>
              {{ formatTanggal(peminjaman.tanggal_kembali) }}
            </strong>
          </div>

          <div>
            <span>Status Transaksi</span>
            <strong class="status">
              {{ peminjaman.status === 'dikembalikan' ? 'Dikembalikan' : 'Dipinjam' }}
            </strong>
          </div>
        </div>

        <div v-if="peminjaman.catatan" class="notes">
          <span>Catatan</span>
          <p>{{ peminjaman.catatan }}</p>
        </div>
      </section>

      <footer class="receipt-footer">
        <div>
          <p>Peminjam</p>
          <div class="signature-space"></div>
          <strong>{{ peminjaman.nama_peminjam }}</strong>
        </div>

        <div>
          <p>Petugas Laboratorium</p>
          <div class="signature-space"></div>
          <strong>
            {{ peminjaman.petugas?.name || 'Petugas Laboratorium' }}
          </strong>
        </div>
      </footer>

      <p class="receipt-note">
        Dokumen ini merupakan bukti transaksi peminjaman alat SIPINLAB.
      </p>
    </article>
  </div>
</template>

<style scoped>
.print-page {
  max-width: 900px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
}

.actions {
  display: flex;
  gap: 8px;
}

.receipt {
  padding: 40px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: #fff;
  color: #1e293b;
}

.receipt-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding-bottom: 24px;
  border-bottom: 2px solid #334155;
}

.receipt-header h2 {
  margin: 0;
  font-size: 25px;
  font-weight: 800;
}

.receipt-header p {
  margin: 5px 0 0;
  color: #64748b;
  font-size: 13px;
}

.receipt-label {
  font-weight: 700;
  letter-spacing: 1px;
  font-size: 14px;
  text-align: right;
}

.receipt-code {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 18px 0;
  border-bottom: 1px solid #e2e8f0;
}

.receipt-code span,
.receipt-grid span,
.notes span {
  color: #64748b;
  font-size: 12px;
}

.receipt-code strong {
  font-size: 14px;
}

.receipt-section {
  padding: 22px 0;
  border-bottom: 1px solid #e2e8f0;
}

.receipt-section h3 {
  margin: 0 0 16px;
  font-size: 15px;
}

.receipt-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

.receipt-grid div {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.receipt-grid strong {
  font-size: 14px;
}

.receipt table {
  width: 100%;
  border-collapse: collapse;
}

.receipt th,
.receipt td {
  padding: 12px;
  border: 1px solid #e2e8f0;
  text-align: left;
  font-size: 13px;
}

.receipt th {
  background: #f1f5f9;
}

.notes {
  margin-top: 20px;
}

.notes p {
  margin: 6px 0 0;
  font-size: 13px;
}

.receipt-footer {
  display: flex;
  justify-content: space-between;
  gap: 30px;
  margin-top: 35px;
  text-align: center;
}

.receipt-footer > div {
  flex: 1;
}

.receipt-footer p {
  font-size: 13px;
}

.signature-space {
  height: 75px;
}

.receipt-footer strong {
  display: block;
  border-top: 1px solid #334155;
  padding-top: 8px;
  font-size: 13px;
}

.receipt-note {
  margin-top: 35px;
  color: #64748b;
  font-size: 11px;
  text-align: center;
}

.state-message {
  padding: 40px;
  text-align: center;
  color: var(--color-text-muted);
}

@media (max-width: 640px) {
  .receipt {
    padding: 20px;
  }

  .page-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .receipt-grid {
    grid-template-columns: 1fr;
  }

  .receipt-footer {
    gap: 15px;
  }
}

/* Pengaturan khusus cetak */
@media print {
  @page {
    size: A4 portrait;
    margin: 10mm;
  }

  :global(html),
  :global(body) {
    margin: 0 !important;
    padding: 0 !important;
    background: #fff !important;
  }

  :global(body *) {
    visibility: hidden !important;
  }

  .receipt,
  .receipt * {
    visibility: visible !important;
  }

  .receipt {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    max-width: none;
    box-sizing: border-box;
    padding: 0;
    margin: 0;
    border: none;
    border-radius: 0;
    box-shadow: none;
    font-size: 11px;
  }

  .receipt-header {
    padding-bottom: 14px;
  }

  .receipt-header h2 {
    font-size: 21px;
  }

  .receipt-header p {
    font-size: 11px;
  }

  .receipt-label {
    font-size: 12px;
  }

  .receipt-code {
    padding: 12px 0;
  }

  .receipt-section {
    padding: 12px 0;
  }

  .receipt-section h3 {
    margin-bottom: 10px;
    font-size: 13px;
  }

  .receipt-grid {
    gap: 12px;
  }

  .receipt-grid span,
  .notes span {
    font-size: 10px;
  }

  .receipt-grid strong {
    font-size: 11px;
  }

  .receipt th,
  .receipt td {
    padding: 8px;
    font-size: 11px;
  }

  .notes {
    margin-top: 12px;
  }

  .notes p {
    font-size: 11px;
  }

  .receipt-footer {
    margin-top: 20px;
  }

  .receipt-footer p {
    font-size: 11px;
  }

  .signature-space {
    height: 45px;
  }

  .receipt-footer strong {
    font-size: 11px;
  }

  .receipt-note {
    margin-top: 20px;
    font-size: 9px;
  }

  .no-print {
    display: none !important;
  }
}
</style>
