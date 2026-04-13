import { NavLink, Outlet } from 'react-router-dom'

const navClass = ({ isActive }: { isActive: boolean }): string =>
  [
    'rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600',
    isActive
      ? 'bg-brand-500 text-white shadow-sm'
      : 'text-ink-700 hover:bg-sand-100',
  ].join(' ')

export const AppShell = () => {
  return (
    <div className="flex min-h-dvh flex-col bg-sand-50">
      <header className="sticky top-0 z-20 border-b border-sand-200 bg-sand-50/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-left">
            <p className="text-xs font-medium uppercase tracking-wide text-brand-700">
              育知AI
            </p>
            <h1 className="text-lg font-semibold text-ink-900">
              育儿不靠猜，靠育知AI
            </h1>
          </div>
          <nav
            className="flex flex-wrap gap-2"
            aria-label="主导航"
          >
            <NavLink className={navClass} to="/" end>
              首页
            </NavLink>
            <NavLink className={navClass} to="/record">
              记录
            </NavLink>
            <NavLink className={navClass} to="/baby">
              档案
            </NavLink>
            <NavLink className={navClass} to="/reports">
              报告
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6">
        <Outlet />
      </main>

      <footer className="border-t border-sand-200 bg-sand-100/80">
        <div className="mx-auto max-w-3xl px-4 py-4 text-center text-xs text-ink-700/80">
          <p>
            非医疗建议；紧急情况请立即就医。数据仅保存在本机浏览器。
          </p>
        </div>
      </footer>
    </div>
  )
}
