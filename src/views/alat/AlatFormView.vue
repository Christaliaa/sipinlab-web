<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { onBeforeRouteLeave, useRouter } from 'vue-router'

import { useToastStore } from '@/stores/toast'
import {
  createAlat,
  getAlatById,
  updateAlat,
} from '@/services/alatService'
import { getKategori } from '@/services/kategoriService'
import { galatValidasi, pesanGalat } from '@/utils/errors'
import { opsiKondisi } from '@/utils/format'

import BaseButton from '@/components/base/BaseButton.vue'
import BaseInput from '@/components/base/BaseInput.vue'
import BaseSelect from '@/components/base/BaseSelect.vue'
import AlertMessage from '@/components/base/AlertMessage.vue'

const props = defineProps({
  id: {
    type: String,
    default: null,
  },
})

const router = useRouter()
const toast = useToastStore()

const modeUbah = computed(() => Boolean(props.id))

const opsiKategori = ref([])
const loading = ref(false)
const menyimpan = ref(false)
const galat = ref('')
const errors = ref({})

// State untuk mendeteksi perubahan formulir
const dataSiap = ref(false)
const sudahDisimpan = ref(false)
const kondisiAwal = ref('')

const form = reactive({
  kategori_id: '',
  kode: '',
  nama: '',
  merek: '',
  lokasi: '',
  jumlah_total: 1,
  kondisi: 'baik',
  keterangan: '',
})

const stokInfo = ref('')

// Membandingkan data formulir dengan kondisi awal
const formBerubah = computed(() => {
  return JSON.stringify(form) !== kondisiAwal.value
})

// Menyimpan kondisi awal formulir
function simpanKondisiAwal() {
  kondisiAwal.value = JSON.stringify(form)
  dataSiap.value = true
}

// Mencegah pengguna meninggalkan formulir yang belum disimpan
onBeforeRouteLeave(() => {
  if (!dataSiap.value || sudahDisimpan.value || !formBerubah.value) {
    return true
  }

  return window.confirm(
    'Anda memiliki perubahan yang belum disimpan. Apakah Anda yakin ingin meninggalkan halaman ini?'
  )
})

// Validasi sisi klien
function validasiKlien() {
  errors.value = {}

  if (!form.kategori_id) {
    errors.value.kategori_id = 'Kategori wajib dipilih.'
  }

  if (!form.kode.trim()) {
    errors.value.kode = 'Kode alat wajib diisi.'
  }

  if (!form.nama.trim()) {
    errors.value.nama = 'Nama alat wajib diisi.'
  }

  if (
    !Number.isInteger(Number(form.jumlah_total)) ||
    Number(form.jumlah_total) < 1
  ) {
    errors.value.jumlah_total = 'Jumlah total minimal 1.'
  }

  return Object.keys(errors.value).length === 0
}

// Menyimpan data alat
async function simpan() {
  if (!validasiKlien()) return

  menyimpan.value = true
  galat.value = ''

  try {
    const payload = {
      kategori_id: form.kategori_id,
      kode: form.kode,
      nama: form.nama,
      merek: form.merek,
      lokasi: form.lokasi,
      jumlah_total: Number(form.jumlah_total),
      kondisi: form.kondisi,
      keterangan: form.keterangan,
    }

    const hasil = modeUbah.value
      ? await updateAlat(props.id, payload)
      : await createAlat(payload)

    toast.success(hasil.message)

    // Menandai formulir sudah berhasil disimpan
    sudahDisimpan.value = true

    await router.push({ name: 'alat' })
  } catch (error) {
    errors.value = galatValidasi(error)

    if (!Object.keys(errors.value).length) {
      galat.value = pesanGalat(error)
    }
  } finally {
    menyimpan.value = false
  }
}

// Memuat kategori dan data alat
onMounted(async () => {
  loading.value = true

  try {
    const kategori = await getKategori()

    opsiKategori.value = kategori.map((k) => ({
      value: k.id,
      label: k.nama,
    }))

    if (modeUbah.value) {
      const alat = await getAlatById(props.id)

      Object.assign(form, {
        kategori_id: String(alat.kategori_id),
        kode: alat.kode,
        nama: alat.nama,
        merek: alat.merek ?? '',
        lokasi: alat.lokasi ?? '',
        jumlah_total: alat.jumlah_total,
        kondisi: alat.kondisi,
        keterangan: alat.keterangan ?? '',
      })

      stokInfo.value = `Stok tersedia: ${alat.jumlah_tersedia} dari ${alat.jumlah_total} unit.`
    }
  } catch (error) {
    galat.value = pesanGalat(error)
  } finally {
    loading.value = false

    // Menyimpan kondisi awal setelah data selesai dimuat
    simpanKondisiAwal()
  }
})
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h1>{{ modeUbah ? 'Ubah Alat' : 'Tambah Alat' }}</h1>
        <p>
          {{
            modeUbah
              ? 'Perbarui informasi alat laboratorium.'
              : 'Tambahkan alat baru ke inventaris laboratorium.'
          }}
        </p>
      </div>
    </div>

    <section class="card form-card">
      <AlertMessage :message="galat" />

      <p v-if="loading" class="text-muted">
        Memuat data...
      </p>

      <form v-else @submit.prevent="simpan" novalidate>
        <div class="stack">
          <BaseSelect
            v-model="form.kategori_id"
            label="Kategori"
            :options="opsiKategori"
            placeholder="Pilih kategori"
            :error="errors.kategori_id"
            required
          />

          <BaseInput
            v-model="form.kode"
            label="Kode alat"
            placeholder="Contoh: OPT-001"
            :error="errors.kode"
            required
          />

          <BaseInput
            v-model="form.nama"
            label="Nama alat"
            placeholder="Masukkan nama alat"
            :error="errors.nama"
            required
          />

          <BaseInput
            v-model="form.merek"
            label="Merek"
            placeholder="Masukkan merek alat"
            :error="errors.merek"
          />

          <BaseInput
            v-model="form.lokasi"
            label="Lokasi"
            placeholder="Contoh: Laboratorium Komputer"
            :error="errors.lokasi"
          />

          <BaseInput
            v-model="form.jumlah_total"
            label="Jumlah total"
            type="number"
            :error="errors.jumlah_total"
            required
          />

          <p v-if="stokInfo" class="text-muted">
            {{ stokInfo }}
          </p>

          <BaseSelect
            v-model="form.kondisi"
            label="Kondisi"
            :options="opsiKondisi"
            :error="errors.kondisi"
          />

          <BaseInput
            v-model="form.keterangan"
            class="full"
            label="Keterangan"
            type="textarea"
            placeholder="Catatan tambahan (opsional)"
            :error="errors.keterangan"
          />
        </div>

        <div class="form-actions">
          <BaseButton
            variant="secondary"
            @click="router.back()"
          >
            Batal
          </BaseButton>

          <BaseButton type="submit" :loading="menyimpan">
            Simpan
          </BaseButton>
        </div>
      </form>
    </section>
  </div>
</template>

<style scoped>
.form-card {
  max-width: 760px;
}

.stack {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}
</style>
