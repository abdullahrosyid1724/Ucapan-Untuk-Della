import { useEffect, useRef, useState } from 'react';
import { X, Lock, KeyRound, Mail, Heart, Laptop, Image as ImageIcon, RotateCcw, Home, Sparkles } from 'lucide-react';
import type { GiftConfig, ModalType, QuestState } from '../types/gift';
import { drawChibiCharacter } from '../three/textures';

interface PortraitProps {
  isMale?: boolean;
  isElder?: boolean;
  hijabColor?: string;
  outfitColor?: string;
  expression?: 'smile' | 'happy' | 'shy';
}

function AvatarPortrait({ isMale, isElder, hijabColor, outfitColor, expression = 'happy' }: PortraitProps) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawChibiCharacter(ctx, canvas.width, canvas.height, {
      isMale,
      isElder,
      hijabColor,
      outfitColor,
      expression,
      pose: isMale ? 'wave' : 'stand',
    });
  }, [isMale, isElder, hijabColor, outfitColor, expression]);

  return (
    <canvas
      ref={ref}
      width={128}
      height={160}
      className="w-20 h-24 shrink-0 rounded-lg bg-[#e9d5b2] border-2 border-[#6e4629]"
    />
  );
}

interface BirthdayModalsProps {
  modal: ModalType;
  config: GiftConfig;
  quest: QuestState;
  onClose: () => void;
  onCollectMailbox: () => void;
  onCollectKey: () => void;
  onOpenScrollFromRosyid: () => void;
  onFinishScroll: () => void;
  onBlowCandles: (wish: string) => void;
  onOpenComputer: (tab?: 'surat' | 'album' | 'musik' | 'catatan') => void;
  onReplayQuest: () => void;
}

const CONFETTI_COLORS = ['#f4b942', '#e05a65', '#6ec27c', '#4ea8de', '#c87dd9', '#fb923c'];

