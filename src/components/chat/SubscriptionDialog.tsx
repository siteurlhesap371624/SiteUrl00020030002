import { useEffect, useState } from 'react'
import { Smartphone, CheckCircle2, Trash2 } from 'lucide-react'
import { Dialog } from '@/components/ui/Dialog'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { PrivacyPreferences } from '@/components/legal/PrivacyPreferences'
import { Turnstile } from '@/components/auth/Turnstile'
import { useAuthStore } from '@/lib/store/auth'
import { useUIStore } from '@/lib/store/ui'
import { authApi, subscriptionApi, ApiError, type SubscriptionResponse } from '@/lib/api'
import { config } from '@/lib/config'
import { DELETE_CONFIRM_PHRASE, isDeleteConfirmation } from '@/lib/utils'
import { CONTROLLER } from '@/content/legal/entity'

interface SubscriptionDialogProps {
  open: boolean
  onClose: () => void
}

const features = [
  'Ücretsiz plandan 2 kat daha fazla günlük kullanım hakkı',
  'Her gün çok daha fazla agent görevi çalıştırma',
  'Görsel ve belge eklerinde artırılmış günlük haklar',
  'Birebir e-posta desteği',
]

export function SubscriptionDialog({ open, onClose }: SubscriptionDialogProps) {
  const user = useAuthStore((s) => s.user)
  const isPremium = useAuthStore((s) => s.isPremium)
  const logout = useAuthStore((s) => s.logout)
  const toast = useUIStore((s) => s.toast)
  const [data, setData] = useState<SubscriptionResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [confirmText, setConfirmText] = useState('')
  const [deletePassword, setDeletePassword] = useState('')
  const [deleteTsToken, setDeleteTsToken] = useState<string | null>(null)
  const [deleteTsReset, setDeleteTsReset] = useState(0)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (!open) return
    setLoading(true)
    subscriptionApi
      .status()
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false))
  }, [open])

  return (
    <Dialog open={open} onClose={onClose} title="Plan ve hesap" size="lg">
      <div className="space-y-6">
        <div className="rounded-[var(--radius-lg)] border border-[color:var(--color-border)] bg-[color:var(--color-surface-2)] p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[12px] uppercase tracking-wider text-fg-dim">Mevcut plan</p>
              <p className="mt-1 text-[18px] font-semibold tracking-[-0.01em]">
                {isPremium ? 'Plus' : 'Ücretsiz'}
              </p>
            </div>
            <Badge variant={isPremium ? 'brand' : 'outline'}>{isPremium ? 'Aktif' : 'Ücretsiz'}</Badge>
          </div>
          {!isPremium ? (
            <p className="mt-3 text-[12.5px] text-fg-muted">
              Günlük kullanım hakkınız token bazlıdır ve her gün yenilenir. Plus yalnızca Android uygulaması üzerinden, aylık abonelikle alınır.
            </p>
          ) : (
            <p className="mt-3 text-[12.5px] text-fg-muted">
              Plus hakkınız hesabınızda tanımlı.
              {data?.endDate
                ? ` Abonelik döneminiz ${new Date(data.endDate).toLocaleDateString('tr-TR')} tarihinde ${data.autoRenew ? 'yenilenecek' : 'sona erecek'}.`
                : ''}
            </p>
          )}
        </div>

        {user ? (
          <div className="rounded-[var(--radius-lg)] border border-[color:var(--color-border)] p-5">
            <p className="text-[12px] uppercase tracking-wider text-fg-dim">Hesap</p>
            <p className="mt-2 text-[14px] text-fg">{user.name}</p>
            <p className="text-[12.5px] text-fg-muted">{user.email}</p>
          </div>
        ) : null}

        {!isPremium ? (
          <div className="rounded-[var(--radius-lg)] border border-[color:var(--color-brand)]/30 bg-[linear-gradient(180deg,rgba(16,185,129,0.06),rgba(16,185,129,0))] p-5">
            <h3 className="text-[15.5px] font-semibold tracking-[-0.01em]">
              Plus <span className="ml-1 text-[13px] font-medium text-fg-dim">169,99 TL / ay</span>
            </h3>
            <ul className="mt-3 space-y-1.5">
              {features.map((f) => (
                <li key={f} className="flex items-center gap-2 text-[13.5px] text-fg-muted">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[color:var(--color-brand-hover)]" />
                  {f}
                </li>
              ))}
            </ul>
            <a href={config.playStoreUrl} target="_blank" rel="noreferrer" className="mt-5 block">
              <Button full leftIcon={<Smartphone className="h-4 w-4" />}>
                Android uygulamasında satın al
              </Button>
            </a>
            <p className="mt-2 text-center text-[11.5px] text-fg-dim">
              Web üzerinden ödeme yakında eklenecektir.
            </p>
          </div>
        ) : (
          <div className="rounded-[var(--radius-lg)] border border-[color:var(--color-border)] p-5">
            <p className="text-[13px] text-fg-muted">
              Plus aylık bir aboneliktir; Google Play üzerinden yönetilir ve dilediğiniz an iptal edebilirsiniz. İptal,
              içinde bulunulan dönemin sonuna kadar haklarınızı etkilemez. İade ve şikâyet taleplerinizi Google
              Play’in iade süreci üzerinden veya {CONTROLLER.email} adresine e-posta ile iletebilirsiniz.
            </p>
          </div>
        )}

        {data?.quota ? (
          <div className="text-[12px] text-fg-dim">
            Günlük hakkınızın %{data.quota.percent.overall} kadarı kullanıldı;{' '}
            {new Date(data.quota.resetsAt).toLocaleString('tr-TR', { timeZone: 'Europe/Istanbul' })} tarihinde
            yenilenecek.
          </div>
        ) : loading ? (
          <p className="text-[12px] text-fg-dim">Durum yükleniyor...</p>
        ) : null}

        {user ? <PrivacyPreferences /> : null}

        {user ? (
        <div className="rounded-[var(--radius-lg)] border border-[color:var(--color-danger)]/30 p-5">
          <h3 className="text-[14.5px] font-semibold text-[color:var(--color-danger)]">Tehlikeli alan</h3>
          <p className="mt-1 text-[13px] text-fg-muted">
            Hesabınızı silerseniz tüm konuşma geçmişiniz, kişiselleştirme ayarlarınız ve Sosyal bölüm paylaşımlarınız
            kalıcı olarak silinir; Plus hakkınız bu hesaptan kaldırılır. Kanunen saklamakla yükümlü olduğumuz kayıtlar ile olası uyuşmazlıklarda
            ispat için gereken onay, moderasyon ve silme kayıtları, Gizlilik Politikası’nda belirtilen süreler boyunca
            erişimi kısıtlanarak saklanır. Bu işlem geri alınamaz.
          </p>
          {!deleteOpen ? (
            <Button
              size="sm"
              variant="danger"
              className="mt-4"
              leftIcon={<Trash2 className="h-3.5 w-3.5" />}
              onClick={() => setDeleteOpen(true)}
            >
              Hesabımı sil
            </Button>
          ) : (
            <div className="mt-4 space-y-3">
              <Input
                label='Onaylamak için "HESABIMI SIL" yazın'
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                autoComplete="off"
              />
              <Input
                label="Şifreniz (Google ile giriş yapıyorsanız boş bırakın)"
                type="password"
                value={deletePassword}
                onChange={(e) => setDeletePassword(e.target.value)}
                autoComplete="current-password"
              />
              <Turnstile onToken={setDeleteTsToken} onExpire={() => setDeleteTsToken(null)} resetKey={deleteTsReset} />
              <p className="-mt-1 text-[11.5px] leading-relaxed text-fg-dim">
                Güvenlik için şifrenizi doğrulamanız istenir. Google ile giriş yapan hesaplar şifre yerine yalnızca
                güvenlik doğrulamasını tamamlayabilir.
              </p>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="danger"
                  loading={deleting}
                  disabled={!isDeleteConfirmation(confirmText) || (!deletePassword && !deleteTsToken)}
                  onClick={async () => {
                    setDeleting(true)
                    try {
                      await authApi.deleteAccount(DELETE_CONFIRM_PHRASE, {
                        password: deletePassword || undefined,
                        turnstileToken: deleteTsToken || undefined,
                      })
                      toast('Hesabınız silindi.', { variant: 'success' })
                      await logout()
                      window.location.assign('/')
                    } catch (err) {
                      const msg = err instanceof ApiError ? err.message : 'İşlem başarısız'
                      toast(msg, { variant: 'error' })
                      // Turnstile token was consumed by the attempt.
                      setDeleteTsToken(null)
                      setDeleteTsReset((n) => n + 1)
                    } finally {
                      setDeleting(false)
                    }
                  }}
                >
                  Kalıcı olarak sil
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setDeleteOpen(false)}>
                  Vazgeç
                </Button>
              </div>
            </div>
          )}
        </div>
        ) : null}
      </div>
    </Dialog>
  )
}
