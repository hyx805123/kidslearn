/**
 * 轻量的“看过/学过”记录。
 * 只记录集合，不写 IndexedDB，避免孩子每点一个卡片就产生一条学习记录。
 */

const PREFIX = 'kidslearn:viewed:'

function canUseStorage() {
  try {
    return typeof window !== 'undefined' && !!window.localStorage
  } catch {
    return false
  }
}

export function markViewed(kind: string, id: string) {
  if (!canUseStorage()) return
  const ids = viewedIds(kind)
  if (ids.includes(id)) return
  ids.push(id)
  window.localStorage.setItem(PREFIX + kind, JSON.stringify(ids))
}

export function viewedIds(kind: string): string[] {
  if (!canUseStorage()) return []
  try {
    const raw = window.localStorage.getItem(PREFIX + kind)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : []
  } catch {
    return []
  }
}

export function viewedCount(kind: string): number {
  return viewedIds(kind).length
}
