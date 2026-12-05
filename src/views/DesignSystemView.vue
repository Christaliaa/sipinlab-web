<script setup>
import { ref } from 'vue'
import BaseButton from '../components/base/BaseButton.vue'
import BaseInput from '../components/base/BaseInput.vue'
import StatusBadge from '../components/base/StatusBadge.vue'
import StatCard from '../components/base/StatCard.vue'

const nama = ref('Daffa')
const email = ref('')
const emailError = ref('Format email tidak valid')
</script>

<template>
  <main class="design-system">
    <header class="page-header">
      <h1>Design System SIPINLAB</h1>
      <p>Daftar komponen dasar antarmuka SIPINLAB.</p>
    </header>

    <section class="card">
      <h2>BaseButton</h2>
      <div class="items">
        <BaseButton variant="primary">Primary</BaseButton>
        <BaseButton variant="secondary">Secondary</BaseButton>
        <BaseButton variant="danger">Danger</BaseButton>
        <BaseButton variant="ghost">Ghost</BaseButton>
      </div>
      <div class="items">
        <BaseButton size="md">Medium</BaseButton>
        <BaseButton size="sm">Small</BaseButton>
      </div>
    </section>

    <section class="card">
      <h2>BaseInput</h2>
      <div class="input-grid">
        <BaseInput v-model="nama" label="Nama (Normal)" placeholder="Masukkan nama" />
        <BaseInput
          v-model="email"
          label="Email (Galat)"
          placeholder="Masukkan email"
          :error="emailError"
        />
      </div>
    </section>

    <section class="card">
      <h2>StatusBadge</h2>
      <div class="items">
        <StatusBadge value="baik" />
        <StatusBadge value="rusak_ringan" />
        <StatusBadge value="rusak_berat" />
        <StatusBadge value="dipinjam" />
        <StatusBadge value="dikembalikan" />
        <StatusBadge value="terlambat" />
      </div>
    </section>

    <section class="card">
      <h2>StatCard</h2>
      <div class="stats">
        <StatCard label="Total Alat" value="120" icon="box" tone="primary" note="Seluruh alat" />
        <StatCard label="Alat Baik" value="95" icon="check" tone="success" note="Siap digunakan" />
        <StatCard label="Alat Rusak" value="25" icon="alert" tone="warning" note="Perlu pemeriksaan" />
      </div>
    </section>
  </main>
</template>

<style scoped>
.design-system {
  max-width: 1100px;
  margin: 0 auto;
  padding: 32px;
}

.page-header {
  margin-bottom: 24px;
}

.page-header h1 {
  font-size: 28px;
}

.card {
  margin-bottom: 20px;
  padding: 24px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}

.card h2 {
  margin-bottom: 16px;
  font-size: 20px;
}

.items {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 16px;
}

.input-grid,
.stats {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.stats {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

@media (max-width: 700px) {
  .input-grid,
  .stats {
    grid-template-columns: 1fr;
  }
}
</style>
