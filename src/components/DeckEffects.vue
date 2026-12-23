<script setup lang="ts">
import { countEffects, describeEffect } from '@/lib/effects'
import type { Card } from '@/lib/types'
import { computed } from 'vue'

const props = defineProps<{ entries: { card: Card; count: number }[] }>()

const effects = computed(() => countEffects(props.entries))
</script>

<template>
  <ul class="effects">
    <li v-for="e in effects" :key="e.name" class="effect" :title="describeEffect(e.name)">
      {{ e.name }} <span class="effect-count">{{ e.count }}</span>
    </li>
  </ul>
</template>

<style scoped>
.effects {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.effect {
  padding: 0.2rem 0.55rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.04);
  color: var(--color-text-muted, #b8b2c4);
  font-size: 0.75rem;
  cursor: help;
}

.effect-count {
  margin-left: 0.15rem;
  font-weight: 700;
  color: #f0e6d2;
}
</style>
