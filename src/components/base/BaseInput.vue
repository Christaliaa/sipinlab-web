<script setup>
import { computed, ref } from 'vue'
import AppIcon from './AppIcon.vue'

// Pemakaian: <BaseInput v-model="form.nama" label="Nama"
// :error="errors.nama" />
const model = defineModel({ type: [String, Number], default: '' })

const props = defineProps({
  label: { type: String, default: '' },
  type: { type: String, default: 'text' },
  placeholder: { type: String, default: '' },
  error: { type: [String, Array], default: '' },
  hint: { type: String, default: '' },
  required: { type: Boolean, default: false },
})

const passwordVisible = ref(false)

const inputType = computed(() =>
  props.type === 'password' && passwordVisible.value
    ? 'text'
    : props.type,
)

// id unik agar <label for> terhubung ke <input>
const id = `input-${Math.random().toString(36).slice(2, 9)}`
</script>

<template>
  <div class="field">
    <label v-if="label" :for="id" class="field-label">
      {{ label }} <span v-if="required" class="wajib">*</span>
    </label>

    <textarea
      v-if="type === 'textarea'"
      :id="id"
      v-model="model"
      class="field-control"
      :class="{ invalid: error }"
      :placeholder="placeholder"
      rows="3"
    ></textarea>

    <div v-else class="input-wrapper">
      <input
        :id="id"
        v-model="model"
        class="field-control"
        :class="{ invalid: error, 'has-toggle': type === 'password' }"
        :type="inputType"
        :placeholder="placeholder"
        :required="required"
      />

      <button
        v-if="type === 'password'"
        type="button"
        class="password-toggle"
        :aria-label="passwordVisible ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'"
        :title="passwordVisible ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'"
        @click="passwordVisible = !passwordVisible"
      >
        <AppIcon
          :name="passwordVisible ? 'eye-off' : 'eye'"
          :size="18"
        />
      </button>
    </div>

    <small v-if="error" class="field-error">
      {{ Array.isArray(error) ? error[0] : error }}
    </small>
    <small v-else-if="hint" class="field-hint">{{ hint }}</small>
  </div>
</template>

<style scoped>
.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field-label {
  font-weight: 600;
  font-size: var(--font-size-sm);
}

.wajib {
  color: var(--color-danger);
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.field-control {
  width: 100%;
  min-height: 40px;
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  color: var(--color-text);
  outline: none;
  transition:
    border-color 0.15s,
    box-shadow 0.15s;
}

.field-control:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px var(--color-primary-soft);
}

.field-control.invalid {
  border-color: var(--color-danger);
}

.field-control.has-toggle {
  padding-right: 44px;
}

.password-toggle {
  position: absolute;
  right: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4px;
  border: none;
  background: transparent;
  color: var(--color-text-muted);
  cursor: pointer;
}

.password-toggle:hover {
  color: var(--color-primary);
}

.field-error {
  color: var(--color-danger);
}

.field-hint {
  color: var(--color-text-muted);
}
</style>
