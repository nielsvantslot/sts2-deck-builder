<script setup lang="ts">
import { useCardTooltip } from '@/composables/useCardTooltip'
import { getCreatedCards, getEffects } from '@/lib/effects'
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

const GAP = 12
const MARGIN = 8

const { active, hide } = useCardTooltip()
const route = useRoute()
const el = ref<HTMLElement | null>(null)
const position = ref({ left: '0px', top: '0px' })

const card = computed(() => active.value?.card ?? null)
const effects = computed(() => (card.value ? getEffects(card.value) : []))
const created = computed(() => (card.value ? getCreatedCards(card.value) : []))

watch(active, async (now) => {
  if (!now) return
  await nextTick()
  if (!el.value) return
  const a = now.anchor.getBoundingClientRect()
  const { offsetWidth: w, offsetHeight: h } = el.value

  let left = a.right + GAP
  let top = a.top
  if (left + w > window.innerWidth - MARGIN) left = a.left - GAP - w
  if (left < MARGIN) {
    // No room on either side (phones): go below the card, or above it.
    left = a.left + a.width / 2 - w / 2
    top = a.bottom + GAP + h > window.innerHeight ? a.top - GAP - h : a.bottom + GAP
  }
  const clamp = (v: number, max: number) => Math.max(MARGIN, Math.min(v, max - MARGIN))
  position.value = {
    left: `${clamp(left, window.innerWidth - w)}px`,
    top: `${clamp(top, window.innerHeight - h)}px`,
  }
})

watch(() => route.fullPath, hide)

function onPointerDown(e: PointerEvent) {
  if (!active.value?.anchor.contains(e.target as Node)) hide()
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') hide()
}

onMounted(() => {
  window.addEventListener('scroll', hide, { passive: true })
  window.addEventListener('pointerdown', onPointerDown)
  window.addEventListener('keydown', onKeydown)
})
onUnmounted(() => {
  window.removeEventListener('scroll', hide)
  window.removeEventListener('pointerdown', onPointerDown)
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <div v-if="card" ref="el" class="tip" role="tooltip" :style="position">
    <div class="tip-row tip-row--rules">
      <strong class="tip-title">{{ card.title }}</strong>
      <span class="tip-text">{{ card.description }}</span>
    </div>
    <div v-for="e in effects" :key="e.name" class="tip-row">
      <strong class="tip-name">{{ e.name }}</strong>
      <span class="tip-text">{{ e.description }}</span>
    </div>
    <div v-for="c in created" :key="c.title" class="tip-row tip-row--card">
      <strong class="tip-name">
        {{ c.title }}
        <span class="tip-meta">
          {{ c.type }}<template v-if="c.energyCost">, {{ c.energyCost }} Energy</template>
        </span>
      </strong>
      <span class="tip-text">{{ c.description }}</span>
    </div>
  </div>
</template>

<style scoped>
.tip {
  position: fixed;
  z-index: 200;
  width: min(270px, calc(100vw - 16px));
  max-height: calc(100vh - 16px);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  padding: 0.8rem 0.9rem;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 12px;
  background: rgba(14, 12, 20, 0.97);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.6);
  pointer-events: none;
}

.tip-row {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  font-size: 0.8rem;
  line-height: 1.4;
}

.tip-row--rules {
  font-size: 0.9rem;
}

.tip-title {
  color: #fff;
}

.tip-row--card {
  padding: 0.5rem 0.6rem;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.06);
}

.tip-name {
  color: #f0c75e;
}

.tip-meta {
  margin-left: 0.25rem;
  font-weight: 400;
  color: rgba(240, 230, 210, 0.65);
}

.tip-text {
  color: #e6dfd0;
}
</style>
