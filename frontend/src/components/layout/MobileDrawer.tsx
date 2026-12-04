import { useEffect, useRef } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { LogOut, MapPin, UserRound, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/contexts/AuthContext'
import { NAV_ITEMS } from './navigation'

interface MobileDrawerProps {
  open: boolean
  onClose: () => void
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export function MobileDrawer({ open, onClose }: MobileDrawerProps) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key !== 'Tab') return

      const nodes = panelRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])'
      )
      if (!nodes || nodes.length === 0) return

      const list = Array.from(nodes)
      const first = list[0]
      const last = list[list.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
      previous?.focus()
    }
  }, [open, onClose])

  if (!open) return null

  const handleLogout = async () => {
    await logout()
    onClose()
    navigate('/')
  }

  const isResultsActive =
    location.pathname === '/analyses' || location.pathname === '/results'

  return (
    <div className="lg:hidden">
      <button
        type="button"
        className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-sm"
        aria-label="Fechar menu"
        onClick={onClose}
      />

      <div
        ref={panelRef}
        id="mobile-navigation"
        role="dialog"
        aria-modal="true"
        aria-label="Menu de navegação"
        className="fixed inset-y-0 right-0 z-50 flex w-[min(20rem,88vw)] flex-col overflow-y-auto border-l border-line bg-surface p-5 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="flex items-center gap-2.5"
            onClick={onClose}
            aria-label="GeoRural — página inicial"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <MapPin className="h-5 w-5" strokeWidth={2.2} />
            </span>
            <span className="text-lg font-extrabold tracking-tight text-ink">
              GeoRural
            </span>
          </Link>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line text-ink-soft transition-colors hover:bg-secondary"
            aria-label="Fechar menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="mt-8 flex flex-col gap-1" aria-label="Navegação principal">
          {NAV_ITEMS.map((item) => {
            const active =
              item.to === '/analyses'
                ? isResultsActive
                : location.pathname === item.to
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={cn(
                  'rounded-lg px-3 py-3 text-sm font-medium transition-colors',
                  active
                    ? 'bg-sage text-primary-strong'
                    : 'text-ink-soft hover:bg-secondary'
                )}
              >
                {item.label}
              </NavLink>
            )
          })}
        </nav>

        <div className="mt-8 border-t border-line pt-6">
          {user ? (
            <>
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-sm font-bold text-primary-strong">
                  {initials(user.name)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">
                    {user.name}
                  </p>
                  <p className="truncate text-xs text-muted">{user.email}</p>
                </div>
              </div>

              <Link
                to="/profile"
                onClick={onClose}
                className="mt-4 flex items-center gap-2 rounded-lg px-3 py-3 text-sm font-medium text-ink-soft transition-colors hover:bg-secondary"
              >
                <UserRound className="h-4 w-4" />
                Perfil
              </Link>
              <button
                type="button"
                onClick={() => {
                  void handleLogout()
                }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-3 text-left text-sm font-medium text-destructive transition-colors hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" />
                Sair
              </button>
            </>
          ) : (
            <div className="flex flex-col gap-2">
              <Link
                to="/login"
                onClick={onClose}
                className="rounded-lg border border-line px-4 py-3 text-center text-sm font-medium text-ink-soft transition-colors hover:bg-secondary"
              >
                Entrar
              </Link>
              <Link
                to="/register"
                onClick={onClose}
                className="rounded-lg bg-primary px-4 py-3 text-center text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-strong"
              >
                Criar conta
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
