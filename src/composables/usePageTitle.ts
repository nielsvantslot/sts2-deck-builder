import { watchEffect } from 'vue'

const SITE = 'STS2 Deck Builder'

export function usePageTitle(title: () => string): void {
  watchEffect(() => {
    const page = title()
    document.title = page ? `${page} | ${SITE}` : SITE
  })
}
