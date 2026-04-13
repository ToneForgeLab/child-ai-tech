import type { ReactNode } from 'react'

type CardProps = {
  title?: string
  subtitle?: string
  children: ReactNode
  className?: string
}

export const Card = ({ title, subtitle, children, className = '' }: CardProps) => {
  return (
    <section
      className={`rounded-2xl border border-sand-200 bg-white p-4 shadow-sm ${className}`}
    >
      {(title || subtitle) && (
        <header className="mb-3">
          {title && (
            <h2 className="text-base font-semibold text-ink-900">{title}</h2>
          )}
          {subtitle && (
            <p className="mt-1 text-sm text-ink-700/80">{subtitle}</p>
          )}
        </header>
      )}
      {children}
    </section>
  )
}
