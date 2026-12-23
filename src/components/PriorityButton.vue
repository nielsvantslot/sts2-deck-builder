<script setup lang="ts">
import { PRIORITY_LABELS, type Priority, nextPriority } from '@/lib/plan'

defineProps<{ name: string; priority: Priority }>()
const emit = defineEmits<{ change: [priority: Priority] }>()
</script>

<template>
  <button
    type="button"
    class="priority"
    :class="priority"
    :aria-label="`${name}: ${PRIORITY_LABELS[priority]}. Change to ${PRIORITY_LABELS[nextPriority(priority)]}`"
    title="Change priority"
    @click="emit('change', nextPriority(priority))"
  >
    {{ PRIORITY_LABELS[priority] }}
  </button>
</template>

<style scoped>
.priority {
  min-height: 1.6rem;
  padding: 0 0.6rem;
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: var(--radius-pill);
  background: transparent;
  color: var(--color-text-muted);
  font: inherit;
  font-size: 0.7rem;
  font-weight: 600;
  cursor: pointer;
}

.priority.core {
  border-color: #f0c75e;
  color: #f0c75e;
}

.priority.optional {
  border-style: dashed;
}

@media (hover: none) {
  .priority {
    min-height: 2.25rem;
    padding: 0 0.8rem;
  }
}
</style>
