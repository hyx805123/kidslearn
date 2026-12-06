import type { ReactNode } from 'react'

interface PageHeaderProps {
  kicker?: string
  title: string
  description?: string
  children?: ReactNode
}

export function PageHeader({ kicker, title, description, children }: PageHeaderProps) {
  return (
    <header className="page-head">
      <div>
        {kicker && <p className="page-kicker">{kicker}</p>}
        <h1 className="page-title">{title}</h1>
        {description && <p className="page-sub">{description}</p>}
      </div>
      {children && <div className="page-head__side">{children}</div>}
    </header>
  )
}
