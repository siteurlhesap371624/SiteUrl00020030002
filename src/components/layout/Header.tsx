import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Menu, X, MessageSquare, Download, Boxes } from 'lucide-react'
import { Logo } from '@/components/ui/Logo'
import { Button } from '@/components/ui/Button'
import { useAuthStore } from '@/lib/store/auth'
import { config } from '@/lib/config'
import { cn } from '@/lib/utils'

const navItems = [
  { to: '/', label: 'Ana sayfa', end: true },
  { to: '/modeller', label: 'Modeller' },
  { to: '/forum', label: 'Sosyal' },
  { to: '/fiyatlandirma', label: 'Fiyatlandırma' },
  { to: '/hakkimizda', label: 'Hakkımızda' },
  { to: '/iletisim', label: 'İletişim' },
]

export function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const user = useAuthStore((s) => s.user)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 6)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])


  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-4 sm:pt-4">
      <div
        className={cn(
          'container-content flex h-14 items-center justify-between gap-2 rounded-full border px-2.5 transition-all duration-300 sm:gap-4 sm:px-4',
          scrolled
            ? 'border-white/[0.12] bg-black/45 bg-gradient-to-b from-white/[0.07] to-black/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.09),0_14px_44px_-14px_rgba(0,0,0,0.85)] backdrop-blur-2xl'
            : 'border-white/[0.08] bg-white/[0.03] bg-gradient-to-b from-white/[0.06] to-white/[0.015] shadow-[inset_0_1px_0_rgba(255,255,255,0.07)] backdrop-blur-xl',
        )}
      >
        <div className="flex items-center gap-6 min-w-0">
          <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label="Marul AI ana sayfa">
            <Logo size={26} textClassName="whitespace-nowrap" />
          </Link>
          <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'whitespace-nowrap rounded-full px-2.5 xl:px-3 py-1.5 text-[13.5px] transition-colors',
                    isActive
                      ? 'text-fg bg-white/[0.05]'
                      : 'text-fg-muted hover:text-fg hover:bg-white/[0.03]',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <a
            href={config.huggingFaceUrl}
            target="_blank"
            rel="noreferrer"
            title="Yedikule 1.4 model ağırlıkları · Hugging Face"
            aria-label="Hugging Face"
            className="hidden lg:inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] text-fg-muted hover:text-fg hover:bg-white/[0.04] transition-colors"
          >
            <Boxes className="h-3.5 w-3.5" />
            <span className="hidden min-[1120px]:inline">Hugging Face</span>
          </a>
          <a
            href={config.playStoreUrl}
            target="_blank"
            rel="noreferrer"
            title="Mobil uygulama · Google Play"
            aria-label="Mobil uygulama"
            className="hidden md:inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] text-fg-muted hover:text-fg hover:bg-white/[0.04] transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="lg:hidden">Mobil uygulama</span>
          </a>
          {user ? (
            <Link to="/sohbet">
              <Button variant="primary" size="sm" leftIcon={<MessageSquare className="h-4 w-4" />}>
                Sohbete dön
              </Button>
            </Link>
          ) : (
            <>
              <Link to="/giris" className="hidden sm:inline-flex">
                <Button variant="ghost" size="sm">
                  Giriş yap
                </Button>
              </Link>
              <Link to="/kayit">
                <Button variant="primary" size="sm">
                  Ücretsiz başla
                </Button>
              </Link>
            </>
          )}

          <button
            type="button"
            className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-full text-fg-muted hover:text-fg hover:bg-white/[0.05]"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Menüyü kapat' : 'Menüyü aç'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div className="lg:hidden mt-2 rounded-[24px] border border-white/[0.09] bg-black/85 shadow-[0_16px_48px_-16px_rgba(0,0,0,0.85)] backdrop-blur-xl">
          <nav className="flex flex-col px-2 py-2">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'flex items-center justify-between rounded-2xl px-3 py-2.5 text-[14.5px]',
                    isActive
                      ? 'text-fg bg-white/[0.05]'
                      : 'text-fg-muted hover:text-fg hover:bg-white/[0.04]',
                  )
                }
              >
                <span>{item.label}</span>
              </NavLink>
            ))}
            <a
              href={config.playStoreUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between rounded-2xl px-3 py-2.5 text-[14.5px] text-fg-muted"
            >
              <span>Mobil uygulama</span>
              <Download className="h-4 w-4" />
            </a>
            <a
              href={config.huggingFaceUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between rounded-2xl px-3 py-2.5 text-[14.5px] text-fg-muted"
            >
              <span>Hugging Face</span>
              <Boxes className="h-4 w-4" />
            </a>
          </nav>
        </div>
      ) : null}
    </header>
  )
}
