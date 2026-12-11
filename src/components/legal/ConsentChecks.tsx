import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export type ConsentChoice = 'grant' | 'deny' | null

interface ConsentChecksProps {
  terms: boolean
  onTermsChange: (value: boolean) => void
  notice: boolean
  onNoticeChange: (value: boolean) => void
  termsError?: string
  noticeError?: string
  showOptional?: boolean
  training?: ConsentChoice
  onTrainingChange?: (value: ConsentChoice) => void
  special?: ConsentChoice
  onSpecialChange?: (value: ConsentChoice) => void
}

function DocLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <a href={to} target="_blank" rel="noopener noreferrer" className="text-fg underline-offset-2 hover:underline">
      {children}
    </a>
  )
}

const checkboxClass =
  'mt-0.5 h-4 w-4 shrink-0 rounded border border-[color:var(--color-border-strong)] bg-[color:var(--color-surface-2)] accent-[color:var(--color-brand)]'

function ChoiceRow({
  name,
  value,
  onChange,
  label,
}: {
  name: string
  value: ConsentChoice
  onChange: (value: ConsentChoice) => void
  label: ReactNode
}) {
  const option = (choice: Exclude<ConsentChoice, null>, text: string) => (
    <label
      className={cn(
        'flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-sm)] border px-3 py-2 text-[12.5px] transition-colors',
        value === choice
          ? 'border-[color:var(--color-border-bright)] bg-white/[0.06] text-fg'
          : 'border-[color:var(--color-border-strong)] text-fg-muted hover:text-fg',
      )}
    >
      <input
        type="radio"
        name={name}
        className="h-3.5 w-3.5 accent-[color:var(--color-brand)]"
        checked={value === choice}
        onChange={() => onChange(choice)}
      />
      {text}
    </label>
  )
  return (
    <div className="space-y-2 rounded-[var(--radius-md)] border border-[color:var(--color-border)] p-3">
      <p>{label}</p>
      <div className="flex gap-2">
        {option('grant', 'Açık rıza veriyorum')}
        {option('deny', 'Açık rıza vermiyorum')}
      </div>
    </div>
  )
}

export function ConsentChecks({
  terms,
  onTermsChange,
  notice,
  onNoticeChange,
  termsError,
  noticeError,
  showOptional = false,
  training = null,
  onTrainingChange,
  special = null,
  onSpecialChange,
}: ConsentChecksProps) {
  return (
    <div className="space-y-2.5 text-[12.5px] leading-snug text-fg-muted">
      <div className="space-y-2.5 rounded-[18px] border border-white/[0.07] bg-white/[0.02] p-3.5">
        <label className="flex items-start gap-2.5">
          <input
            type="checkbox"
            className={checkboxClass}
            checked={terms}
            onChange={(e) => onTermsChange(e.target.checked)}
            aria-invalid={termsError ? true : undefined}
          />
          <span>
            <DocLink to="/sartlar">Kullanım Koşulları</DocLink>’nı okudum ve kabul ediyorum.
          </span>
        </label>
        {termsError ? <p className="pl-[26px] text-[12px] text-[color:var(--color-danger)]">{termsError}</p> : null}

        <label className="flex items-start gap-2.5">
          <input
            type="checkbox"
            className={checkboxClass}
            checked={notice}
            onChange={(e) => onNoticeChange(e.target.checked)}
            aria-invalid={noticeError ? true : undefined}
          />
          <span>
            <DocLink to="/kvkk">KVKK Aydınlatma Metni</DocLink>’ni ve <DocLink to="/gizlilik">Gizlilik Politikası</DocLink>’nı
            okudum ve anladım.
          </span>
        </label>
        {noticeError ? <p className="pl-[26px] text-[12px] text-[color:var(--color-danger)]">{noticeError}</p> : null}

        <details className="group pl-[26px]">
          <summary className="cursor-pointer text-[11.5px] font-medium text-fg-dim marker:hidden hover:text-fg-muted [&::-webkit-details-marker]:hidden">
            Öne çıkan hükümler ve yaş beyanı
          </summary>
          <p className="mt-1.5 text-[11.5px] leading-relaxed text-fg-dim">
            18 yaşını doldurduğunuzu ya da 13 yaşını doldurmuş olup veli/vasinizin onayına sahip olduğunuzu beyan
            etmiş olursunuz. Yapay zeka yanıtları hatalı olabilir; kullanmadan önce doğrulamanız gerekir. Paylaştığınız
            içerikten siz sorumlusunuz. Plus satın alındığı anda etkinleştiği için cayma hakkı bulunmaz.
          </p>
        </details>
      </div>

      {showOptional && onTrainingChange && onSpecialChange ? (
        <details className="group rounded-[18px] border border-white/[0.07] bg-white/[0.02] p-3.5">
          <summary className="cursor-pointer list-none text-[12.5px] font-medium text-fg-muted marker:hidden hover:text-fg [&::-webkit-details-marker]:hidden">
            İsteğe bağlı açık rızalar (18 yaşını doldurmuş kullanıcılar için)
          </summary>
          <div className="mt-3 space-y-2.5">
          <ChoiceRow
            name="consent-training"
            value={training}
            onChange={onTrainingChange}
            label={
              <>
                Sohbet içeriklerimin <DocLink to="/acik-riza#egitim">Açık Rıza Metni</DocLink>’nde açıklanan kapsamda,
                Marul AI dil modellerinin geliştirilmesi amacıyla anonim hale getirilerek işlenmesine ve bu amaçla
                sohbetlerimdeki özel nitelikli kişisel verilerin veri setinden çıkarılması için otomatik araçlarla tespit
                edilmesine:
              </>
            }
          />
          <ChoiceRow
            name="consent-special"
            value={special}
            onChange={onSpecialChange}
            label={
              <>
                Sohbetlerde kendi isteğimle paylaşabileceğim özel nitelikli kişisel verilerimin (sağlık, inanç ve
                benzeri) <DocLink to="/acik-riza#ozel-nitelikli">Açık Rıza Metni</DocLink>’nde açıklanan şekilde yalnızca
                bana yanıt üretilmesi ve sohbet geçmişimin saklanması amacıyla işlenmesine:
              </>
            }
          />
          <p className="text-fg-dim">
            Bu seçimler isteğe bağlıdır; seçim yapmamanız “vermiyorum” anlamına gelir ve hizmetin tamamından
            yararlanmanızı etkilemez. Seçimlerinizi dilediğiniz zaman hesabınızdaki gizlilik tercihlerinden
            değiştirebilirsiniz.
          </p>
          </div>
        </details>
      ) : null}
    </div>
  )
}
