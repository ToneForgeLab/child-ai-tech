import { useEffect } from 'react'
import { useAppStore } from '../store/useAppStore'

export const ToastHost = () => {
  const message = useAppStore((s) => s.toast.message)
  const variant = useAppStore((s) => s.toast.variant)
  const clearToast = useAppStore((s) => s.clearToast)

  useEffect(() => {
    if (!message) return
    const t = window.setTimeout(() => clearToast(), 3200)
    return () => window.clearTimeout(t)
  }, [message, clearToast])

  if (!message) return null

  const bg =
    variant === 'error'
      ? 'bg-danger-700 text-white'
      : 'bg-brand-700 text-white'

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4 sm:bottom-8"
      role="status"
      aria-live="polite"
    >
      <div
        className={`pointer-events-auto max-w-md rounded-2xl px-4 py-3 text-sm shadow-lg ${bg}`}
      >
        {message}
      </div>
    </div>
  )
}
