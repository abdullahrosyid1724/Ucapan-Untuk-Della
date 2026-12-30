import type { GiftConfig, QuestState, SceneMode } from '../types/gift';

export const INITIAL_QUEST_STATE: QuestState = {
  readMailbox: false,
  triedDoor: false,
  hasKey: false,
  enteredHouse: false,
  talkedToRosyid: false,
  readScroll: false,
  blewCandles: false,
  wishText: '',
};

export interface QuestObjective {
  step: number;
  total: number;
  title: string;
  hint: string;
  completed: boolean;
}

export function getActiveQuestObjective(quest: QuestState, scene: SceneMode): QuestObjective {
  if (!quest.readMailbox) {
    return {
      step: 1,
      total: 5,
      title: 'Baca surat di kotak surat',
      hint: 'Hampiri atau klik kotak surat bertanda seru di dekat jalan setapak.',
      completed: false,
    };
  }
  if (!quest.hasKey) {
    return {
      step: 2,
      total: 5,
      title: 'Temukan kunci rumah',
      hint: 'Cek seberang jembatan sungai di kios buah untuk mencari kunci kuningan.',
      completed: false,
    };
  }
  if (!quest.enteredHouse || scene === 'outdoor') {
    if (!quest.readScroll || !quest.blewCandles) {
      return {
        step: 3,
        total: 5,
        title: 'Masuk ke rumah hangat',
        hint: 'Gunakan kunci untuk membuka pintu rumah di ujung jalan batu.',
        completed: false,
      };
    }
  }
  if (!quest.talkedToRosyid || !quest.readScroll) {
    return {
      step: 4,
      total: 5,
      title: 'Temui Rosyid & baca surat',
      hint: 'Ajak bicara Rosyid di dalam ruang tamu untuk membuka gulungan surat.',
      completed: false,
    };
  }
  if (!quest.blewCandles) {
    return {
      step: 5,
      total: 5,
      title: 'Tiup lilin kue ulang tahun',
      hint: 'Klik kue di atas meja tamu, buat harapan, lalu tiup lilinnya.',
      completed: false,
    };
  }
  return {
    step: 5,
    total: 5,
    title: 'Selamat menikmati senja',
    hint: 'Buka komputer mini, main arcade, atau foto 3 jepret di halaman.',
    completed: true,
  };
}

export function normalizeSecretCode(value: string): string {
  return value.trim().replace(/\s+/g, '').toUpperCase();
}

export function verifySecretCode(input: string, expected: string): boolean {
  const cleanExpected = normalizeSecretCode(expected);
  if (!cleanExpected) return true;
  return normalizeSecretCode(input) === cleanExpected;
}

export interface AabbCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface WalkBounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export function resolveWalkPosition(
  curX: number,
  curZ: number,
  nextX: number,
  nextZ: number,
  radius: number,
  bounds: WalkBounds,
  colliders: AabbCollider[]
): { x: number; z: number } {
  let x = Math.max(bounds.minX + radius, Math.min(bounds.maxX - radius, nextX));
  let z = Math.max(bounds.minZ + radius, Math.min(bounds.maxZ - radius, nextZ));

  for (const box of colliders) {
    const insideX = x + radius > box.minX && x - radius < box.maxX;
    const insideZ = z + radius > box.minZ && z - radius < box.maxZ;
    if (insideX && insideZ) {
      const tryOnlyX = curZ + radius > box.minZ && curZ - radius < box.maxZ;
      const tryOnlyZ = curX + radius > box.minX && curX - radius < box.maxX;
      if (!tryOnlyX) {
        z = curZ;
      } else if (!tryOnlyZ) {
        x = curX;
      } else {
        x = curX;
        z = curZ;
      }
    }
  }
  return { x, z };
}

export function sanitizeGiftConfig(raw: unknown, fallback: GiftConfig): GiftConfig {
  if (!raw || typeof raw !== 'object') return fallback;
  const obj = raw as Partial<GiftConfig>;
  return {
    ...fallback,
    ...obj,
    recipientName: typeof obj.recipientName === 'string' && obj.recipientName.trim() ? obj.recipientName.trim() : fallback.recipientName,
    recipientNickname: typeof obj.recipientNickname === 'string' && obj.recipientNickname.trim() ? obj.recipientNickname.trim() : fallback.recipientNickname,
    senderName: typeof obj.senderName === 'string' && obj.senderName.trim() ? obj.senderName.trim() : fallback.senderName,
    occasionTitle: typeof obj.occasionTitle === 'string' ? obj.occasionTitle : fallback.occasionTitle,
    secretCode: typeof obj.secretCode === 'string' ? obj.secretCode : fallback.secretCode,
    showCodeHint: typeof obj.showCodeHint === 'boolean' ? obj.showCodeHint : fallback.showCodeHint,
    photos: Array.isArray(obj.photos) && obj.photos.length > 0 ? obj.photos : fallback.photos,
    tracks: Array.isArray(obj.tracks) && obj.tracks.length > 0 ? obj.tracks : fallback.tracks,
    notes: Array.isArray(obj.notes) && obj.notes.length > 0 ? obj.notes : fallback.notes,
  };
}

