import type { Card } from '@/lib/types'
import { shallowRef } from 'vue'

// One shared tooltip for the whole app, rendered by CardTooltip.vue.
const active = shallowRef<{ card: Card; anchor: HTMLElement } | null>(null)

export function useCardTooltip() {
  return {
    active,
    show(card: Card, anchor: HTMLElement) {
      active.value = { card, anchor }
    },
    hide() {
      active.value = null
    },
  }
}
