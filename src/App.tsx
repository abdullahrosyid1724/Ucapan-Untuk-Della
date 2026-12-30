import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Volume2,
  VolumeX,
  Settings2,
  QrCode,
  KeyRound,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Home,
  Trees,
  X,
  Hand,
} from 'lucide-react';
import type {
  GiftConfig,
  InteractableHint,
  InteractableId,
  ModalType,
  QuestState,
  SceneMode,
} from './types/gift';
import { INITIAL_QUEST_STATE, getActiveQuestObjective } from './game/rules';
import { loadGiftConfig, resetGiftConfig, saveGiftConfig } from './utils/storage';
import {
  cassettePlayer,
  playCandleBlowSfx,
  playClickSfx,
  playDoorUnlockSfx,
  playKeyFoundSfx,
  playLetterOpenSfx,
  playLockedSfx,
  setSfxMuted,
} from './utils/audio';
import { EntryCard } from './components/EntryCard';
import { WorldCanvas, type VirtualMoveRef } from './components/WorldCanvas';
import { BirthdayModals } from './components/BirthdayModals';
import { RetroComputerModal, type ComputerTab } from './components/RetroComputerModal';
import { ArcadeTetrisModal } from './components/ArcadeTetrisModal';
import { PhotoBoothModal } from './components/PhotoBoothModal';
import { EditorPanel } from './components/EditorPanel';

