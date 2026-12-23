/** What a deck is aiming for, on top of its cards. "Good" is the default, so it isn't stored. */
export type Priority = 'core' | 'good' | 'optional'

export interface Plan {
  /** By card title (without "+") or relic name. */
  priorities: Record<string, Priority>
  /** Cards that can take the place of another card, by title without "+". */
  alternatives: Record<string, string[]>
  note: string
}

export const PRIORITIES: Priority[] = ['core', 'good', 'optional']
export const PRIORITY_LABELS: Record<Priority, string> = {
  core: 'Core',
  good: 'Good',
  optional: 'Optional',
}
export const MAX_ALTERNATIVES = 2
export const MAX_NOTE = 280

export const emptyPlan = (): Plan => ({ priorities: {}, alternatives: {}, note: '' })

/** "Bash+" and "Bash" are the same card for a plan. */
export const baseTitle = (title: string) => title.replace(/\+$/, '')

export const priorityOf = (plan: Plan, key: string): Priority =>
  plan.priorities[baseTitle(key)] ?? 'good'

export function setPriority(plan: Plan, key: string, priority: Priority): Plan {
  return { ...plan, priorities: { ...plan.priorities, [baseTitle(key)]: priority } }
}

/** Core, then Optional, then back to Good. */
export function nextPriority(priority: Priority): Priority {
  return priority === 'good' ? 'core' : priority === 'core' ? 'optional' : 'good'
}

export function setAlternatives(plan: Plan, title: string, alternatives: string[]): Plan {
  const key = baseTitle(title)
  const unique = [...new Set(alternatives.map(baseTitle))].filter((t) => t !== key)
  return {
    ...plan,
    alternatives: { ...plan.alternatives, [key]: unique.slice(0, MAX_ALTERNATIVES) },
  }
}

/** Compact form for share links. Leaves out defaults and cards that are no longer in the deck. */
export function packPlan(plan: Plan, keys: string[]) {
  const present = [...new Set(keys.map(baseTitle))]
  const withPriority = (p: Priority) => present.filter((k) => priorityOf(plan, k) === p)
  const core = withPriority('core')
  const optional = withPriority('optional')
  const alternatives = present.flatMap((k) => {
    const list = plan.alternatives[k]
    return list?.length ? [[k, ...list]] : []
  })
  const note = plan.note.trim().slice(0, MAX_NOTE)
  const packed = {
    ...(core.length && { c: core }),
    ...(optional.length && { o: optional }),
    ...(alternatives.length && { a: alternatives }),
    ...(note && { n: note }),
  }
  return Object.keys(packed).length ? packed : undefined
}

const strings = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : []

/** Read a packed plan from a link, which can hold anything. */
export function unpackPlan(value: unknown): Plan {
  let plan = emptyPlan()
  if (typeof value !== 'object' || value === null) return plan
  const { c, o, a, n } = value as Record<string, unknown>
  for (const key of strings(c)) plan = setPriority(plan, key, 'core')
  for (const key of strings(o)) plan = setPriority(plan, key, 'optional')
  for (const item of Array.isArray(a) ? a : []) {
    const [key, ...list] = strings(item)
    if (key) plan = setAlternatives(plan, key, list)
  }
  if (typeof n === 'string') plan.note = n.slice(0, MAX_NOTE)
  return plan
}
