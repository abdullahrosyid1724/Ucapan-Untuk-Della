import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Gift, KeyRound, Settings2, ArrowRight } from 'lucide-react';
import type { GiftConfig } from '../types/gift';
import { verifySecretCode } from '../game/rules';

interface EntryCardProps {
  config: GiftConfig;
  onUnlock: () => void;
  onOpenEditor: () => void;
}

export function EntryCard({ config, onUnlock, onOpenEditor }: EntryCardProps) {
  const [codeInput, setCodeInput] = useState('');
  const [error, setError] = useState('');
  const [qrUrl, setQrUrl] = useState<string>('');

  useEffect(() => {
    const shareUrl = `${window.location.origin}${window.location.pathname}`;
    QRCode.toDataURL(shareUrl, {
      width: 200,
      margin: 1,
      color: { dark: '#3a2314', light: '#fbf2de' },
    })
      .then(setQrUrl)
      .catch(() => setQrUrl(''));
  }, [config.secretCode]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (verifySecretCode(codeInput, config.secretCode)) {
      setError('');
      onUnlock();
    } else {
      setError('Kode rahasia belum cocok. Coba periksa lagi, ya.');
    }
  };

  return (
    <div className="fixed inset-0 overflow-y-auto overflow-x-hidden bg-[#231926] flex flex-col items-center p-3 sm:p-6 [@media(max-height:560px)]:p-2.5">
      {/* Senja gradient backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(circle at 75% 24%, rgba(235, 138, 86, 0.38) 0%, rgba(164, 80, 96, 0.25) 36%, rgba(35, 25, 38, 0.98) 76%)',
        }}
      />

      <main className="relative z-10 my-auto w-full max-w-4xl grid grid-cols-1 md:grid-cols-[1.25fr_0.95fr] [@media(max-height:560px)]:grid-cols-[1.15fr_0.95fr] gap-3.5 sm:gap-6 [@media(max-height:560px)]:gap-3 items-stretch animate-modal-in">
        {/* Left: Digital Gift Card Preview */}
        <section className="parchment-panel rounded-xl p-4 sm:p-8 [@media(max-height:560px)]:p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs font-medium text-[#7b5231] mb-2.5 sm:mb-4 [@media(max-height:560px)]:mb-2">
              <span>Kado Digital · {config.occasionTitle}</span>
              <span className="shrink-0">Dari {config.senderName}</span>
            </div>

            <div className="inline-flex items-center gap-1.5 sm:gap-2 text-[#b45309] mb-1.5 sm:mb-2">
              <Gift className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
              <span className="font-[var(--font-pixel)] text-[10px] sm:text-xs tracking-wide uppercase">
                Untuk {config.recipientNickname}
              </span>
            </div>

            <h1 className="font-[var(--font-display)] text-2xl sm:text-4xl [@media(max-height:560px)]:text-xl font-bold text-[#3a2314] leading-tight text-balance">
              {config.cardHeadline}
            </h1>

            <p className="mt-2 sm:mt-3 [@media(max-height:560px)]:mt-1.5 text-xs sm:text-base [@media(max-height:560px)]:text-xs text-[#5c3c24] leading-relaxed">
              {config.cardSubtitle}
            </p>
          </div>

          <div className="mt-4 sm:mt-6 pt-3.5 sm:pt-5 [@media(max-height:560px)]:mt-3 [@media(max-height:560px)]:pt-3 border-t border-[#d8be92] flex flex-row items-center gap-3.5 sm:gap-5">
            {qrUrl ? (
              <div className="p-1.5 sm:p-2 bg-[#fbf2de] border-2 border-[#5c3c24] rounded-lg shrink-0">
                <img
                  src={qrUrl}
                  alt={`QR Code kado untuk ${config.recipientName}`}
                  className="w-16 h-16 sm:w-24 sm:h-24 [@media(max-height:560px)]:w-16 [@media(max-height:560px)]:h-16 object-contain"
                />
              </div>
            ) : null}
            <div className="text-left min-w-0">
              <p className="text-[11px] sm:text-xs font-semibold text-[#6e4629]">Penerima Khusus</p>
              <p className="font-[var(--font-display)] text-lg sm:text-2xl [@media(max-height:560px)]:text-base font-bold text-[#3a2314] leading-tight">
                {config.recipientName}
              </p>
              <p className="mt-0.5 sm:mt-1 text-[11px] sm:text-xs text-[#7b5231] leading-snug">
                Pindai QR atau masukkan kode rahasia di sebelah untuk mulai menjelajahi dunia senja.
              </p>
            </div>
          </div>
        </section>

        {/* Right: Unlock Gate & Editor Access */}
        <section className="wood-panel rounded-xl p-4 sm:p-7 [@media(max-height:560px)]:p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-[#f4b942] mb-1.5 sm:mb-2">
              <KeyRound className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
              <h2 className="font-[var(--font-display)] text-lg sm:text-xl [@media(max-height:560px)]:text-base font-semibold text-[#fdf4e3]">
                Buka Dunia Senja
              </h2>
            </div>
            <p className="text-xs sm:text-sm [@media(max-height:560px)]:text-xs text-[#e0cbb0] leading-relaxed">
              Masukkan kode khusus yang dikirim oleh {config.senderName}.
            </p>

            <form onSubmit={handleSubmit} className="mt-3.5 sm:mt-5 [@media(max-height:560px)]:mt-3 space-y-3 sm:space-y-4">
              <div>
                <label htmlFor="secret-code-input" className="block text-xs font-medium text-[#e9d5b8] mb-1.5">
                  Kode Rahasia
                </label>
                <input
                  id="secret-code-input"
                  type="text"
                  value={codeInput}
                  onChange={(e) => {
                    setCodeInput(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Contoh: DELLA2026"
                  autoComplete="off"
                  className="w-full px-3 sm:px-3.5 py-2 sm:py-2.5 rounded-lg bg-[#24160f] border-2 border-[#7b5231] text-[#fdf4e3] placeholder:text-[#9c7d62] font-mono text-sm tracking-wider uppercase focus:outline-none focus:border-[#f4b942]"
                />
                {config.showCodeHint && config.secretCode ? (
                  <p className="mt-1.5 text-xs text-[#d6b892]">
                    Petunjuk kode: <span className="font-mono text-[#f6cb6a]">{config.secretCode}</span>
                  </p>
                ) : null}
                {error ? (
                  <p role="alert" className="mt-2 text-xs text-[#fca5a5]">
                    {error}
                  </p>
                ) : null}
              </div>

              <button
                type="submit"
                data-start="true"
                className="pixel-btn w-full inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 rounded-lg bg-[#d97706] hover:bg-[#e5840d] text-[#fffaf0] font-semibold text-xs sm:text-sm whitespace-nowrap cursor-pointer"
              >
                <span>Masuk & Mulai Quest</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>
          </div>

          <div className="mt-4 sm:mt-6 pt-3 sm:pt-4 [@media(max-height:560px)]:mt-3 [@media(max-height:560px)]:pt-2.5 border-t border-[#5c3c24] flex items-center justify-between gap-2 sm:gap-3">
            <span className="text-[11px] sm:text-xs text-[#cfb390]">Ingin ubah teks, foto, atau lagu?</span>
            <button
              type="button"
              onClick={onOpenEditor}
              className="pixel-btn inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#523522] hover:bg-[#66432b] text-[#f9eedc] text-[11px] sm:text-xs font-medium whitespace-nowrap cursor-pointer shrink-0"
            >
              <Settings2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Buka Editor</span>
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
