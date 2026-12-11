<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'

import { useToastStore } from '@/stores/toast'
import { getAlat } from '@/services/alatService'
import { createPeminjaman } from '@/services/peminjamanService'
import { galatValidasi, pesanGalat } from '@/utils/errors'
import { tanggalInput } from '@/utils/format'

import BaseButton from '@/components/base/BaseButton.vue'
import BaseInput from '@/components/base/BaseInput.vue'
import BaseSelect from '@/components/base/BaseSelect.vue'
import AlertMessage from '@/components/base/AlertMessage.vue'

const router = useRouter()
const toast = useToastStore()

const daftarAlat = ref([])

const form = reactive({
  alat_id: '',
  nama_peminjam: '',
  nim: '',
  jumlah: 1,
  tanggal_pinjam: tanggalInput(),
  tanggal_kembali_rencana: tanggalInput(3),
  catatan: '',
})

const errors = ref({})
const galat = ref('')
const menyimpan = ref(false)
const memuatAlat = ref(false)

// Hanya alat yang memiliki stok dan tidak rusak berat
// yang ditampilkan dalam pilihan.
const opsiAlat = computed(() =>
  daftarAlat.value
    .filter(
      (alat) =>
        alat.kondisi !== 'rusak_berat' &&
        Number(alat.jumlah_tersedia) > 0,
    )
    .map((alat) => ({
      value: alat.id,
      label: `${alat.kode} – ${alat.nama} (tersedia ${alat.jumlah_tersedia})`,
    })),
)

// Mengambil informasi alat yang dipilih.
const alatTerpilih = computed(() =>
  daftarAlat.value.find(
    (alat) => String(alat.id) === String(form.alat_id),
  ),
)

async function simpan() {
  galat.value = ''
  errors.value = {}

  // Validasi jumlah peminjaman pada sisi klien.
  if (!form.alat_id) {
    errors.value.alat_id = ['Silakan pilih alat yang akan dipinjam.']
    return
  }

  const jumlah = Number(form.jumlah)

  if (!Number.isInteger(jumlah) || jumlah < 1) {
    errors.value.jumlah = ['Jumlah peminjaman minimal 1 unit.']
    return
  }

  if (
    alatTerpilih.value &&
    jumlah > Number(alatTerpilih.value.jumlah_tersedia)
  ) {
    errors.value.jumlah = [
      `Maksimal ${alatTerpilih.value.jumlah_tersedia} unit.`,
    ]
    return
  }

  menyimpan.value = true

  try {
    const hasil = await createPeminjaman({
      ...form,
      jumlah,
    })

    toast.success(
      `${hasil.message} Kode: ${hasil.data.kode}`,
    )

    router.push({ name: 'peminjaman' })
  } catch (error) {
    errors.value = galatValidasi(error)

    if (!Object.keys(errors.value).length) {
      galat.value = pesanGalat(error)
    }
  } finally {
    menyimpan.value = false
  }
}

// Mengambil daftar alat dari API ketika halaman dibuka.
onMounted(async () => {
  memuatAlat.value = true
  galat.value = ''

  try {
    const hasil = await getAlat({
      tersedia: 1,
      per_page: 100,
    })

    daftarAlat.value = hasil.data ?? []
  } catch (error) {
    galat.value = pesanGalat(error)
  } finally {
    memuatAlat.value = false
  }
})
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h1>Catat Peminjaman</h1>
        <p>Stok alat akan berkurang otomatis setelah disimpan.</p>
      </div>
    </div>

    <form
      class="card form-card"
      novalidate
      @submit.prevent="simpan"
    >
      <AlertMessage :message="galat" />

      <div v-if="memuatAlat" class="loading-state">
        Memuat daftar alat...
      </div>

      <AlertMessage
        v-if="!memuatAlat && !galat && opsiAlat.length === 0"
        type="warning"
        message="Tidak ada alat yang tersedia untuk dipinjam."
      />

      <div class="form-grid">
        <BaseSelect
          v-model="form.alat_id"
          class="full"
          label="Alat"
          :options="opsiAlat"
          placeholder="Pilih alat yang dipinjam"
          :error="errors.alat_id"
          required
        />

        <div v-if="alatTerpilih" class="full stok-info">
          Lokasi:
          <strong>{{ alatTerpilih.lokasi }}</strong>
          · Unit tersedia:
          <strong>{{ alatTerpilih.jumlah_tersedia }}</strong>
          dari
          {{ alatTerpilih.jumlah_total }}
        </div>

        <BaseInput
          v-model="form.nama_peminjam"
          label="Nama peminjam"
          placeholder="Masukkan nama peminjam"
          :error="errors.nama_peminjam"
          required
        />

        <BaseInput
          v-model="form.nim"
          label="NIM"
          placeholder="Masukkan NIM"
          :error="errors.nim"
          required
        />

        <BaseInput
          v-model="form.jumlah"
          label="Jumlah unit"
          type="number"
          :error="errors.jumlah"
          required
        />

        <div></div>

        <BaseInput
          v-model="form.tanggal_pinjam"
          label="Tanggal pinjam"
          type="date"
          :error="errors.tanggal_pinjam"
          required
        />

        <BaseInput
          v-model="form.tanggal_kembali_rencana"
          label="Rencana kembali"
          type="date"
          :error="errors.tanggal_kembali_rencana"
          required
        />

        <BaseInput
          v-model="form.catatan"
          class="full"
          label="Catatan"
          type="textarea"
          placeholder="Contoh: Praktikum Biologi Dasar kelompok 3"
          :error="errors.catatan"
        />
      </div>

      <div class="form-actions">
        <BaseButton
          variant="secondary"
          :disabled="menyimpan"
          @click="router.back()"
        >
          Batal
        </BaseButton>

        <BaseButton
          type="submit"
          :loading="menyimpan"
          :disabled="memuatAlat || opsiAlat.length === 0"
        >
          Simpan Peminjaman
        </BaseButton>
      </div>
    </form>
  </div>
</template>

<style scoped>
.form-card {
  max-width: 760px;
}

.stok-info {
  background: var(--color-primary-soft);
  color: var(--color-primary-hover);
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
}

.loading-state {
  padding: var(--space-3);
  color: var(--color-text-muted);
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-4);
}

.full {
  grid-column: 1 / -1;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-2);
  margin-top: var(--space-5);
}

@media (max-width: 640px) {
  .form-grid {
    grid-template-columns: 1fr;
  }
}
</style>
