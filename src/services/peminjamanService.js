import api from './api'

// Mengambil daftar peminjaman berdasarkan filter dan pencarian.
export async function getPeminjaman(params = {}) {
  const { data } = await api.get('/peminjaman', { params })
  return data
}

// Mengambil detail peminjaman berdasarkan ID.
export async function getPeminjamanById(id) {
  const { data } = await api.get(`/peminjaman/${id}`)
  return data.data
}

// Membuat transaksi peminjaman baru.
export async function createPeminjaman(payload) {
  const { data } = await api.post('/peminjaman', payload)
  return data
}

// Memproses pengembalian alat.
export async function kembalikanPeminjaman(id) {
  const { data } = await api.patch(`/peminjaman/${id}/kembali`)
  return data
}
