import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Icon } from '@/components/ui/Icon'

type Variant = 'primary' | 'secondary' | 'accent' | 'ghost' | 'danger'
type Size = 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  icon?: ReactNode
  loading?: boolean
  block?: boolean
}

const sizeClass: Record<Size, string> = {
  sm: 'btn--sm',
  md: '',
  lg: 'btn--lg',
}

export function Button({
  variant = 'primary',
  size = 'md',
  icon,
  loading,
  block,
  children,
  className,
  disabled,
  ...props
}: ButtonProps) {
  const classes = ['btn', `btn--${variant}`, sizeClass[size], block ? 'btn--block' : '', className]
    .filter(Boolean)
    .join(' ')

  return (
    <button type="button" className={classes} disabled={disabled || loading} {...props}>
      {loading ? (
        <span className="btn__spinner">
          <Icon name="refresh" size={18} />
        </span>
      ) : (
        icon
      )}
      {children}
    </button>
  )
}