// ==========================================
// Pure Tetris / Block Puzzle Game Logic
// ==========================================

export const TETRIS_COLS = 10;
export const TETRIS_ROWS = 18;

export type TetrominoType = 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L';

export interface ActivePiece {
  type: TetrominoType;
  matrix: number[][];
  x: number;
  y: number;
  color: string;
}

export const TETROMINOES: Record<TetrominoType, { matrix: number[][]; color: string }> = {
  I: {
    color: '#4ea8de',
    matrix: [
      [0, 0, 0, 0],
      [1, 1, 1, 1],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
  },
  O: {
    color: '#f4b942',
    matrix: [
      [1, 1],
      [1, 1],
    ],
  },
  T: {
    color: '#c87dd9',
    matrix: [
      [0, 1, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
  },
  S: {
    color: '#6ec27c',
    matrix: [
      [0, 1, 1],
      [1, 1, 0],
      [0, 0, 0],
    ],
  },
  Z: {
    color: '#e36b64',
    matrix: [
      [1, 1, 0],
      [0, 1, 1],
      [0, 0, 0],
    ],
  },
  J: {
    color: '#5a7fd6',
    matrix: [
      [1, 0, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
  },
  L: {
    color: '#eb8f47',
    matrix: [
      [0, 0, 1],
      [1, 1, 1],
      [0, 0, 0],
    ],
  },
};

export const TETROMINO_KEYS: TetrominoType[] = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];

export type TetrisBoard = (string | null)[][];

export function createEmptyBoard(rows = TETRIS_ROWS, cols = TETRIS_COLS): TetrisBoard {
  return Array.from({ length: rows }, () => Array<string | null>(cols).fill(null));
}

export function rotateMatrixCW(matrix: number[][]): number[][] {
  const n = matrix.length;
  const result = Array.from({ length: n }, () => Array<number>(n).fill(0));
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      result[c][n - 1 - r] = matrix[r][c];
    }
  }
  return result;
}

export function canPlacePiece(board: TetrisBoard, piece: ActivePiece, offsetX = 0, offsetY = 0, overrideMatrix?: number[][]): boolean {
  const mat = overrideMatrix ?? piece.matrix;
  const rows = board.length;
  const cols = board[0].length;
  for (let r = 0; r < mat.length; r++) {
    for (let c = 0; c < mat[r].length; c++) {
      if (!mat[r][c]) continue;
      const nx = piece.x + c + offsetX;
      const ny = piece.y + r + offsetY;
      if (nx < 0 || nx >= cols || ny >= rows) return false;
      if (ny >= 0 && board[ny][nx] !== null) return false;
    }
  }
  return true;
}

export function lockPieceToBoard(board: TetrisBoard, piece: ActivePiece): TetrisBoard {
  const next = board.map((row) => row.slice());
  for (let r = 0; r < piece.matrix.length; r++) {
    for (let c = 0; c < piece.matrix[r].length; c++) {
      if (!piece.matrix[r][c]) continue;
      const nx = piece.x + c;
      const ny = piece.y + r;
      if (ny >= 0 && ny < next.length && nx >= 0 && nx < next[0].length) {
        next[ny][nx] = piece.color;
      }
    }
  }
  return next;
}

export function clearCompletedLines(board: TetrisBoard): { board: TetrisBoard; linesCleared: number } {
  const cols = board[0].length;
  const kept = board.filter((row) => row.some((cell) => cell === null));
  const linesCleared = board.length - kept.length;
  const newRows = Array.from({ length: linesCleared }, () => Array<string | null>(cols).fill(null));
  return { board: [...newRows, ...kept], linesCleared };
}

export function calculateTetrisScore(linesCleared: number, level: number): number {
  const base = [0, 100, 300, 500, 800][Math.min(linesCleared, 4)] ?? 800;
  return base * Math.max(1, level);
}

export function getTetrisDropIntervalMs(level: number): number {
  return Math.max(130, 720 - (Math.max(1, level) - 1) * 60);
}
