import { DEFAULT_GIFT_CONFIG } from '../data/defaultGift';
import { sanitizeGiftConfig } from '../game/rules';
import type { GiftConfig } from '../types/gift';

const STORAGE_KEY = 'senja_della_gift_config_v1';
const TETRIS_BEST_KEY = 'senja_della_tetris_best_v1';

export function loadGiftConfig(): GiftConfig {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_GIFT_CONFIG;
    const parsed: unknown = JSON.parse(raw);
    return sanitizeGiftConfig(parsed, DEFAULT_GIFT_CONFIG);
  } catch {
    return DEFAULT_GIFT_CONFIG;
  }
}

export function saveGiftConfig(config: GiftConfig): { ok: boolean; error?: string } {
  try {
    const serialized = JSON.stringify(config);
    window.localStorage.setItem(STORAGE_KEY, serialized);
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: 'Penyimpanan browser penuh. Coba kurangi ukuran foto atau pakai tautan gambar/musik.',
    };
  }
}

export function resetGiftConfig(): GiftConfig {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  return DEFAULT_GIFT_CONFIG;
}

export function loadTetrisBest(): number {
  try {
    const val = Number(window.localStorage.getItem(TETRIS_BEST_KEY) ?? '0');
    return Number.isFinite(val) && val > 0 ? Math.floor(val) : 0;
  } catch {
    return 0;
  }
}

export function saveTetrisBest(score: number): void {
  try {
    const prev = loadTetrisBest();
    if (score > prev) {
      window.localStorage.setItem(TETRIS_BEST_KEY, String(Math.floor(score)));
    }
  } catch {
    // Ignore storage errors
  }
}

/**
 * Compress an uploaded image file to a clean JPEG dataURL so it saves smoothly in localStorage.
 */
export function compressImageFile(file: File, maxWidth = 960, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Format gambar tidak didukung.'));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / Math.max(1, img.width));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas tidak tersedia.'));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Read an audio file as a dataURL (limited to reasonable size for localStorage persistence).
 */
export function readAudioFileAsDataUrl(file: File, maxBytes = 2_800_000): Promise<string> {
  return new Promise((resolve, reject) => {
    if (file.size > maxBytes) {
      reject(new Error('Ukuran file audio terlalu besar (maksimal ~2.6 MB untuk simpan lokal). Gunakan tautan audio URL untuk file lebih besar.'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file audio.'));
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(file);
  });
}
