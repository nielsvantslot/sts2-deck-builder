import { shallowRef } from 'vue'

/** A card, or anything else with rules text to explain. */
export interface TooltipItem {
  title: string
  description: string
}

// One shared tooltip for the whole app, rendered by CardTooltip.vue.
const active = shallowRef<{ item: TooltipItem; anchor: HTMLElement } | null>(null)

export function useCardTooltip() {
  return {
    active,
    show(item: TooltipItem, anchor: HTMLElement) {
      active.value = { item, anchor }
    },
    hide() {
      active.value = null
    },
  }
}
