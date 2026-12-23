<script setup lang="ts">
import PriorityButton from '@/components/PriorityButton.vue'
import RelicIcon from '@/components/RelicIcon.vue'
import { useCardTooltip } from '@/composables/useCardTooltip'
import { type Plan, priorityOf, setPriority } from '@/lib/plan'
import type { Relic } from '@/lib/types'

defineProps<{ relics: Relic[] }>()
const plan = defineModel<Plan>('plan', { required: true })
const emit = defineEmits<{ remove: [relic: Relic] }>()

const tooltip = useCardTooltip()

function show(relic: Relic, e: Event) {
  const { name, description } = relic
  tooltip.show({ title: name, description }, e.currentTarget as HTMLElement)
}

function onLeave(e: PointerEvent) {
  if (e.pointerType !== 'touch') tooltip.hide()
}

function onFocus(relic: Relic, e: FocusEvent) {
  if ((e.target as HTMLElement).matches(':focus-visible')) show(relic, e)
}

function remove(relic: Relic) {
  tooltip.hide()
  emit('remove', relic)
}
</script>

<template>
  <ul v-if="relics.length" class="relics">
    <li v-for="relic in relics" :key="relic.name" class="chip">
      <span class="chip-body" @pointerenter="show(relic, $event)" @pointerleave="onLeave">
        <RelicIcon :relic="relic" />
        {{ relic.name }}
      </span>
      <PriorityButton
        class="chip-priority"
        :name="relic.name"
        :priority="priorityOf(plan, relic.name)"
        @change="plan = setPriority(plan, relic.name, $event)"
      />
      <button
        type="button"
        class="chip-remove"
        :aria-label="`Remove ${relic.name}`"
        @focus="onFocus(relic, $event)"
        @blur="tooltip.hide"
        @click="remove(relic)"
      >
        &times;
      </button>
    </li>
  </ul>
  <p v-else class="none">No relics. Add some under Relics.</p>
</template>

<style scoped>
.relics {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  list-style: none;
}

.chip {
  display: inline-flex;
  align-items: center;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: var(--radius-pill);
  font-size: 0.8rem;
}

.chip-body {
  --relic-size: 26px;
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.2rem 0 0.2rem 0.4rem;
}

.chip-priority {
  margin-left: 0.4rem;
}

.chip-remove {
  align-self: stretch;
  min-width: 1.8rem;
  border: 0;
  border-radius: var(--radius-pill);
  background: none;
  color: var(--color-text-muted);
  font-size: 1rem;
  cursor: pointer;
}

.chip-remove:hover {
  color: #fff;
}

.none {
  margin: 0;
  font-size: 0.8rem;
  color: var(--color-text-dim);
}

@media (hover: none) {
  .chip-body {
    min-height: 2.5rem;
  }

  .chip-remove {
    min-width: 2.5rem;
  }
}
</style>
