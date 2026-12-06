import { useEffect, useMemo } from 'react'
import { useLocation } from 'react-router-dom'

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

type Direction = 'up' | 'down' | 'left' | 'right'

function isVisible(element: HTMLElement) {
  if (element.closest('[hidden], [aria-hidden="true"]')) return false
  const rect = element.getBoundingClientRect()
  if (rect.width < 4 || rect.height < 4) return false
  const style = window.getComputedStyle(element)
  return style.display !== 'none' && style.visibility !== 'hidden'
}

function focusables(scope: ParentNode) {
  return Array.from(scope.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR))
    .filter(isVisible)
}

function centerOf(element: HTMLElement) {
  const rect = element.getBoundingClientRect()
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
}

function focusElement(element: HTMLElement) {
  element.focus({ preventScroll: true })
  document.querySelectorAll('.is-tv-focused').forEach((node) => node.classList.remove('is-tv-focused'))
  element.classList.add('is-tv-focused')
  element.addEventListener(
    'blur',
    () => element.classList.remove('is-tv-focused'),
    { once: true },
  )
}

function directionOf(key: string): Direction | null {
  if (key === 'ArrowUp') return 'up'
  if (key === 'ArrowDown') return 'down'
  if (key === 'ArrowLeft') return 'left'
  if (key === 'ArrowRight') return 'right'
  return null
}

function findNext(
  current: HTMLElement | null,
  direction: Direction,
  candidates: HTMLElement[],
) {
  if (candidates.length === 0) return null
  if (!current || !isVisible(current)) return candidates[0]

  const origin = centerOf(current)
  let best: HTMLElement | null = null
  let bestScore = Number.POSITIVE_INFINITY

  for (const candidate of candidates) {
    if (candidate === current) continue
    const point = centerOf(candidate)
    const dx = point.x - origin.x
    const dy = point.y - origin.y

    let primary = 0
    let secondary = 0
    if (direction === 'left') {
      if (dx > -4) continue
      primary = -dx
      secondary = Math.abs(dy)
    } else if (direction === 'right') {
      if (dx < 4) continue
      primary = dx
      secondary = Math.abs(dy)
    } else if (direction === 'up') {
      if (dy > -4) continue
      primary = -dy
      secondary = Math.abs(dx)
    } else {
      if (dy < 4) continue
      primary = dy
      secondary = Math.abs(dx)
    }

    // 允许斜向移动，但不要跳到视觉上完全不在同一行的元素
    if (secondary > primary * 3 + 160) continue

    const score = primary + secondary * 1.6
    if (score < bestScore) {
      bestScore = score
      best = candidate
    }
  }

  return best
}

function detectTvMode() {
  if (typeof window === 'undefined') return false
  if (new URLSearchParams(window.location.search).get('tv') === '1') return true

  const android = /Android/i.test(navigator.userAgent)
  // 720p 电视在 WebView 中可能只有 720–960 CSS 像素宽
  if (window.innerWidth < (android ? 720 : 960)) return false
  if (navigator.maxTouchPoints > 0) return false

  const noHover = window.matchMedia('(hover: none)').matches
  return noHover || android
}

/**
 * 电视遥控器：方向键在可聚焦元素之间做空间移动，确认键触发点击。
 * 仅在电视/无触摸的大屏环境启用，桌面浏览器保持原有滚动行为。
 */
export function useSpatialNavigation() {
  const location = useLocation()
  const tvMode = useMemo(detectTvMode, [])

  useEffect(() => {
    document.documentElement.classList.toggle('is-tv', tvMode)
    return () => document.documentElement.classList.remove('is-tv')
  }, [tvMode])

  useEffect(() => {
    if (!tvMode) return
    const focusFirst = () => {
      const active = document.activeElement
      if (active && active !== document.body) return
      const scope = document.querySelector('[role="dialog"]') ?? document.querySelector('main') ?? document
      const first = focusables(scope)[0]
      if (first) focusElement(first)
    }
    // 懒加载页面可能晚于路由切换完成，补一次焦点
    const early = window.setTimeout(focusFirst, 180)
    const late = window.setTimeout(focusFirst, 700)
    return () => {
      window.clearTimeout(early)
      window.clearTimeout(late)
    }
  }, [tvMode, location.pathname])

  useEffect(() => {
    if (!tvMode) return

    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (target?.isContentEditable) return
      if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return
      if (event.altKey || event.ctrlKey || event.metaKey) return

      const active = document.activeElement as HTMLElement | null

      if (event.key === 'Enter') {
        if (!active || active === document.body) return
        if (active.matches('button, a[href], [role="button"], [tabindex]')) {
          event.preventDefault()
          active.click()
        }
        return
      }

      const direction = directionOf(event.key)
      if (!direction) return

      const scope = document.querySelector('[role="dialog"]') ?? document
      const candidates = focusables(scope)
      const next = findNext(active, direction, candidates)
      if (!next) return

      event.preventDefault()
      focusElement(next)
      next.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' })
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [tvMode])
}
