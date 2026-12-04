import { useCallback, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { MapPin, Menu } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/contexts/AuthContext'
import { UserMenu } from '@/components/UserMenu'
import { MobileDrawer } from './MobileDrawer'
import { NAV_ITEMS } from './navigation'

export function AppHeader() {
  const { user } = useAuth()
  const location = useLocation()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const closeDrawer = useCallback(() => setDrawerOpen(false), [])

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-surface/90 backdrop-blur supports-[backdrop-filter]:bg-surface/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="flex items-center gap-2.5"
          aria-label="GeoRural — página inicial"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
            <MapPin className="h-5 w-5" strokeWidth={2.2} />
          </span>
          <span className="text-lg font-extrabold tracking-tight text-ink">
            GeoRural
          </span>
        </Link>

        <div className="hidden items-center gap-3 lg:flex">
          <nav
            className="flex items-center gap-1"
            aria-label="Navegação principal"
          >
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'rounded-full px-3.5 py-2 text-sm font-medium transition-colors',
                    isActive ||
                      (item.to === '/analyses' &&
                        location.pathname === '/results')
                      ? 'bg-sage text-primary-strong'
                      : 'text-muted hover:bg-secondary hover:text-ink'
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="ml-1 flex items-center gap-2 border-l border-line pl-3">
            {user ? (
              <UserMenu />
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-full px-3.5 py-2 text-sm font-medium text-muted transition-colors hover:bg-secondary hover:text-ink"
                >
                  Entrar
                </Link>
                <Link
                  to="/register"
                  className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-strong"
                >
                  Criar conta
                </Link>
              </>
            )}
          </div>
        </div>

        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line text-ink-soft transition-colors hover:bg-secondary lg:hidden"
          onClick={() => setDrawerOpen(true)}
          aria-label="Abrir menu"
          aria-expanded={drawerOpen}
          aria-controls="mobile-navigation"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>
    </header>
    <MobileDrawer open={drawerOpen} onClose={closeDrawer} />
    </>
  )
}
