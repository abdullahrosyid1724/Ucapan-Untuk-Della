import { useEffect, useState } from 'react';
import {
  X,
  Mail,
  Image as ImageIcon,
  Music,
  StickyNote,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import type { GiftConfig } from '../types/gift';
import { cassettePlayer } from '../utils/audio';

export type ComputerTab = 'surat' | 'album' | 'musik' | 'catatan';

interface RetroComputerModalProps {
  config: GiftConfig;
  initialTab?: ComputerTab;
  isMusicPlaying: boolean;
  trackIndex: number;
  volume: number;
  onTogglePlay: () => void;
  onSelectTrack: (idx: number) => void;
  onVolumeChange: (v: number) => void;
  onClose: () => void;
}

function formatSec(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export function RetroComputerModal({
  config,
  initialTab = 'surat',
  isMusicPlaying,
  trackIndex,
  volume,
  onTogglePlay,
  onSelectTrack,
  onVolumeChange,
  onClose,
}: RetroComputerModalProps) {
  const [tab, setTab] = useState<ComputerTab>(initialTab);
  const [photoIdx, setPhotoIdx] = useState(0);
  const [clockText, setClockText] = useState('17:45');
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(120);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClockText(
        `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
      );
    };
    updateClock();
    const id = window.setInterval(updateClock, 15000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => {
      setElapsed(cassettePlayer.getElapsed());
      setDuration(cassettePlayer.getDuration());
    }, 350);
    return () => window.clearInterval(id);
  }, []);

  const safePhotoIdx = config.photos.length > 0 ? Math.min(photoIdx, config.photos.length - 1) : 0;
  const activePhoto = config.photos[safePhotoIdx];
  const safeTrackIdx = config.tracks.length > 0 ? Math.min(trackIndex, config.tracks.length - 1) : 0;
  const activeTrack = config.tracks[safeTrackIdx];

  const tabs: { id: ComputerTab; label: string; icon: typeof Mail }[] = [
    { id: 'surat', label: 'Surat', icon: Mail },
    { id: 'album', label: 'Album', icon: ImageIcon },
    { id: 'musik', label: 'Musik', icon: Music },
    { id: 'catatan', label: 'Catatan', icon: StickyNote },
  ];

  const compactLandscape = tab === 'album' || tab === 'musik' || tab === 'catatan';

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-6 bg-[#181018]/78"
      role="dialog"
      aria-modal="true"
      aria-label="Komputer Mini Retro"
    >
      <div
        className={`wood-panel animate-modal-in w-full max-w-3xl rounded-2xl overflow-hidden flex flex-col ${
          compactLandscape
            ? 'max-h-[94dvh] sm:max-h-[90vh] [@media(max-height:560px)]:max-h-[96dvh]'
            : 'max-h-[90vh]'
        }`}
      >
        {/* Top Retro OS Title Bar */}
        <div
          className={`bg-[#2b1a12] px-4 flex items-center justify-between border-b-2 border-[#6b4528] ${
            compactLandscape ? 'py-2.5 [@media(max-height:560px)]:py-1.5' : 'py-2.5'
          }`}
        >
          <div className="flex items-center gap-2.5 text-xs text-[#f6dfb5]">
            <span className="font-[var(--font-pixel)] text-[11px] text-[#f4b942]">SenjaOS</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">Untuk {config.recipientNickname}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-[#dfc6a1] tabular-nums">{clockText}</span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup komputer mini"
              className="pixel-btn p-1 rounded bg-[#c95244] text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content Viewport with subtle twilight sky header */}
        <div
          className={`flex-1 overflow-y-auto cozy-scroll ${
            compactLandscape
              ? 'p-2.5 sm:p-5 [@media(max-height:560px)]:p-2 [@media(max-height:560px)]:flex [@media(max-height:560px)]:flex-col'
              : 'p-4 sm:p-6'
          }`}
          style={{
            background:
              'linear-gradient(180deg, #5d455e 0%, #c87b5b 48%, #f3e4c3 48%, #fbf2de 100%)',
          }}
        >
          {/* Compact header banner */}
          <div
            className={`text-center text-[#fff8ed] ${
              compactLandscape ? 'mb-2.5 sm:mb-4 [@media(max-height:560px)]:hidden' : 'mb-4'
            }`}
          >
            <p className="font-[var(--font-display)] text-2xl sm:text-3xl font-bold drop-shadow">
              Halo, {config.recipientNickname}.
            </p>
            <p className="text-xs sm:text-sm text-[#fbead3]">
              Semua kenangan, lagu, dan catatan kecil dari {config.senderName} tersimpan di sini.
            </p>
          </div>

          {/* Tab Panels */}
          <div
            className={`parchment-panel rounded-xl ${
              compactLandscape
                ? 'p-2.5 sm:p-5 [@media(max-height:560px)]:p-2 [@media(max-height:560px)]:my-auto'
                : 'p-4 sm:p-5 min-h-[290px]'
            }`}
          >
            {tab === 'surat' && (
              <div>
                <p className="text-xs font-semibold text-[#9a5526]">
                  Surat Utama · Dari {config.senderName}
                </p>
                <h3 className="font-[var(--font-display)] text-2xl font-bold text-[#3a2314] mt-0.5">
                  {config.scrollTitle}
                </h3>
                <div className="parchment-inset rounded-lg p-4 mt-3 text-sm sm:text-[15px] text-[#3a2314] leading-relaxed whitespace-pre-line max-h-60 overflow-y-auto cozy-scroll">
                  {config.scrollBody}
                </div>
                <p className="mt-3 text-right text-xs font-semibold text-[#7b5231]">
                  — {config.senderName}
                </p>
              </div>
            )}

            {tab === 'album' && activePhoto && (
              <div className="flex flex-col [@media(max-height:560px)]:flex-row [@media(max-height:560px)]:items-center [@media(max-height:560px)]:gap-3">
                <div className="relative rounded-lg overflow-hidden border-2 border-[#5c3c24] bg-[#2a1b14] w-full h-[36dvh] min-h-[140px] max-h-[380px] [@media(max-height:560px)]:flex-1 [@media(max-height:560px)]:h-[calc(96dvh-116px)] [@media(max-height:560px)]:min-h-[180px] flex items-center justify-center p-1">
                  <img
                    src={activePhoto.imageUrl}
                    alt={activePhoto.title}
                    referrerPolicy="no-referrer"
                    className="max-w-full max-h-full w-auto h-auto object-contain rounded-sm"
                  />
                  {config.photos.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setPhotoIdx((i) => (i - 1 + config.photos.length) % config.photos.length)
                        }
                        aria-label="Foto sebelumnya"
                        className="absolute left-2 top-1/2 -translate-y-1/2 p-1.5 sm:p-2 rounded-lg bg-[#2a1a12]/80 text-[#fff6e8] hover:bg-[#3f271b] cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPhotoIdx((i) => (i + 1) % config.photos.length)}
                        aria-label="Foto berikutnya"
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 sm:p-2 rounded-lg bg-[#2a1a12]/80 text-[#fff6e8] hover:bg-[#3f271b] cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>

                <div className="[@media(max-height:560px)]:w-[240px] [@media(max-height:560px)]:shrink-0 flex flex-col justify-center">
                  <div className="mt-2 sm:mt-3 [@media(max-height:560px)]:mt-0 text-center">
                    <p className="text-[11px] sm:text-xs text-[#8f5d36] leading-tight">
                      {activePhoto.date}
                    </p>
                    <h3 className="font-[var(--font-display)] text-base sm:text-xl [@media(max-height:560px)]:text-base font-bold text-[#3a2314] leading-snug">
                      {activePhoto.title}
                    </h3>
                    <p className="text-xs sm:text-sm [@media(max-height:560px)]:text-xs text-[#5c3c24] mt-0.5 sm:mt-1 max-w-xl mx-auto leading-snug">
                      {activePhoto.caption}
                    </p>
                  </div>

                  {/* Thumbnail strip */}
                  <div className="mt-2.5 sm:mt-4 [@media(max-height:560px)]:mt-3 flex items-center justify-center flex-wrap gap-1.5 sm:gap-2 pb-0.5">
                    {config.photos.map((p, idx) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setPhotoIdx(idx)}
                        aria-label={`Lihat foto ${p.title}`}
                        className={`w-12 h-9 sm:w-16 sm:h-12 [@media(max-height:560px)]:w-12 [@media(max-height:560px)]:h-9 rounded-md overflow-hidden border-2 shrink-0 transition cursor-pointer bg-[#2a1b14] ${
                          idx === safePhotoIdx
                            ? 'border-[#d97706] scale-105'
                            : 'border-[#9c744c] opacity-75 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={p.imageUrl}
                          alt={p.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-contain"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {tab === 'musik' && activeTrack && (
              <div className="flex flex-col items-center [@media(max-height:560px)]:flex-row [@media(max-height:560px)]:items-center [@media(max-height:560px)]:justify-center [@media(max-height:560px)]:gap-4">
                <div className="w-full max-w-sm flex flex-col items-center [@media(max-height:560px)]:w-[270px] [@media(max-height:560px)]:shrink-0">
                  {/* Retro Cassette Graphic */}
                  <div className="w-full rounded-xl bg-[#4a352a] border-3 border-[#2a1a10] p-4 [@media(max-height:560px)]:p-1.5 shadow-md">
                    <div className="rounded-lg bg-[#f3e1b9] border-2 border-[#3a2314] p-3 [@media(max-height:560px)]:p-2">
                      <div className="flex items-center justify-between text-[10px] font-mono text-[#6b4426] mb-1 [@media(max-height:560px)]:mb-0.5">
                        <span>SIDE A</span>
                        <span>
                          {safeTrackIdx + 1} / {config.tracks.length}
                        </span>
                      </div>
                      <p className="font-[var(--font-display)] text-base [@media(max-height:560px)]:text-sm font-bold text-[#3a2314] truncate text-center leading-tight">
                        {activeTrack.title}
                      </p>
                      <p className="text-xs [@media(max-height:560px)]:text-[11px] text-[#6e4629] text-center truncate leading-tight">
                        {activeTrack.artist}
                      </p>

                      {/* Dual Cassette Reels */}
                      <div className="mt-3 [@media(max-height:560px)]:mt-1.5 mx-auto w-44 [@media(max-height:560px)]:w-36 h-12 [@media(max-height:560px)]:h-9 rounded-full bg-[#2e201a] px-4 flex items-center justify-between">
                        {[0, 1].map((r) => (
                          <div
                            key={r}
                            className={`w-8 h-8 [@media(max-height:560px)]:w-6 [@media(max-height:560px)]:h-6 rounded-full border-3 border-[#efe2c6] flex items-center justify-center ${
                              isMusicPlaying ? 'animate-tape-spin' : ''
                            }`}
                          >
                            <div className="w-2.5 h-2.5 [@media(max-height:560px)]:w-2 [@media(max-height:560px)]:h-2 rounded-full bg-[#efe2c6]" />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Progress & Controls */}
                  <div className="w-full mt-4 [@media(max-height:560px)]:mt-2">
                    <div className="flex items-center justify-between text-[11px] font-mono text-[#6b4528] tabular-nums mb-1">
                      <span>{formatSec(elapsed)}</span>
                      <span>{formatSec(duration)}</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-[#dcc296] overflow-hidden border border-[#8f6239]">
                      <div
                        className="h-full bg-[#d97706] transition-all duration-300"
                        style={{
                          width: `${Math.min(100, (elapsed / Math.max(1, duration)) * 100)}%`,
                        }}
                      />
                    </div>

                    <div className="mt-4 [@media(max-height:560px)]:mt-2 flex items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          onSelectTrack(
                            (safeTrackIdx - 1 + config.tracks.length) % config.tracks.length
                          )
                        }
                        aria-label="Lagu sebelumnya"
                        className="pixel-btn p-2.5 [@media(max-height:560px)]:p-1.5 rounded-lg bg-[#e6cf9f] text-[#3a2314] cursor-pointer"
                      >
                        <SkipBack className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={onTogglePlay}
                        aria-label={isMusicPlaying ? 'Jeda lagu' : 'Putar lagu'}
                        className="pixel-btn px-6 py-2.5 [@media(max-height:560px)]:px-5 [@media(max-height:560px)]:py-1.5 rounded-lg bg-[#d97706] hover:bg-[#e5840d] text-white font-semibold text-sm inline-flex items-center gap-2 cursor-pointer"
                      >
                        {isMusicPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                        <span>{isMusicPlaying ? 'Jeda' : 'Putar'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectTrack((safeTrackIdx + 1) % config.tracks.length)}
                        aria-label="Lagu berikutnya"
                        className="pixel-btn p-2.5 [@media(max-height:560px)]:p-1.5 rounded-lg bg-[#e6cf9f] text-[#3a2314] cursor-pointer"
                      >
                        <SkipForward className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="mt-3 [@media(max-height:560px)]:mt-1.5 flex items-center gap-2 justify-center text-xs text-[#6b4528]">
                      <Volume2 className="w-4 h-4" aria-hidden="true" />
                      <label htmlFor="cassette-vol" className="sr-only">
                        Volume musik
                      </label>
                      <input
                        id="cassette-vol"
                        type="range"
                        min={0}
                        max={1}
                        step={0.05}
                        value={volume}
                        onChange={(e) => onVolumeChange(Number(e.target.value))}
                        className="w-36 accent-[#d97706]"
                      />
                    </div>
                  </div>
                </div>

                {/* Track list */}
                <div className="w-full max-w-sm mt-4 [@media(max-height:560px)]:mt-0 [@media(max-height:560px)]:flex-1 [@media(max-height:560px)]:max-w-[280px] [@media(max-height:560px)]:max-h-[calc(96dvh-124px)] [@media(max-height:560px)]:overflow-y-auto cozy-scroll space-y-1.5">
                  {config.tracks.map((t, idx) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => onSelectTrack(idx)}
                      className={`w-full text-left px-3 py-2 [@media(max-height:560px)]:py-1.5 rounded-lg border text-xs flex items-center justify-between gap-2 transition cursor-pointer ${
                        idx === safeTrackIdx
                          ? 'bg-[#e6cf9f] border-[#8f6239] font-semibold text-[#3a2314]'
                          : 'bg-[#f6ebd4] border-[#d3b688] text-[#5c3c24] hover:bg-[#efe0c0]'
                      }`}
                    >
                      <span className="truncate">
                        {idx + 1}. {t.title}
                      </span>
                      <span className="shrink-0 font-mono text-[11px] opacity-80">
                        {t.audioUrl ? 'MP3' : 'Synth'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {tab === 'catatan' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 [@media(max-height:560px)]:grid-cols-3 gap-3 [@media(max-height:560px)]:gap-2">
                {config.notes.map((n) => (
                  <article
                    key={n.id}
                    className="parchment-inset rounded-lg p-3.5 [@media(max-height:560px)]:p-2.5 flex flex-col justify-between"
                  >
                    <div>
                      <p className="text-[11px] font-semibold text-[#9a5526]">{n.label}</p>
                      <h4 className="font-[var(--font-display)] text-base [@media(max-height:560px)]:text-sm font-bold text-[#3a2314] mt-0.5 [@media(max-height:560px)]:leading-tight">
                        {n.title}
                      </h4>
                      <p className="mt-2 [@media(max-height:560px)]:mt-1.5 text-xs [@media(max-height:560px)]:text-[11px] text-[#4f3422] leading-relaxed [@media(max-height:560px)]:leading-snug whitespace-pre-line">
                        {n.body}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Bottom Retro Dock Navigation */}
        <div
          className={`bg-[#d7bc8d] border-t-2 border-[#6b4528] px-2 sm:px-3 flex items-center justify-center gap-1.5 sm:gap-3 ${
            compactLandscape ? 'py-2.5 [@media(max-height:560px)]:py-1.5' : 'py-2.5'
          }`}
        >
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`pixel-btn inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 rounded-lg text-[11px] sm:text-xs font-semibold whitespace-nowrap cursor-pointer ${
                  compactLandscape ? 'py-2 [@media(max-height:560px)]:py-1.5' : 'py-2'
                } ${
                  active
                    ? 'bg-[#d97706] text-white'
                    : 'bg-[#fbf2de] text-[#3a2314] hover:bg-[#f2e2c1]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
