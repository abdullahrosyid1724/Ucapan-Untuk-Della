import { useCallback, useEffect, useRef, useState } from 'react';
import { X, RotateCcw, ArrowLeft, ArrowRight, ArrowDown, RotateCw, Play, Pause } from 'lucide-react';
import {
  TETRIS_COLS,
  TETRIS_ROWS,
  TETROMINOES,
  TETROMINO_KEYS,
  calculateTetrisScore,
  canPlacePiece,
  clearCompletedLines,
  createEmptyBoard,
  getTetrisDropIntervalMs,
  lockPieceToBoard,
  rotateMatrixCW,
  type ActivePiece,
  type TetrominoType,
} from '../game/rules';
import { loadTetrisBest, saveTetrisBest } from '../utils/storage';
import { playClickSfx } from '../utils/audio';

interface ArcadeTetrisModalProps {
  senderName: string;
  onClose: () => void;
}

function randomPieceType(): TetrominoType {
  return TETROMINO_KEYS[Math.floor(Math.random() * TETROMINO_KEYS.length)];
}

function spawnPiece(type: TetrominoType): ActivePiece {
  const def = TETROMINOES[type];
  const mat = def.matrix.map((row) => row.slice());
  return {
    type,
    matrix: mat,
    x: Math.floor((TETRIS_COLS - mat[0].length) / 2),
    y: 0,
    color: def.color,
  };
}

function MiniPiecePreview({ type }: { type: TetrominoType | null }) {
  if (!type) {
    return <div className="w-16 h-12 rounded bg-[#142019] border border-[#3e5245]" />;
  }
  const def = TETROMINOES[type];
  return (
    <div className="w-16 h-12 rounded bg-[#142019] border border-[#3e5245] flex items-center justify-center p-1">
      <div
        className="grid gap-0.5"
        style={{ gridTemplateColumns: `repeat(${def.matrix[0].length}, 10px)` }}
      >
        {def.matrix.flatMap((row, r) =>
          row.map((cell, c) => (
            <div
              key={`${r}-${c}`}
              className="w-2.5 h-2.5 rounded-[1px]"
              style={{
                backgroundColor: cell ? def.color : 'transparent',
                border: cell ? '1px solid rgba(255,255,255,0.28)' : 'none',
              }}
            />
          ))
        )}
      </div>
    </div>
  );
}

