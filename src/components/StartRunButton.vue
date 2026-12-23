<script setup lang="ts">
import type { EncodedDeck } from '@/lib/deck-code'
import { startRun } from '@/lib/runs'
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const props = defineProps<{ character: string; target: EncodedDeck }>()
const router = useRouter()
const failed = ref(false)

function start() {
  const id = startRun(props.character, props.target)
  if (id) router.push({ name: 'run', params: { runId: id } })
  else failed.value = true
}
</script>

<template>
  <button type="button" class="start-run" @click="start">Start run</button>
  <span v-if="failed" role="alert" class="start-run-failed">
    This browser blocks saving, so runs don't work here.
  </span>
</template>

<style scoped>
.start-run {
  min-height: 2.5rem;
  padding: 0 1.2rem;
  border: 1px solid #8a63e8;
  border-radius: var(--radius-pill);
  background: transparent;
  color: var(--color-text);
  font: inherit;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
}

.start-run:hover {
  background: var(--color-accent-soft);
}

.start-run-failed {
  font-size: 0.8rem;
  color: #fb7185;
}
</style>
