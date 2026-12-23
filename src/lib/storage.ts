// Storage can throw (private mode, blocked, full). Losing a save is better than a broken page.
export function attempt<T>(action: () => T, fallback: T): T {
  try {
    return action()
  } catch {
    return fallback
  }
}

export function newId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

/**
 * A list of things in localStorage, one key each, so two open tabs can't overwrite each other's
 * list. `parse` returns null for anything it can't read.
 */
export function createStore<T extends { updatedAt: number }>(
  prefix: string,
  parse: (id: string, value: unknown) => T | null,
) {
  const read = (id: string, value: string | null) =>
    attempt(() => parse(id, JSON.parse(value ?? 'null')), null)

  return {
    get: (id: string) => attempt(() => read(id, localStorage.getItem(prefix + id)), null),

    /** Most recently changed first. */
    list: () =>
      attempt(() => {
        const items: T[] = []
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i)
          if (!key?.startsWith(prefix)) continue
          const item = read(key.slice(prefix.length), localStorage.getItem(key))
          if (item) items.push(item)
        }
        return items.sort((a, b) => b.updatedAt - a.updatedAt)
      }, []),

    /** Returns false if the browser refused to store it. */
    set: (id: string, value: object) =>
      attempt(() => {
        localStorage.setItem(prefix + id, JSON.stringify({ ...value, updatedAt: Date.now() }))
        return true
      }, false),

    remove: (id: string) => attempt(() => localStorage.removeItem(prefix + id), undefined),
  }
}