export function ArcadeTetrisModal({ senderName, onClose }: ArcadeTetrisModalProps) {
  const [board, setBoard] = useState(() => createEmptyBoard());
  const [active, setActive] = useState<ActivePiece>(() => spawnPiece(randomPieceType()));
  const [nextType, setNextType] = useState<TetrominoType>(() => randomPieceType());
  const [holdType, setHoldType] = useState<TetrominoType | null>(null);
  const [canHold, setCanHold] = useState(true);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => loadTetrisBest());
  const [lines, setLines] = useState(0);
  const [level, setLevel] = useState(1);
  const [paused, setPaused] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  const stateRef = useRef({ board, active, nextType, holdType, canHold, score, lines, level, paused, gameOver });
  stateRef.current = { board, active, nextType, holdType, canHold, score, lines, level, paused, gameOver };

  const resetGame = useCallback(() => {
    playClickSfx();
    const first = randomPieceType();
    const second = randomPieceType();
    setBoard(createEmptyBoard());
    setActive(spawnPiece(first));
    setNextType(second);
    setHoldType(null);
    setCanHold(true);
    setScore(0);
    setLines(0);
    setLevel(1);
    setPaused(false);
    setGameOver(false);
  }, []);

  const stepDown = useCallback(() => {
    const s = stateRef.current;
    if (s.paused || s.gameOver) return;
    if (canPlacePiece(s.board, s.active, 0, 1)) {
      setActive((p) => ({ ...p, y: p.y + 1 }));
    } else {
      const locked = lockPieceToBoard(s.board, s.active);
      const { board: cleared, linesCleared } = clearCompletedLines(locked);
      const newLines = s.lines + linesCleared;
      const newLevel = Math.floor(newLines / 8) + 1;
      const added = linesCleared > 0 ? calculateTetrisScore(linesCleared, s.level) : 10;
      const newScore = s.score + added;

      setBoard(cleared);
      setLines(newLines);
      setLevel(newLevel);
      setScore(newScore);
      setCanHold(true);
      if (newScore > best) {
        setBest(newScore);
        saveTetrisBest(newScore);
      }

      const incoming = spawnPiece(s.nextType);
      setNextType(randomPieceType());
      if (!canPlacePiece(cleared, incoming, 0, 0)) {
        setGameOver(true);
      } else {
        setActive(incoming);
      }
    }
  }, [best]);

  const moveX = useCallback((dx: number) => {
    const s = stateRef.current;
    if (s.paused || s.gameOver) return;
    if (canPlacePiece(s.board, s.active, dx, 0)) {
      setActive((p) => ({ ...p, x: p.x + dx }));
    }
  }, []);

  const rotate = useCallback(() => {
    const s = stateRef.current;
    if (s.paused || s.gameOver) return;
    const rotated = rotateMatrixCW(s.active.matrix);
    if (canPlacePiece(s.board, s.active, 0, 0, rotated)) {
      setActive((p) => ({ ...p, matrix: rotated }));
    } else if (canPlacePiece(s.board, s.active, -1, 0, rotated)) {
      setActive((p) => ({ ...p, x: p.x - 1, matrix: rotated }));
    } else if (canPlacePiece(s.board, s.active, 1, 0, rotated)) {
      setActive((p) => ({ ...p, x: p.x + 1, matrix: rotated }));
    }
  }, []);

  const hardDrop = useCallback(() => {
    const s = stateRef.current;
    if (s.paused || s.gameOver) return;
    let dy = 0;
    while (canPlacePiece(s.board, s.active, 0, dy + 1)) dy += 1;
    const dropped = { ...s.active, y: s.active.y + dy };
    const locked = lockPieceToBoard(s.board, dropped);
    const { board: cleared, linesCleared } = clearCompletedLines(locked);
    const newLines = s.lines + linesCleared;
    const newLevel = Math.floor(newLines / 8) + 1;
    const newScore = s.score + dy * 2 + calculateTetrisScore(linesCleared, s.level);
    setBoard(cleared);
    setLines(newLines);
    setLevel(newLevel);
    setScore(newScore);
    setCanHold(true);
    if (newScore > best) {
      setBest(newScore);
      saveTetrisBest(newScore);
    }
    const incoming = spawnPiece(s.nextType);
    setNextType(randomPieceType());
    if (!canPlacePiece(cleared, incoming, 0, 0)) {
      setGameOver(true);
    } else {
      setActive(incoming);
    }
  }, [best]);

  const holdPiece = useCallback(() => {
    const s = stateRef.current;
    if (s.paused || s.gameOver || !s.canHold) return;
    const currentType = s.active.type;
    if (s.holdType) {
      setActive(spawnPiece(s.holdType));
    } else {
      setActive(spawnPiece(s.nextType));
      setNextType(randomPieceType());
    }
    setHoldType(currentType);
    setCanHold(false);
  }, []);

  useEffect(() => {
    const interval = getTetrisDropIntervalMs(level);
    const id = window.setInterval(stepDown, interval);
    return () => window.clearInterval(id);
  }, [level, stepDown]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (['arrowleft', 'arrowright', 'arrowdown', 'arrowup', ' '].includes(k)) {
        e.preventDefault();
      }
      if (k === 'arrowleft' || k === 'a') moveX(-1);
      else if (k === 'arrowright' || k === 'd') moveX(1);
      else if (k === 'arrowdown' || k === 's') stepDown();
      else if (k === 'arrowup' || k === 'w' || k === 'x') rotate();
      else if (k === ' ') hardDrop();
      else if (k === 'c') holdPiece();
      else if (k === 'p') setPaused((p) => !p);
      else if (k === 'escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [moveX, stepDown, rotate, hardDrop, holdPiece, onClose]);

  // Compose render grid
  const displayGrid = board.map((row) => row.slice());
  if (!gameOver) {
    for (let r = 0; r < active.matrix.length; r++) {
      for (let c = 0; c < active.matrix[r].length; c++) {
        if (!active.matrix[r][c]) continue;
        const nx = active.x + c;
        const ny = active.y + r;
        if (ny >= 0 && ny < TETRIS_ROWS && nx >= 0 && nx < TETRIS_COLS) {
          displayGrid[ny][nx] = active.color;
        }
      }
    }
  }

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-3 [@media(max-height:560px)]:p-1.5 bg-[#150f16]/82"
      role="dialog"
      aria-modal="true"
      aria-label="Mesin Arcade Susun Balok"
    >
      <div className="wood-panel animate-modal-in w-full max-w-xl [@media(max-height:560px)]:max-w-2xl rounded-2xl p-4 sm:p-5 [@media(max-height:560px)]:p-2.5 max-h-[94dvh] [@media(max-height:560px)]:max-h-[96dvh] overflow-y-auto cozy-scroll bg-[#263f32] border-[#192820]">
        <div className="flex items-center justify-between mb-3 [@media(max-height:560px)]:mb-1.5">
          <div>
            <p className="font-[var(--font-pixel)] text-xs [@media(max-height:560px)]:text-[11px] text-[#f4b942]">SENJA ARCADE</p>
            <p className="text-[11px] [@media(max-height:560px)]:hidden text-[#cfe0d5]">Edisi santai dari {senderName}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? 'Lanjutkan permainan' : 'Jeda permainan'}
              className="pixel-btn p-1.5 rounded-lg bg-[#476856] text-white cursor-pointer"
            >
              {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={resetGame}
              aria-label="Ulangi permainan"
              className="pixel-btn p-1.5 rounded-lg bg-[#d97706] text-white cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup arcade"
              className="pixel-btn p-1.5 rounded-lg bg-[#c95244] text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row [@media(max-height:560px)]:flex-row items-center sm:items-start [@media(max-height:560px)]:items-center justify-center gap-4 [@media(max-height:560px)]:gap-3.5">
          {/* Left Info Panel */}
          <div className="flex sm:flex-col [@media(max-height:560px)]:flex-col gap-3 [@media(max-height:560px)]:gap-2 w-full sm:w-28 [@media(max-height:560px)]:w-28 justify-between">
            <div className="rounded-lg bg-[#1c2f25] border-2 border-[#4d6e5b] p-2.5 [@media(max-height:560px)]:p-2 text-center">
              <p className="text-[10px] text-[#b4ccb9]">SIMPAN (C)</p>
              <div className="mt-1 flex justify-center">
                <MiniPiecePreview type={holdType} />
              </div>
            </div>
            <div className="rounded-lg bg-[#1c2f25] border-2 border-[#4d6e5b] p-2.5 [@media(max-height:560px)]:p-2 space-y-1.5 [@media(max-height:560px)]:space-y-1 text-xs tabular-nums min-w-[100px] sm:min-w-0">
              <div className="flex justify-between gap-3">
                <span className="text-[#a8c4b0]">Skor</span>
                <span className="font-mono font-bold text-[#f4b942]">{score}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-[#a8c4b0]">Rekor</span>
                <span className="font-mono text-[#fdf4e3]">{best}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-[#a8c4b0]">Baris</span>
                <span className="font-mono text-[#fdf4e3]">{lines}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-[#a8c4b0]">Level</span>
                <span className="font-mono text-[#fdf4e3]">{level}</span>
              </div>
            </div>
          </div>

          {/* Main Grid */}
          <div className="relative rounded-lg bg-[#101c16] border-3 border-[#8f6b47] p-1 shrink-0">
            <div
              className="grid gap-[1px] [@media(max-height:560px)]:h-[calc(96dvh-78px)] [@media(max-height:560px)]:w-[calc((96dvh-78px)/2)]"
              style={{
                gridTemplateColumns: `repeat(${TETRIS_COLS}, minmax(0, 1fr))`,
                gridTemplateRows: `repeat(${TETRIS_ROWS}, minmax(0, 1fr))`,
              }}
            >
              {displayGrid.flatMap((row, r) =>
                row.map((color, c) => (
                  <div
                    key={`${r}-${c}`}
                    className="w-[18px] sm:w-[22px] [@media(max-height:560px)]:w-full aspect-square rounded-[2px]"
                    style={{
                      backgroundColor: color ?? '#17271f',
                      border: color ? '1px solid rgba(255,255,255,0.32)' : '1px solid rgba(255,255,255,0.03)',
                    }}
                  />
                ))
              )}
            </div>

            {(paused || gameOver) && (
              <div className="absolute inset-0 bg-[#101c16]/86 flex flex-col items-center justify-center p-4 text-center rounded">
                <p className="font-[var(--font-display)] text-2xl [@media(max-height:560px)]:text-lg font-bold text-[#f4b942]">
                  {gameOver ? 'Permainan Selesai' : 'Dijeda'}
                </p>
                <p className="text-xs text-[#e0eadf] mt-1 font-mono tabular-nums">
                  Skor akhir: {score}
                </p>
                <button
                  type="button"
                  onClick={gameOver ? resetGame : () => setPaused(false)}
                  className="pixel-btn mt-4 [@media(max-height:560px)]:mt-2.5 px-4 py-2 rounded-lg bg-[#d97706] text-white text-xs font-semibold cursor-pointer"
                >
                  {gameOver ? 'Main Lagi' : 'Lanjutkan'}
                </button>
              </div>
            )}
          </div>

          {/* Right Preview Panel + Inline Touch Controls on Mobile Landscape */}
          <div className="hidden sm:flex [@media(max-height:560px)]:flex flex-col gap-3 [@media(max-height:560px)]:gap-2 w-28 [@media(max-height:560px)]:w-44">
            <div className="rounded-lg bg-[#1c2f25] border-2 border-[#4d6e5b] p-2.5 [@media(max-height:560px)]:p-2 text-center">
              <p className="text-[10px] text-[#b4ccb9]">BERIKUT</p>
              <div className="mt-1 flex justify-center">
                <MiniPiecePreview type={nextType} />
              </div>
            </div>
            <div className="text-[11px] [@media(max-height:560px)]:hidden text-[#bfd4c4] leading-relaxed px-1">
              <p>← → Geser</p>
              <p>↑ Putar</p>
              <p>↓ Turun</p>
              <p>Spasi Jatuhkan</p>
              <p>C Simpan</p>
            </div>
            {/* Compact right-side touch controls shown only on short landscape screens */}
            <div className="hidden [@media(max-height:560px)]:flex flex-col gap-1.5 items-center">
              <div className="grid grid-cols-3 gap-1.5 w-full">
                <button
                  type="button"
                  onClick={() => moveX(-1)}
                  aria-label="Geser kiri"
                  className="pixel-btn p-2 rounded-lg bg-[#476856] text-white flex items-center justify-center cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={rotate}
                  aria-label="Putar balok"
                  className="pixel-btn p-2 rounded-lg bg-[#476856] text-white flex items-center justify-center cursor-pointer"
                >
                  <RotateCw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => moveX(1)}
                  aria-label="Geser kanan"
                  className="pixel-btn p-2 rounded-lg bg-[#476856] text-white flex items-center justify-center cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1.5 w-full">
                <button
                  type="button"
                  onClick={stepDown}
                  aria-label="Turunkan balok"
                  className="pixel-btn py-2 rounded-lg bg-[#476856] text-white text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                  <span>Turun</span>
                </button>
                <button
                  type="button"
                  onClick={hardDrop}
                  className="pixel-btn py-2 rounded-lg bg-[#d97706] text-white text-xs font-semibold cursor-pointer"
                >
                  Jatuhkan
                </button>
              </div>
              <p className="text-[10px] text-[#bfd4c4] text-center leading-tight">
                ← → ↑ ↓ · Spasi · C Simpan
              </p>
            </div>
          </div>
        </div>

        {/* Touch controls for mobile portrait / mouse (hidden on short landscape where they sit on the right) */}
        <div className="mt-4 [@media(max-height:560px)]:hidden flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => moveX(-1)}
            aria-label="Geser kiri"
            className="pixel-btn p-2.5 rounded-lg bg-[#476856] text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={rotate}
            aria-label="Putar balok"
            className="pixel-btn p-2.5 rounded-lg bg-[#476856] text-white cursor-pointer"
          >
            <RotateCw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={stepDown}
            aria-label="Turunkan balok"
            className="pixel-btn p-2.5 rounded-lg bg-[#476856] text-white cursor-pointer"
          >
            <ArrowDown className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => moveX(1)}
            aria-label="Geser kanan"
            className="pixel-btn p-2.5 rounded-lg bg-[#476856] text-white cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={hardDrop}
            className="pixel-btn px-3 py-2.5 rounded-lg bg-[#d97706] text-white text-xs font-semibold cursor-pointer"
          >
            Jatuhkan
          </button>
        </div>
      </div>
    </div>
  );
}