export function BirthdayModals({
  modal,
  config,
  quest,
  onClose,
  onCollectMailbox,
  onCollectKey,
  onOpenScrollFromRosyid,
  onFinishScroll,
  onBlowCandles,
  onOpenComputer,
  onReplayQuest,
}: BirthdayModalsProps) {
  const [wishInput, setWishInput] = useState(quest.wishText);

  if (
    !modal ||
    modal === 'computer' ||
    modal === 'arcade' ||
    modal === 'photobooth' ||
    modal === 'editor'
  ) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#1a1118]/72"
      role="dialog"
      aria-modal="true"
    >
      {/* 1. Mailbox Letter */}
      {modal === 'mailbox' && (
        <div className="parchment-panel animate-modal-in w-full max-w-lg rounded-xl p-6 relative">
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup surat kotak pos"
            className="pixel-btn absolute top-4 right-4 p-1.5 rounded-md bg-[#c95244] text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2 text-xs font-semibold text-[#9a5526] mb-1">
            <Mail className="w-4 h-4" aria-hidden="true" />
            <span>Sepucuk Surat Untukmu</span>
          </div>
          <h2 className="font-[var(--font-display)] text-2xl font-bold text-[#3a2314] pr-8">
            {config.mailboxTitle}
          </h2>

          <div className="parchment-inset rounded-lg p-4 mt-4 text-sm text-[#4a301e] leading-relaxed whitespace-pre-line max-h-64 overflow-y-auto cozy-scroll">
            {config.mailboxBody}
          </div>

          <p className="mt-3 text-right text-xs font-semibold text-[#7b5231]">— {config.senderName}</p>

          <button
            type="button"
            onClick={onCollectMailbox}
            className="pixel-btn mt-4 w-full py-2.5 rounded-lg bg-[#d97706] hover:bg-[#e5840d] text-white text-sm font-semibold cursor-pointer"
          >
            Simpan Petunjuk
          </button>
        </div>
      )}

      {/* 2. Locked Door */}
      {modal === 'door_locked' && (
        <div className="parchment-panel animate-modal-in w-full max-w-md rounded-xl p-6 text-center relative">
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup peringatan pintu terkunci"
            className="pixel-btn absolute top-4 right-4 p-1.5 rounded-md bg-[#c95244] text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="w-14 h-14 mx-auto mb-3 rounded-xl bg-[#4a2e1b] text-[#f4b942] flex items-center justify-center">
            <Lock className="w-7 h-7" aria-hidden="true" />
          </div>
          <h2 className="font-[var(--font-display)] text-2xl font-bold text-[#3a2314]">Terkunci.</h2>
          <p className="mt-2 text-sm text-[#5c3c24] leading-relaxed">
            Pintunya masih terkunci rapat. Coba cari kunci kuningan di sekitar <span className="font-semibold">Kios Buah</span> di seberang jembatan sungai.
          </p>

          <button
            type="button"
            onClick={onClose}
            className="pixel-btn mt-5 w-full py-2.5 rounded-lg bg-[#6c4932] hover:bg-[#7e563b] text-white text-sm font-semibold cursor-pointer"
          >
            Baik, aku cari kuncinya
          </button>
        </div>
      )}

      {/* 3. Key Found */}
      {modal === 'key_found' && (
        <div className="parchment-panel animate-modal-in w-full max-w-md rounded-xl p-6 text-center relative">
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup informasi kunci"
            className="pixel-btn absolute top-4 right-4 p-1.5 rounded-md bg-[#c95244] text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="w-14 h-14 mx-auto mb-3 rounded-xl bg-[#d97706] text-[#fff8e6] flex items-center justify-center">
            <KeyRound className="w-7 h-7" aria-hidden="true" />
          </div>
          <h2 className="font-[var(--font-display)] text-2xl font-bold text-[#3a2314]">
            {config.keyFoundTitle}
          </h2>
          <p className="mt-2 text-sm text-[#5c3c24] leading-relaxed">{config.keyFoundBody}</p>

          <button
            type="button"
            onClick={onCollectKey}
            className="pixel-btn mt-5 w-full py-2.5 rounded-lg bg-[#527842] hover:bg-[#5f894d] text-white text-sm font-semibold cursor-pointer"
          >
            Simpan Kunci Rumah
          </button>
        </div>
      )}

      {/* 4. NPC Pak Kebun Dialogue */}
      {modal === 'npc' && (
        <div className="parchment-panel animate-modal-in w-full max-w-lg rounded-xl p-5 relative">
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog Pak Kebun"
            className="pixel-btn absolute top-3.5 right-3.5 p-1.5 rounded-md bg-[#c95244] text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-start gap-4 pr-7">
            <AvatarPortrait isElder expression="smile" />
            <div>
              <p className="text-xs font-bold text-[#9a5526]">{config.npcName}</p>
              <p className="mt-1.5 text-sm text-[#3a2314] leading-relaxed">{config.npcDialogue}</p>
            </div>
          </div>

          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="pixel-btn px-4 py-2 rounded-lg bg-[#6c4932] hover:bg-[#7f573d] text-white text-xs font-semibold cursor-pointer"
            >
              Terima kasih!
            </button>
          </div>
        </div>
      )}

      {/* 5. Rosyid Dialogue Inside House */}
      {modal === 'rosyid' && (
        <div className="parchment-panel animate-modal-in w-full max-w-lg rounded-xl p-5 relative">
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog Rosyid"
            className="pixel-btn absolute top-3.5 right-3.5 p-1.5 rounded-md bg-[#c95244] text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-start gap-4 pr-7">
            <AvatarPortrait isMale expression="happy" />
            <div>
              <p className="text-xs font-bold text-[#9a5526]">{config.senderName}</p>
              <p className="mt-1.5 text-sm text-[#3a2314] leading-relaxed">{config.rosyidGreeting}</p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="pixel-btn px-4 py-2 rounded-lg bg-[#e6cf9f] text-[#3a2314] text-xs font-semibold cursor-pointer"
            >
              Nanti dulu
            </button>
            <button
              type="button"
              onClick={onOpenScrollFromRosyid}
              className="pixel-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#d97706] hover:bg-[#e5840d] text-white text-xs font-semibold cursor-pointer"
            >
              <Heart className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Baca Surat Utama</span>
            </button>
          </div>
        </div>
      )}

      {/* 6. Birthday Scroll */}
      {modal === 'scroll' && (
        <div className="parchment-panel animate-modal-in w-full max-w-xl rounded-xl p-6 sm:p-8 [@media(max-height:560px)]:p-4 relative flex flex-col max-h-[92dvh] [@media(max-height:560px)]:max-h-[94dvh]">
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup surat ulang tahun"
            className="pixel-btn absolute top-4 right-4 [@media(max-height:560px)]:top-3 [@media(max-height:560px)]:right-3 p-1.5 rounded-md bg-[#c95244] text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="shrink-0 pr-8 sm:pr-0">
            <p className="text-xs [@media(max-height:560px)]:text-[11px] font-semibold text-[#9a5526] text-center">
              Untuk {config.recipientName} · Dari {config.senderName}
            </p>
            <h2 className="mt-1 [@media(max-height:560px)]:mt-0.5 font-[var(--font-display)] text-2xl sm:text-3xl [@media(max-height:560px)]:text-xl font-bold text-[#3a2314] text-center leading-tight">
              {config.scrollTitle}
            </h2>
          </div>

          <div className="parchment-inset rounded-lg p-5 [@media(max-height:560px)]:p-3.5 mt-4 [@media(max-height:560px)]:mt-2.5 text-sm sm:text-[15px] [@media(max-height:560px)]:text-xs text-[#3a2314] leading-relaxed whitespace-pre-line flex-1 min-h-0 max-h-72 overflow-y-auto cozy-scroll">
            {config.scrollBody}
          </div>

          <button
            type="button"
            onClick={onFinishScroll}
            className="pixel-btn shrink-0 mt-5 [@media(max-height:560px)]:mt-2.5 w-full py-2.5 [@media(max-height:560px)]:py-2 rounded-lg bg-[#d97706] hover:bg-[#e5840d] text-white text-sm [@media(max-height:560px)]:text-xs font-semibold cursor-pointer"
          >
            {quest.blewCandles ? 'Tutup Surat' : 'Lanjut Tiup Lilin Kue'}
          </button>
        </div>
      )}

      {/* 7. Interactive Birthday Cake */}
      {modal === 'cake' && (
        <div className="wood-panel animate-modal-in w-full max-w-lg [@media(max-height:560px)]:max-w-2xl max-h-[94dvh] overflow-y-auto cozy-scroll rounded-xl p-6 sm:p-7 [@media(max-height:560px)]:p-5 text-center [@media(max-height:560px)]:text-left relative overflow-x-hidden">
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup kue ulang tahun"
            className="pixel-btn absolute top-4 right-4 [@media(max-height:560px)]:top-3 [@media(max-height:560px)]:right-3 p-1.5 rounded-md bg-[#b23d32] text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex flex-col [@media(max-height:560px)]:flex-row [@media(max-height:560px)]:items-center [@media(max-height:560px)]:gap-6">
            <div className="[@media(max-height:560px)]:order-1 flex flex-col items-center justify-center shrink-0">
              {/* Charming Illustrated Birthday Cake with flickering candles */}
              <div className="relative mx-auto my-6 [@media(max-height:560px)]:my-2 w-52 h-36 flex flex-col items-center justify-end hidden [@media(max-height:560px)]:flex">
                <div className="flex items-end gap-5 mb-0.5">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="flex flex-col items-center">
                      {!quest.blewCandles ? (
                        <div
                          className="w-4 h-6 rounded-full bg-gradient-to-t from-[#ff7a18] via-[#ffd447] to-[#fff7cf] animate-candle mb-0.5"
                          style={{ animationDelay: `${i * 0.14}s` }}
                        />
                      ) : (
                        <div className="w-3 h-5 mb-0.5 rounded-full bg-[#e6dccd]/35" />
                      )}
                      <div className="w-3.5 h-10 rounded-t-sm bg-[#fde6ab] border-2 border-[#3a2314]" />
                    </div>
                  ))}
                </div>
                <div className="w-40 h-7 rounded-t-xl bg-[#fff7ea] border-2 border-[#3a2314] relative">
                  <div className="absolute -bottom-2 left-3 w-5 h-3 rounded-b-full bg-[#fff7ea]" />
                  <div className="absolute -bottom-3 left-14 w-6 h-4 rounded-b-full bg-[#fff7ea]" />
                  <div className="absolute -bottom-2 right-5 w-5 h-3 rounded-b-full bg-[#fff7ea]" />
                </div>
                <div className="w-44 h-12 rounded-b-md bg-[#ea9cb0] border-2 border-t-0 border-[#3a2314] flex items-center justify-center">
                  <div className="w-full h-2.5 bg-[#f7d09c]" />
                </div>
                <div className="w-52 h-3.5 rounded-full bg-[#efe4d0] border-2 border-[#3a2314]" />
              </div>
            </div>

            <div className="[@media(max-height:560px)]:order-2 flex-1 min-w-0 [@media(max-height:560px)]:pr-8">
              <p className="text-xs font-medium text-[#f4b942]">Satu Hal Kecil Lagi</p>
              <h2 className="mt-1 font-[var(--font-display)] text-2xl sm:text-3xl [@media(max-height:560px)]:text-xl font-bold text-[#fdf4e3] text-balance leading-tight">
                {config.cakeTitle}
              </h2>

              {/* Charming Illustrated Birthday Cake (shown stacked on portrait/tablet/desktop) */}
              <div className="relative mx-auto my-6 w-52 h-36 flex flex-col items-center justify-end [@media(max-height:560px)]:hidden">
                <div className="flex items-end gap-5 mb-0.5">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="flex flex-col items-center">
                      {!quest.blewCandles ? (
                        <div
                          className="w-4 h-6 rounded-full bg-gradient-to-t from-[#ff7a18] via-[#ffd447] to-[#fff7cf] animate-candle mb-0.5"
                          style={{ animationDelay: `${i * 0.14}s` }}
                        />
                      ) : (
                        <div className="w-3 h-5 mb-0.5 rounded-full bg-[#e6dccd]/35" />
                      )}
                      <div className="w-3.5 h-10 rounded-t-sm bg-[#fde6ab] border-2 border-[#3a2314]" />
                    </div>
                  ))}
                </div>
                {/* Frosting tier */}
                <div className="w-40 h-7 rounded-t-xl bg-[#fff7ea] border-2 border-[#3a2314] relative">
                  <div className="absolute -bottom-2 left-3 w-5 h-3 rounded-b-full bg-[#fff7ea]" />
                  <div className="absolute -bottom-3 left-14 w-6 h-4 rounded-b-full bg-[#fff7ea]" />
                  <div className="absolute -bottom-2 right-5 w-5 h-3 rounded-b-full bg-[#fff7ea]" />
                </div>
                {/* Cake body */}
                <div className="w-44 h-12 rounded-b-md bg-[#ea9cb0] border-2 border-t-0 border-[#3a2314] flex items-center justify-center">
                  <div className="w-full h-2.5 bg-[#f7d09c]" />
                </div>
                {/* Plate */}
                <div className="w-52 h-3.5 rounded-full bg-[#efe4d0] border-2 border-[#3a2314]" />
              </div>

              <p className="text-sm [@media(max-height:560px)]:text-xs [@media(max-height:560px)]:mt-2 text-[#ead8be] leading-relaxed">
                {config.cakeWishPrompt}
              </p>

              {!quest.blewCandles ? (
                <div className="mt-4 [@media(max-height:560px)]:mt-3 space-y-3 [@media(max-height:560px)]:space-y-2.5">
                  <input
                    type="text"
                    value={wishInput}
                    onChange={(e) => setWishInput(e.target.value)}
                    placeholder="Tulis harapan kecilmu (opsional)..."
                    className="w-full px-3.5 py-2.5 [@media(max-height:560px)]:py-2 rounded-lg bg-[#24160f] border-2 border-[#7b5231] text-[#fdf4e3] placeholder:text-[#9e8268] text-sm [@media(max-height:560px)]:text-xs focus:outline-none focus:border-[#f4b942]"
                  />
                  <button
                    type="button"
                    onClick={() => onBlowCandles(wishInput.trim())}
                    className="pixel-btn w-full py-2.5 [@media(max-height:560px)]:py-2 rounded-lg bg-[#d97706] hover:bg-[#e5840d] text-white text-sm [@media(max-height:560px)]:text-xs font-semibold cursor-pointer"
                  >
                    Padamkan Lilinnya
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={onClose}
                  className="pixel-btn mt-4 [@media(max-height:560px)]:mt-3 w-full py-2.5 [@media(max-height:560px)]:py-2 rounded-lg bg-[#527842] text-white text-sm [@media(max-height:560px)]:text-xs font-semibold cursor-pointer"
                >
                  Lilin sudah ditiup
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 8. Celebration Finale Modal */}
      {modal === 'celebration' && (
        <div className="wood-panel animate-modal-in w-full max-w-lg rounded-xl p-6 sm:p-8 text-center relative overflow-hidden">
          {/* Confetti burst */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            {Array.from({ length: 24 }).map((_, i) => (
              <span
                key={i}
                className="block absolute w-2.5 h-2.5 rounded-xs"
                style={{
                  left: `${(i * 4.3) % 100}%`,
                  top: '-10px',
                  backgroundColor: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
                  animation: `confettiFall ${2.2 + (i % 4) * 0.45}s linear ${(i % 5) * 0.12}s infinite`,
                }}
              />
            ))}
          </div>

          <div className="relative z-10">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#f4b942]">
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>Momen Spesial</span>
            </div>
            <h2 className="mt-2 font-[var(--font-display)] text-3xl sm:text-4xl font-bold text-[#fdf4e3] text-balance">
              {config.celebrationHeadline}
            </h2>
            <p className="mt-3 text-sm text-[#e8d5bb] leading-relaxed">{config.celebrationMessage}</p>
            {quest.wishText ? (
              <p className="mt-3 px-4 py-2 rounded-lg bg-[#24160f]/90 border border-[#7b5231] text-xs text-[#f6cb6a]">
                Harapanmu tersimpan: “{quest.wishText}”
              </p>
            ) : null}

            <p className="mt-4 text-xs text-[#d6b892]">Dengan hangat, {config.senderName}</p>

            <div className="mt-6 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="pixel-btn inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-[#d97706] text-white text-xs font-semibold cursor-pointer"
              >
                <Home className="w-4 h-4" aria-hidden="true" />
                <span>Jelajahi Rumah</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenComputer('album')}
                className="pixel-btn inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-[#527842] text-white text-xs font-semibold cursor-pointer"
              >
                <ImageIcon className="w-4 h-4" aria-hidden="true" />
                <span>Lihat Album</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenComputer('surat')}
                className="pixel-btn inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-[#6c4932] text-[#fdf4e3] text-xs font-semibold cursor-pointer"
              >
                <Laptop className="w-4 h-4" aria-hidden="true" />
                <span>Komputer Mini</span>
              </button>
              <button
                type="button"
                onClick={onReplayQuest}
                className="pixel-btn inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-[#3c2d42] text-[#fdf4e3] text-xs font-semibold cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Ulangi Quest</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
