import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Plus,
  MessageSquare,
  Trash2,
  LogIn,
  Settings,
  Info,
  LogOut,
  ChevronsLeft,
  Pencil,
  Search,
} from 'lucide-react'
import { Logo } from '@/components/ui/Logo'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { useChatStore } from '@/lib/store/chat'
import { useAuthStore } from '@/lib/store/auth'
import { useUIStore } from '@/lib/store/ui'
import { cn, getInitials } from '@/lib/utils'

interface SidebarProps {
  onOpenSettings: () => void
  onOpenSubscription: () => void
  onOpenModelInfo: () => void
}

interface ChatGroup<T> {
  label: string
  items: T[]
}

function groupByDate<T extends { updated_at?: string }>(items: T[]): ChatGroup<T>[] {
  const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
  const today = startOfDay(new Date())
  const day = 24 * 60 * 60 * 1000
  const buckets: ChatGroup<T>[] = [
    { label: 'Bugün', items: [] },
    { label: 'Dün', items: [] },
    { label: 'Son 7 gün', items: [] },
    { label: 'Daha eski', items: [] },
  ]
  for (const item of items) {
    const t = item.updated_at ? Date.parse(item.updated_at) : NaN
    if (!Number.isFinite(t)) {
      buckets[3].items.push(item)
      continue
    }
    const diff = today - startOfDay(new Date(t))
    if (diff <= 0) buckets[0].items.push(item)
    else if (diff <= day) buckets[1].items.push(item)
    else if (diff <= 7 * day) buckets[2].items.push(item)
    else buckets[3].items.push(item)
  }
  return buckets.filter((b) => b.items.length > 0)
}

