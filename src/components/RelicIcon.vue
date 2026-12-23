<script setup lang="ts">
import { relicIconUrl } from '@/lib/relics'
import type { Relic } from '@/lib/types'
import { ref, watch } from 'vue'

const props = defineProps<{ relic: Relic }>()

const failed = ref(false)
watch(
  () => props.relic.icon,
  () => {
    failed.value = false
  },
)
</script>

<template>
  <span class="relic-icon" aria-hidden="true">
    <img
      v-if="!failed"
      loading="lazy"
      :src="relicIconUrl(relic)"
      alt=""
      @error="failed = true"
    />
    <template v-else>{{ relic.name.charAt(0) }}</template>
  </span>
</template>

<style scoped>
.relic-icon {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: var(--relic-size, 48px);
  height: var(--relic-size, 48px);
  font-weight: 700;
  color: var(--color-text-muted);
}

.relic-icon img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
</style>
