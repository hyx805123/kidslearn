import type { CSSProperties, ReactNode } from 'react'

interface CardProps {
  children: ReactNode
  className?: string
  onClick?: () => void
  style?: CSSProperties
  tape?: boolean
  flat?: boolean
  soft?: boolean
  tint?: boolean
  label?: string
}

export function Card({ children, className, onClick, style, tape, flat, soft, tint, label }: CardProps) {
  const classes = [
    'card',
    flat ? 'card--flat' : '',
    soft ? 'card--soft' : '',
    tint ? 'card--tint' : '',
    tape ? 'card--tape' : '',
    onClick ? 'card--clickable' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  if (onClick) {
    return (
      <button type="button" className={classes} onClick={onClick} style={style} aria-label={label}>
        {children}
      </button>
    )
  }

  return (
    <div className={classes} style={style}>
      {children}
    </div>
  )
}