export default function App() {
  const [config, setConfig] = useState<GiftConfig>(() => loadGiftConfig());
  const [unlocked, setUnlocked] = useState<boolean>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('autostart') === '1';
  });
  const [sceneMode, setSceneMode] = useState<SceneMode>('outdoor');
  const [quest, setQuest] = useState<QuestState>(INITIAL_QUEST_STATE);
  const [modal, setModal] = useState<ModalType>(null);
  const [computerTab, setComputerTab] = useState<ComputerTab>('surat');
  const [hint, setHint] = useState<InteractableHint | null>(null);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [trackIndex, setTrackIndex] = useState(0);
  const [volume, setVolume] = useState(0.45);
  const [toast, setToast] = useState<string | null>(null);
  const [dismissedStep, setDismissedStep] = useState<number | null>(null);
  const [isTouchPrimary, setIsTouchPrimary] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(pointer: coarse)').matches;
  });

  const virtualMoveRef = useRef<VirtualMoveRef>({ x: 0, z: 0 });
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(pointer: coarse)');
    const onChange = (e: MediaQueryListEvent) => setIsTouchPrimary(e.matches);
    setIsTouchPrimary(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    document.body.dataset.state = !unlocked ? 'title' : modal ? 'paused' : 'playing';
  }, [unlocked, modal]);

  useEffect(() => {
    if (!modal) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModal(null);
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [modal]);

  useEffect(() => {
    return () => {
      cassettePlayer.pause();
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = useCallback((text: string) => {
    setToast(text);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2800);
  }, []);

  const handleToggleMusic = useCallback(() => {
    const track = config.tracks[Math.min(trackIndex, config.tracks.length - 1)];
    if (!track) return;
    if (isMusicPlaying) {
      cassettePlayer.pause();
      setIsMusicPlaying(false);
      setSfxMuted(false);
    } else {
      cassettePlayer.play(track, volume);
      setIsMusicPlaying(true);
    }
  }, [config.tracks, trackIndex, isMusicPlaying, volume]);

  const handleSelectTrack = useCallback(
    (idx: number) => {
      const safeIdx = Math.max(0, Math.min(idx, config.tracks.length - 1));
      setTrackIndex(safeIdx);
      const track = config.tracks[safeIdx];
      if (track) {
        cassettePlayer.play(track, volume);
        setIsMusicPlaying(true);
      }
    },
    [config.tracks, volume]
  );

  const handleVolumeChange = useCallback((v: number) => {
    setVolume(v);
    cassettePlayer.setVolume(v);
  }, []);

  const handleUnlock = useCallback(() => {
    playDoorUnlockSfx();
    setUnlocked(true);
    const firstTrack = config.tracks[0];
    if (firstTrack && !isMusicPlaying) {
      cassettePlayer.play(firstTrack, volume);
      setIsMusicPlaying(true);
    }
  }, [config.tracks, isMusicPlaying, volume]);

  const handleInteract = useCallback(
    (id: InteractableId) => {
      if (id === 'mailbox') {
        playLetterOpenSfx();
        setModal('mailbox');
      } else if (id === 'door') {
        if (quest.hasKey) {
          playDoorUnlockSfx();
          setQuest((q) => ({ ...q, enteredHouse: true }));
          setSceneMode('indoor');
          setHint(null);
          showToast('Selamat datang di rumah hangat.');
        } else {
          playLockedSfx();
          setQuest((q) => ({ ...q, triedDoor: true }));
          setModal('door_locked');
        }
      } else if (id === 'key_stall') {
        if (!quest.hasKey) {
          playKeyFoundSfx();
          setModal('key_found');
        } else {
          playClickSfx();
          showToast('Kunci rumah sudah ada di sakumu.');
        }
      } else if (id === 'npc') {
        playClickSfx();
        setModal('npc');
      } else if (id === 'arcade') {
        playClickSfx();
        setModal('arcade');
      } else if (id === 'photobooth') {
        playClickSfx();
        setModal('photobooth');
      } else if (id === 'rosyid') {
        playClickSfx();
        setQuest((q) => ({ ...q, talkedToRosyid: true }));
        setModal('rosyid');
      } else if (id === 'cake') {
        playClickSfx();
        setModal('cake');
      } else if (id === 'computer') {
        playClickSfx();
        setComputerTab('surat');
        setModal('computer');
      } else if (id === 'exit_door') {
        playDoorUnlockSfx();
        setSceneMode('outdoor');
        setHint(null);
      }
    },
    [quest.hasKey, showToast]
  );

  const handleSaveConfig = useCallback((next: GiftConfig) => {
    const res = saveGiftConfig(next);
    if (res.ok) {
      setConfig(next);
    }
    return res;
  }, []);

  const handleResetConfig = useCallback(() => {
    const def = resetGiftConfig();
    setConfig(def);
  }, []);

  const handleSaveAvatarColors = useCallback(
    (hijabColor: string, outfitColor: string) => {
      const next = { ...config, avatarHijabColor: hijabColor, avatarOutfitColor: outfitColor };
      setConfig(next);
      saveGiftConfig(next);
    },
    [config]
  );

  const objective = getActiveQuestObjective(quest, sceneMode);

  // Entry screen when not unlocked
  if (!unlocked) {
    return (
      <>
        <EntryCard
          config={config}
          onUnlock={handleUnlock}
          onOpenEditor={() => setModal('editor')}
        />
        {modal === 'editor' && (
          <EditorPanel
            config={config}
            onSave={handleSaveConfig}
            onReset={handleResetConfig}
            onClose={() => setModal(null)}
          />
        )}
      </>
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#231926]">
      {/* Isolated 3D WebGL Canvas */}
      <WorldCanvas
        sceneMode={sceneMode}
        quest={quest}
        hijabColor={config.avatarHijabColor}
        outfitColor={config.avatarOutfitColor}
        paused={Boolean(modal)}
        virtualMoveRef={virtualMoveRef}
        onInteract={handleInteract}
        onHintChange={setHint}
      />

      {/* Perimeter HUD (zero backdrop-blur over WebGL, unobstructed center) */}
      <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-3 sm:p-4">
        <div className="flex items-start justify-between gap-3">
          {/* Top-Left: Quest Tracker (auto-hides when completed or dismissed) */}
          {!objective.completed && dismissedStep !== objective.step ? (
            <div className="pointer-events-auto hud-surface rounded-xl px-3.5 py-2.5 [@media(max-height:560px)]:px-3 [@media(max-height:560px)]:py-2 max-w-[265px] sm:max-w-xs">
              <div className="flex items-center justify-between gap-2 text-[11px] text-[#f4b942] font-semibold">
                <span>Untuk {config.recipientNickname}</span>
                <div className="flex items-center gap-1.5">
                  <span className="font-mono tabular-nums">
                    {`${objective.step}/${objective.total}`}
                  </span>
                  <button
                    type="button"
                    onClick={() => setDismissedStep(objective.step)}
                    aria-label="Sembunyikan notifikasi misi"
                    title="Tutup"
                    className="p-0.5 rounded hover:bg-[#5c3c24] text-[#e0c8ab] hover:text-[#fdf4e3] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
              <p className="font-[var(--font-display)] text-sm sm:text-base [@media(max-height:560px)]:text-xs font-semibold text-[#fdf4e3] leading-snug mt-0.5">
                {objective.title}
              </p>
              <p className="text-[11px] text-[#e0c8ab] leading-snug mt-0.5 hidden sm:block [@media(max-height:560px)]:hidden">
                {objective.hint}
              </p>
              {quest.hasKey && !quest.enteredHouse && (
                <div className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-[#f8d26a]">
                  <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Kunci rumah tersimpan</span>
                </div>
              )}
            </div>
          ) : (
            <div />
          )}

          {/* Top-Right: Compact Utility Buttons */}
          <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
            {quest.hasKey && (
              <button
                type="button"
                onClick={() => {
                  playDoorUnlockSfx();
                  const next = sceneMode === 'outdoor' ? 'indoor' : 'outdoor';
                  setSceneMode(next);
                  if (next === 'indoor' && !quest.enteredHouse) {
                    setQuest((q) => ({ ...q, enteredHouse: true }));
                  }
                  setHint(null);
                }}
                aria-label={sceneMode === 'outdoor' ? 'Masuk ke rumah' : 'Kembali ke halaman'}
                title={sceneMode === 'outdoor' ? 'Masuk ke rumah' : 'Ke halaman'}
                className="hud-surface pixel-btn p-2.5 rounded-lg hover:bg-[#4b3124] cursor-pointer"
              >
                {sceneMode === 'outdoor' ? (
                  <Home className="w-4 h-4 text-[#f4b942]" />
                ) : (
                  <Trees className="w-4 h-4 text-[#a8d08d]" />
                )}
              </button>
            )}
            <button
              type="button"
              onClick={handleToggleMusic}
              aria-label={isMusicPlaying ? 'Matikan musik latar' : 'Putar musik latar'}
              title={isMusicPlaying ? 'Jeda musik' : 'Putar musik'}
              className="hud-surface pixel-btn p-2.5 rounded-lg hover:bg-[#4b3124] cursor-pointer"
            >
              {isMusicPlaying ? (
                <Volume2 className="w-4 h-4 text-[#f4b942]" />
              ) : (
                <VolumeX className="w-4 h-4 text-[#d6be9e]" />
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                playClickSfx();
                setModal('editor');
              }}
              aria-label="Buka panel editor"
              title="Editor Kado"
              className="hud-surface pixel-btn inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold hover:bg-[#4b3124] cursor-pointer whitespace-nowrap"
            >
              <Settings2 className="w-4 h-4 text-[#f4b942]" aria-hidden="true" />
              <span className="hidden sm:inline">Editor</span>
            </button>
            <button
              type="button"
              onClick={() => {
                playClickSfx();
                setUnlocked(false);
              }}
              aria-label="Lihat kartu QR pembuka"
              title="Kartu QR"
              className="hud-surface pixel-btn p-2.5 rounded-lg hover:bg-[#4b3124] cursor-pointer"
            >
              <QrCode className="w-4 h-4 text-[#e9d5b8]" />
            </button>
          </div>
        </div>

        {/* Bottom Area: Control Hint & Mobile/Tablet Touch Controls */}
        <div className="flex items-end justify-between gap-4">
          {/* Touch D-Pad (shown on narrow screens and touch tablets including landscape) */}
          <div
            className={`pointer-events-auto ${
              isTouchPrimary ? 'grid' : 'grid md:hidden'
            } grid-cols-3 gap-1 sm:gap-1.5 [@media(max-height:560px)]:gap-1 w-28 sm:w-36 [@media(max-height:560px)]:w-28`}
          >
            <div />
            <button
              type="button"
              aria-label="Jalan maju"
              onPointerDown={() => (virtualMoveRef.current = { x: 0, z: -1 })}
              onPointerUp={() => (virtualMoveRef.current = { x: 0, z: 0 })}
              onPointerLeave={() => (virtualMoveRef.current = { x: 0, z: 0 })}
              onPointerCancel={() => (virtualMoveRef.current = { x: 0, z: 0 })}
              className="hud-surface touch-none select-none p-2 sm:p-3 [@media(max-height:560px)]:p-2 rounded-lg flex items-center justify-center active:bg-[#d97706] cursor-pointer"
            >
              <ArrowUp className="w-4 h-4 sm:w-5 sm:h-5 [@media(max-height:560px)]:w-4 [@media(max-height:560px)]:h-4" />
            </button>
            <div />
            <button
              type="button"
              aria-label="Jalan kiri"
              onPointerDown={() => (virtualMoveRef.current = { x: -1, z: 0 })}
              onPointerUp={() => (virtualMoveRef.current = { x: 0, z: 0 })}
              onPointerLeave={() => (virtualMoveRef.current = { x: 0, z: 0 })}
              onPointerCancel={() => (virtualMoveRef.current = { x: 0, z: 0 })}
              className="hud-surface touch-none select-none p-2 sm:p-3 [@media(max-height:560px)]:p-2 rounded-lg flex items-center justify-center active:bg-[#d97706] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5 [@media(max-height:560px)]:w-4 [@media(max-height:560px)]:h-4" />
            </button>
            <button
              type="button"
              aria-label="Jalan mundur"
              onPointerDown={() => (virtualMoveRef.current = { x: 0, z: 1 })}
              onPointerUp={() => (virtualMoveRef.current = { x: 0, z: 0 })}
              onPointerLeave={() => (virtualMoveRef.current = { x: 0, z: 0 })}
              onPointerCancel={() => (virtualMoveRef.current = { x: 0, z: 0 })}
              className="hud-surface touch-none select-none p-2 sm:p-3 [@media(max-height:560px)]:p-2 rounded-lg flex items-center justify-center active:bg-[#d97706] cursor-pointer"
            >
              <ArrowDown className="w-4 h-4 sm:w-5 sm:h-5 [@media(max-height:560px)]:w-4 [@media(max-height:560px)]:h-4" />
            </button>
            <button
              type="button"
              aria-label="Jalan kanan"
              onPointerDown={() => (virtualMoveRef.current = { x: 1, z: 0 })}
              onPointerUp={() => (virtualMoveRef.current = { x: 0, z: 0 })}
              onPointerLeave={() => (virtualMoveRef.current = { x: 0, z: 0 })}
              onPointerCancel={() => (virtualMoveRef.current = { x: 0, z: 0 })}
              className="hud-surface touch-none select-none p-2 sm:p-3 [@media(max-height:560px)]:p-2 rounded-lg flex items-center justify-center active:bg-[#d97706] cursor-pointer"
            >
              <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 [@media(max-height:560px)]:w-4 [@media(max-height:560px)]:h-4" />
            </button>
          </div>

          <p
            className={`${
              isTouchPrimary ? 'hidden' : 'hidden md:block'
            } mx-auto text-xs font-medium text-[#fff6e5] drop-shadow-[0_1px_4px_rgba(15,8,14,0.95)]`}
          >
            WASD / Panah Jalan · Klik Objek atau Tanah · E Interaksi
          </p>

          {/* Touch Interaction Button (bottom-right on mobile and touch tablets) */}
          <button
            type="button"
            disabled={!hint || !hint.visible}
            onClick={() => {
              if (hint && hint.visible) handleInteract(hint.id);
            }}
            aria-label={hint && hint.visible ? `Interaksi dengan ${hint.label}` : 'Tombol interaksi'}
            className={`pointer-events-auto ${
              isTouchPrimary ? 'flex' : 'flex md:hidden'
            } flex-col items-center justify-center gap-0.5 rounded-2xl touch-none select-none px-3.5 py-2.5 sm:px-5 sm:py-3.5 [@media(max-height:560px)]:px-3 [@media(max-height:560px)]:py-2 min-w-[82px] sm:min-w-[104px] [@media(max-height:560px)]:min-w-[78px] max-w-[140px] text-center transition ${
              hint && hint.visible
                ? 'pixel-btn bg-[#d97706] hover:bg-[#e5840d] active:bg-[#b45309] text-white cursor-pointer'
                : 'hud-surface text-[#e0c8ab]/75 opacity-65 cursor-default'
            }`}
          >
            <Hand
              className="w-5 h-5 sm:w-6 sm:h-6 [@media(max-height:560px)]:w-4 [@media(max-height:560px)]:h-4"
              aria-hidden="true"
            />
            <span className="text-[11px] sm:text-xs font-semibold leading-tight">
              Interaksi
            </span>
            {hint && hint.visible && (
              <span className="text-[10px] text-[#fff4d6] leading-tight truncate max-w-full">
                {hint.label}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Projected Floating Interaction Prompt */}
      {hint && hint.visible && !modal && (
        <button
          type="button"
          onClick={() => handleInteract(hint.id)}
          className="fixed z-30 -translate-x-1/2 -translate-y-full hud-surface pixel-btn px-3 py-1.5 rounded-lg text-xs font-semibold text-[#fdf4e3] hover:bg-[#d97706] cursor-pointer whitespace-nowrap"
          style={{ left: `${hint.screenX}px`, top: `${hint.screenY}px` }}
        >
          <span className="text-[#f4b942] mr-1.5">[E]</span>
          <span>{hint.label} · {hint.actionText}</span>
        </button>
      )}

      {/* Subtle Toast Notice */}
      {toast && !modal && (
        <div
          role="status"
          className="fixed bottom-12 left-1/2 -translate-x-1/2 z-30 hud-surface px-4 py-2 rounded-lg text-xs font-medium text-[#fdf4e3]"
        >
          {toast}
        </div>
      )}

      {/* Quest & Story Modals */}
      <BirthdayModals
        modal={modal}
        config={config}
        quest={quest}
        onClose={() => setModal(null)}
        onCollectMailbox={() => {
          setQuest((q) => ({ ...q, readMailbox: true }));
          setModal(null);
          showToast('Petunjuk tersimpan! Cek kios buah di seberang jembatan.');
        }}
        onCollectKey={() => {
          setQuest((q) => ({ ...q, hasKey: true }));
          setModal(null);
          showToast('Kunci didapat! Sekarang pintu rumah bisa dibuka.');
        }}
        onOpenScrollFromRosyid={() => {
          playLetterOpenSfx();
          setQuest((q) => ({ ...q, readScroll: true }));
          setModal('scroll');
        }}
        onFinishScroll={() => {
          setQuest((q) => ({ ...q, readScroll: true }));
          if (!quest.blewCandles) {
            setModal('cake');
          } else {
            setModal(null);
          }
        }}
        onBlowCandles={(wishText) => {
          playCandleBlowSfx();
          setQuest((q) => ({
            ...q,
            readMailbox: true,
            hasKey: true,
            enteredHouse: true,
            talkedToRosyid: true,
            readScroll: true,
            blewCandles: true,
            wishText,
          }));
          window.setTimeout(() => setModal('celebration'), 420);
        }}
        onOpenComputer={(tab = 'surat') => {
          setComputerTab(tab);
          setModal('computer');
        }}
        onReplayQuest={() => {
          setQuest(INITIAL_QUEST_STATE);
          setDismissedStep(null);
          setSceneMode('outdoor');
          setModal(null);
          showToast('Quest dimulai dari awal. Selamat menjelajah lagi!');
        }}
      />

      {/* Retro Desk Computer Mini-OS */}
      {modal === 'computer' && (
        <RetroComputerModal
          config={config}
          initialTab={computerTab}
          isMusicPlaying={isMusicPlaying}
          trackIndex={trackIndex}
          volume={volume}
          onTogglePlay={handleToggleMusic}
          onSelectTrack={handleSelectTrack}
          onVolumeChange={handleVolumeChange}
          onClose={() => setModal(null)}
        />
      )}

      {/* Arcade Tetris */}
      {modal === 'arcade' && (
        <ArcadeTetrisModal
          senderName={config.senderName}
          onClose={() => setModal(null)}
        />
      )}

      {/* Photo Booth 3-Shot Strip */}
      {modal === 'photobooth' && (
        <PhotoBoothModal
          config={config}
          onSaveAvatarColors={handleSaveAvatarColors}
          onClose={() => setModal(null)}
        />
      )}

      {/* Live Editor Panel */}
      {modal === 'editor' && (
        <EditorPanel
          config={config}
          onSave={handleSaveConfig}
          onReset={handleResetConfig}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}
