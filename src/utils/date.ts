/** 使用本地时区的 YYYY-MM-DD，避免 toISOString() 在凌晨出现日期偏移 */
export function todayKey(date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/** 两个 YYYY-MM-DD 之间相差的天数（b - a） */
export function daysBetween(a: string, b: string): number {
  const start = new Date(`${a}T00:00:00`)
  const end = new Date(`${b}T00:00:00`)
  return Math.round((end.getTime() - start.getTime()) / 86_400_000)
}
