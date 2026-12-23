<script setup lang="ts">
import RelicIcon from '@/components/RelicIcon.vue'
import { useCardTooltip } from '@/composables/useCardTooltip'
import type { Relic } from '@/lib/types'
import { ref } from 'vue'

const props = defineProps<{
  relic: Relic
  selected?: boolean
  /** Why a guide recommends it. */
  reason?: string
}>()

const el = ref<HTMLElement | null>(null)
const tooltip = useCardTooltip()
let openedByFocus = false

function show() {
  openedByFocus = false
  if (el.value)
    tooltip.show({ title: props.relic.name, description: props.relic.description }, el.value)
}

function onLeave(e: PointerEvent) {
  // On touch, keep it open until the next tap or scroll.
  if (e.pointerType !== 'touch') tooltip.hide()
}

function onFocus(e: FocusEvent) {
  if ((e.target as HTMLElement).matches(':focus-visible')) {
    show()
    openedByFocus = true
  }
}

function onBlur() {
  // Leave it open if a tap or hover opened it.
  if (openedByFocus && tooltip.active.value?.anchor === el.value) tooltip.hide()
}
</script>

<template>
  <div
    ref="el"
    class="relic"
    :class="{ selected }"
    @pointerleave="onLeave"
    @focusin="onFocus"
    @focusout="onBlur"
  >
    <div class="relic-body" @pointerenter="show">
      <RelicIcon :relic="relic" />
      <div class="relic-text">
        <strong class="relic-name">{{ relic.name }}</strong>
        <span class="relic-rarity">{{ relic.rarity }}</span>
        <p class="relic-desc">{{ relic.description }}</p>
        <p v-if="reason" class="relic-reason">{{ reason }}</p>
      </div>
    </div>
    <slot />
  </div>
</template>

<style scoped>
.relic {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 0.9rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: rgba(255, 255, 255, 0.02);
}

.relic.selected {
  border-color: var(--color-accent);
}

.relic-body {
  display: flex;
  flex: 1;
  gap: 0.75rem;
  min-width: 0;
}

.relic-text {
  flex: 1;
  min-width: 0;
}

.relic-name {
  margin-right: 0.5rem;
  font-size: 0.95rem;
}

.relic-rarity {
  font-size: 0.75rem;
  color: var(--color-text-dim);
}

.relic-desc {
  margin: 0.15rem 0 0;
  font-size: 0.85rem;
  line-height: 1.45;
  color: var(--color-text-muted);
}

.relic-reason {
  margin: 0.4rem 0 0;
  font-size: 0.85rem;
  line-height: 1.45;
}
</style>