export function Sidebar({ onOpenSettings, onOpenSubscription, onOpenModelInfo }: SidebarProps) {
  const chats = useChatStore((s) => s.chats)
  const guestChats = useChatStore((s) => s.guestChats)
  const activeChatId = useChatStore((s) => s.activeChatId)
  const guestActiveId = useChatStore((s) => s.guestActiveId)
  const selectChat = useChatStore((s) => s.selectChat)
  const selectGuest = useChatStore((s) => s.selectGuestChat)
  const createNew = useChatStore((s) => s.createNew)
  const createGuest = useChatStore((s) => s.createGuestChat)
  const removeChat = useChatStore((s) => s.removeChat)
  const removeGuest = useChatStore((s) => s.removeGuestChat)
  const renameChat = useChatStore((s) => s.renameChat)
  const user = useAuthStore((s) => s.user)
  const isPremium = useAuthStore((s) => s.isPremium)
  const logout = useAuthStore((s) => s.logout)
  const toast = useUIStore((s) => s.toast)
  const closeSidebar = useUIStore((s) => s.setSidebarOpen)

  const [renamingId, setRenamingId] = useState<number | null>(null)
  const [renameValue, setRenameValue] = useState('')
  const [query, setQuery] = useState('')

  const handleNew = () => {
    if (user) createNew()
    else createGuest()
    closeSidebar(false)
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Bu sohbeti silmek istediğinizden emin misiniz?')) return
    try {
      await removeChat(id)
      toast('Sohbet silindi', { variant: 'success' })
    } catch {
      toast('Silme işlemi başarısız', { variant: 'error' })
    }
  }

  const handleRename = async (id: number) => {
    const t = renameValue.trim()
    if (!t) {
      setRenamingId(null)
      return
    }
    try {
      await renameChat(id, t)
      toast('Sohbet yeniden adlandırıldı', { variant: 'success' })
    } catch {
      toast('İşlem başarısız', { variant: 'error' })
    } finally {
      setRenamingId(null)
    }
  }

  const q = query.trim().toLocaleLowerCase('tr')
  const filteredChats = useMemo(
    () => (q ? chats.filter((c) => (c.title || '').toLocaleLowerCase('tr').includes(q)) : chats),
    [chats, q],
  )
  const filteredGuest = useMemo(
    () => (q ? guestChats.filter((c) => (c.title || '').toLocaleLowerCase('tr').includes(q)) : guestChats),
    [guestChats, q],
  )
  const chatGroups = useMemo(() => groupByDate(filteredChats), [filteredChats])
  const hasAny = user ? chats.length > 0 : guestChats.length > 0

  return (
    <div className="flex h-full w-full flex-col bg-[color:var(--color-bg-elevated)]">
      <div className="flex items-center justify-between px-4 pt-4 pb-3">
        <Link to="/" className="flex items-center gap-2.5">
          <Logo size={22} />
        </Link>
        <button
          type="button"
          onClick={() => closeSidebar(false)}
          className="md:hidden inline-flex h-8 w-8 items-center justify-center rounded-full text-fg-muted hover:text-fg hover:bg-white/[0.05]"
          aria-label="Yan paneli kapat"
        >
          <ChevronsLeft className="h-4 w-4" />
        </button>
      </div>

      <div className="px-3">
        <button
          type="button"
          onClick={handleNew}
          className="flex w-full items-center justify-center gap-2 rounded-full border border-white/[0.09] bg-white/[0.04] py-2.5 text-[13.5px] font-medium text-fg transition-all hover:border-white/[0.14] hover:bg-white/[0.07]"
        >
          <Plus className="h-4 w-4 text-[color:var(--color-brand-hover)]" />
          Yeni sohbet
        </button>
      </div>

      {hasAny ? (
        <div className="px-3 pt-3">
          <label className="flex items-center gap-2 rounded-full border border-white/[0.07] bg-white/[0.03] px-3 py-2 transition-colors focus-within:border-white/[0.14]">
            <Search className="h-3.5 w-3.5 shrink-0 text-fg-dim" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Sohbetlerde ara"
              aria-label="Sohbetlerde ara"
              className="min-w-0 flex-1 bg-transparent text-[13px] text-fg outline-none placeholder:text-fg-dim"
            />
          </label>
        </div>
      ) : null}

      <div className="mt-4 flex-1 min-h-0 overflow-y-auto no-scrollbar px-2 pb-3">
        {!user ? (
          filteredGuest.length === 0 ? (
            <EmptyHint message={q ? 'Aramanızla eşleşen sohbet yok.' : 'Henüz sohbetiniz yok. İlk mesajınızı gönderin.'} />
          ) : (
            <ul className="space-y-0.5">
              {filteredGuest.map((c) => (
                <li key={c.id}>
                  <SidebarItem
                    label={c.title}
                    active={guestActiveId === c.id}
                    onClick={() => {
                      selectGuest(c.id)
                      closeSidebar(false)
                    }}
                    onDelete={() => removeGuest(c.id)}
                  />
                </li>
              ))}
            </ul>
          )
        ) : filteredChats.length === 0 ? (
          <EmptyHint message={q ? 'Aramanızla eşleşen sohbet yok.' : 'Henüz sohbetiniz yok. İlk mesajınızı gönderin.'} />
        ) : (
          chatGroups.map((group) => (
            <div key={group.label} className="mb-4 last:mb-0">
              <p className="px-2.5 pb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-fg-dim">
                {group.label}
              </p>
              <ul className="space-y-0.5">
                {group.items.map((c) => (
                  <li key={c.id}>
                    <SidebarItem
                      label={c.title}
                      active={activeChatId === c.id}
                      renaming={renamingId === c.id}
                      renameValue={renameValue}
                      onChangeRename={setRenameValue}
                      onClick={() => {
                        if (renamingId === c.id) return
                        void selectChat(c.id)
                        closeSidebar(false)
                      }}
                      onRename={() => {
                        setRenamingId(c.id)
                        setRenameValue(c.title)
                      }}
                      onConfirmRename={() => handleRename(c.id)}
                      onDelete={() => handleDelete(c.id)}
                    />
                  </li>
                ))}
              </ul>
            </div>
          ))
        )}
      </div>

      <div className="px-3 pb-2">
        <div className="space-y-0.5 rounded-[20px] border border-white/[0.06] bg-white/[0.02] p-1.5">
          <SidebarButton icon={<Info className="h-4 w-4" />} onClick={onOpenModelInfo} label="Model bilgisi" />
          <SidebarButton icon={<Settings className="h-4 w-4" />} onClick={onOpenSettings} label="Kişiselleştirme" />
        </div>
      </div>

      <div className="px-3 pb-3">
        {user ? (
          <div className="flex items-center gap-3 rounded-[20px] border border-white/[0.06] bg-white/[0.02] p-2.5">
            <button
              type="button"
              onClick={onOpenSubscription}
              aria-label="Plan ve hesap ayarlarını aç"
              title="Plan ve hesap"
              className="flex min-w-0 flex-1 items-center gap-3 rounded-[14px] text-left transition-opacity hover:opacity-90"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[color:var(--color-brand)]/15 text-[color:var(--color-brand-hover)] text-[13px] font-medium">
                {getInitials(user.name)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-medium text-fg">{user.name || user.email}</span>
                <Badge variant={isPremium ? 'brand' : 'outline'} className="!text-[10px] !py-0 !px-1.5">
                  {isPremium ? 'Plus' : 'Ücretsiz'}
                </Badge>
              </span>
            </button>
            <button
              type="button"
              onClick={() => void logout()}
              aria-label="Çıkış"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-fg-muted hover:text-fg hover:bg-white/[0.05]"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <Link to="/giris">
            <Button full variant="primary" leftIcon={<LogIn className="h-4 w-4" />}>
              Giriş yap
            </Button>
          </Link>
        )}
      </div>
    </div>
  )
}

interface SidebarItemProps {
  label: string
  active?: boolean
  renaming?: boolean
  renameValue?: string
  onChangeRename?: (v: string) => void
  onClick: () => void
  onDelete: () => void
  onRename?: () => void
  onConfirmRename?: () => void
}

function SidebarItem({
  label,
  active,
  renaming,
  renameValue,
  onChangeRename,
  onClick,
  onDelete,
  onRename,
  onConfirmRename,
}: SidebarItemProps) {
  return (
    <div
      className={cn(
        'group flex items-center gap-2 rounded-xl px-2.5 py-2 transition-colors',
        active ? 'bg-white/[0.07] text-fg' : 'text-fg-muted hover:bg-white/[0.04] hover:text-fg',
      )}
    >
      <MessageSquare className={cn('h-3.5 w-3.5 shrink-0', active ? 'text-[color:var(--color-brand-hover)]' : 'text-fg-dim')} />
      {renaming ? (
        <input
          autoFocus
          value={renameValue ?? ''}
          onChange={(e) => onChangeRename?.(e.target.value)}
          onBlur={onConfirmRename}
          onKeyDown={(e) => {
            if (e.key === 'Enter') onConfirmRename?.()
            if (e.key === 'Escape') onConfirmRename?.()
          }}
          className="flex-1 min-w-0 rounded-md bg-white/[0.06] px-1.5 py-0.5 text-[13px] text-fg outline-none"
        />
      ) : (
        <button
          type="button"
          onClick={onClick}
          className="flex-1 min-w-0 text-left text-[13px] truncate"
          title={label}
        >
          {label}
        </button>
      )}
      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 [@media(hover:none)]:opacity-100 transition-opacity">
        {onRename && !renaming ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onRename()
            }}
            aria-label="Yeniden adlandır"
            className="inline-flex h-6 w-6 items-center justify-center rounded-full text-fg-dim hover:text-fg hover:bg-white/[0.06]"
          >
            <Pencil className="h-3 w-3" />
          </button>
        ) : null}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onDelete()
          }}
          aria-label="Sohbeti sil"
          className="inline-flex h-6 w-6 items-center justify-center rounded-full text-fg-dim hover:text-[color:var(--color-danger)] hover:bg-white/[0.06]"
        >
          <Trash2 className="h-3 w-3" />
        </button>
      </div>
    </div>
  )
}

function SidebarButton({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-2.5 rounded-[14px] px-2.5 py-2 text-[13px] text-fg-muted hover:bg-white/[0.05] hover:text-fg transition-colors"
    >
      <span className="text-fg-dim">{icon}</span>
      {label}
    </button>
  )
}

function EmptyHint({ message }: { message: string }) {
  return <p className="px-2 py-8 text-center text-[12.5px] leading-relaxed text-fg-dim">{message}</p>
}
