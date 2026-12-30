import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  X,
  Save,
  Plus,
  Trash2,
  Upload,
  Download,
  RotateCcw,
  KeyRound,
  Mail,
  Image as ImageIcon,
  Music,
  StickyNote,
  QrCode,
} from 'lucide-react';
import type { BuiltInMelodyId, GiftConfig } from '../types/gift';
import { HIJAB_PALETTE, OUTFIT_PALETTE } from '../data/defaultGift';
import { compressImageFile, readAudioFileAsDataUrl } from '../utils/storage';
import { sanitizeGiftConfig } from '../game/rules';
import { DEFAULT_GIFT_CONFIG } from '../data/defaultGift';

type EditorTab = 'umum' | 'surat' | 'album' | 'musik' | 'catatan' | 'kartu';

interface EditorPanelProps {
  config: GiftConfig;
  onSave: (next: GiftConfig) => { ok: boolean; error?: string };
  onReset: () => void;
  onClose: () => void;
}

const BUILTIN_MELODIES: { id: BuiltInMelodyId; label: string }[] = [
  { id: 'senja_lullaby', label: 'Lagu Senja (Kotak Musik Hangat)' },
  { id: 'kotak_musik', label: 'Kecil Tapi Berarti (Akustik Lembut)' },
  { id: 'hujan_hangat', label: 'Sore di Beranda (Lo-fi Lambat)' },
];

export function EditorPanel({ config, onSave, onReset, onClose }: EditorPanelProps) {
  const [tab, setTab] = useState<EditorTab>('umum');
  const [draft, setDraft] = useState<GiftConfig>(() => JSON.parse(JSON.stringify(config)));
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState('');

  useEffect(() => {
    const shareUrl = `${window.location.origin}${window.location.pathname}`;
    QRCode.toDataURL(shareUrl, {
      width: 240,
      margin: 2,
      color: { dark: '#3a2314', light: '#fbf2de' },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));
  }, [draft.secretCode]);

  const showMsg = (type: 'ok' | 'err', text: string) => {
    setFeedback({ type, text });
    window.setTimeout(() => setFeedback(null), 4000);
  };

  const handleSave = () => {
    const res = onSave(draft);
    if (res.ok) {
      showMsg('ok', 'Semua perubahan berhasil disimpan!');
    } else {
      showMsg('err', res.error ?? 'Gagal menyimpan perubahan.');
    }
  };

  const handlePhotoUpload = async (photoIdx: number, file: File | undefined) => {
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      setDraft((prev) => {
        const photos = prev.photos.slice();
        photos[photoIdx] = { ...photos[photoIdx], imageUrl: compressed };
        return { ...prev, photos };
      });
      showMsg('ok', 'Foto siap disimpan. Klik tombol Simpan Perubahan.');
    } catch (err) {
      showMsg('err', err instanceof Error ? err.message : 'Gagal memuat foto.');
    }
  };

  const handleAudioUpload = async (trackIdx: number, file: File | undefined) => {
    if (!file) return;
    try {
      const dataUrl = await readAudioFileAsDataUrl(file);
      setDraft((prev) => {
        const tracks = prev.tracks.slice();
        tracks[trackIdx] = { ...tracks[trackIdx], audioUrl: dataUrl, audioName: file.name };
        return { ...prev, tracks };
      });
      showMsg('ok', `Audio “${file.name}” berhasil dimuat. Klik Simpan Perubahan.`);
    } catch (err) {
      showMsg('err', err instanceof Error ? err.message : 'Gagal memuat file audio.');
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kado-${draft.recipientNickname.toLowerCase().replace(/\s+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        setDraft(sanitizeGiftConfig(parsed, DEFAULT_GIFT_CONFIG));
        showMsg('ok', 'Konfigurasi berhasil diimpor. Klik Simpan Perubahan.');
      } catch {
        showMsg('err', 'File JSON tidak valid.');
      }
    };
    reader.readAsText(file);
  };

  const handleDownloadQrCard = async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 760;
    canvas.height = 420;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, 760, 420);
    grad.addColorStop(0, '#3a2736');
    grad.addColorStop(0.55, '#8c4b47');
    grad.addColorStop(1, '#d98a52');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 760, 420);

    ctx.fillStyle = '#fbf2de';
    ctx.strokeStyle = '#3a2314';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.roundRect(36, 36, 688, 348, 22);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#9a5526';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(`KADO DIGITAL · ${draft.occasionTitle.toUpperCase()}`, 72, 92);

    ctx.fillStyle = '#3a2314';
    ctx.font = 'bold 42px sans-serif';
    ctx.fillText(draft.recipientName, 72, 152);

    ctx.fillStyle = '#5c3c24';
    ctx.font = '20px sans-serif';
    ctx.fillText(`Dari: ${draft.senderName}`, 72, 196);

    ctx.fillStyle = '#f3e4c3';
    ctx.strokeStyle = '#9c744c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(72, 240, 320, 82, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#7b5231';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('KODE RAHASIA', 94, 270);
    ctx.fillStyle = '#3a2314';
    ctx.font = 'bold 28px monospace';
    ctx.fillText(draft.secretCode || 'BEBAS', 94, 306);

    if (qrDataUrl) {
      const qrImg = new Image();
      qrImg.onload = () => {
        ctx.drawImage(qrImg, 476, 98, 204, 204);
        ctx.fillStyle = '#6b4528';
        ctx.font = '14px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Pindai untuk membuka dunia senja', 578, 328);
        const link = document.createElement('a');
        link.download = `kartu-kado-${draft.recipientNickname.toLowerCase()}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
      };
      qrImg.src = qrDataUrl;
    }
  };

  const tabs: { id: EditorTab; label: string; icon: typeof KeyRound }[] = [
    { id: 'umum', label: 'Umum & Kode', icon: KeyRound },
    { id: 'surat', label: 'Surat & Dialog', icon: Mail },
    { id: 'album', label: 'Album Foto', icon: ImageIcon },
    { id: 'musik', label: 'Musik & Audio', icon: Music },
    { id: 'catatan', label: 'Catatan', icon: StickyNote },
    { id: 'kartu', label: 'Kartu & Ekspor', icon: QrCode },
  ];

  const inputCls =
    'w-full px-3 py-2 rounded-lg bg-[#fffaf0] border-2 border-[#bfa076] text-[#3a2314] text-sm focus:outline-none focus:border-[#d97706]';
  const labelCls = 'block text-xs font-semibold text-[#6b4528] mb-1';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-[#150e16]/82"
      role="dialog"
      aria-modal="true"
      aria-label="Panel Editor Kado Digital"
    >
      <div className="parchment-panel animate-modal-in w-full max-w-4xl rounded-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="bg-[#3e271a] text-[#fdf4e3] px-5 py-3.5 flex items-center justify-between gap-4 border-b-2 border-[#22140d]">
          <div>
            <h2 className="font-[var(--font-display)] text-lg sm:text-xl font-bold leading-tight">
              Panel Editor Kado
            </h2>
            <p className="text-xs text-[#dfc6a1]">
              Ubah teks, foto, lagu, dan kode rahasia kapan saja
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleSave}
              className="pixel-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#d97706] hover:bg-[#e5840d] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              <Save className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Simpan Perubahan</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup panel editor"
              className="pixel-btn p-2 rounded-lg bg-[#c95244] text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-[#edd8b1] border-b-2 border-[#bfa076] px-3 py-2 flex items-center gap-1.5 overflow-x-auto">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`pixel-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                  active ? 'bg-[#3e271a] text-[#fdf4e3]' : 'bg-[#fbf2de] text-[#3a2314]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {feedback ? (
          <div
            role="status"
            className={`px-5 py-2 text-xs font-semibold ${
              feedback.type === 'ok'
                ? 'bg-[#d9edd1] text-[#28471f] border-b border-[#8bb57b]'
                : 'bg-[#fadbd8] text-[#7a211b] border-b border-[#d98880]'
            }`}
          >
            {feedback.text}
          </div>
        ) : null}

        {/* Form Body */}
        <div className="flex-1 overflow-y-auto cozy-scroll p-5 space-y-5">
          {tab === 'umum' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelCls} htmlFor="ed-rec">Nama Lengkap Penerima</label>
                <input
                  id="ed-rec"
                  className={inputCls}
                  value={draft.recipientName}
                  onChange={(e) => setDraft({ ...draft, recipientName: e.target.value })}
                />
              </div>
              <div>
                <label className={labelCls} htmlFor="ed-nick">Nama Panggilan</label>
                <input
                  id="ed-nick"
                  className={inputCls}
                  value={draft.recipientNickname}
                  onChange={(e) => setDraft({ ...draft, recipientNickname: e.target.value })}
                />
              </div>
              <div>
                <label className={labelCls} htmlFor="ed-sender">Nama Pengirim</label>
                <input
                  id="ed-sender"
                  className={inputCls}
                  value={draft.senderName}
                  onChange={(e) => setDraft({ ...draft, senderName: e.target.value })}
                />
              </div>
              <div>
                <label className={labelCls} htmlFor="ed-occ">Momen Spesial</label>
                <input
                  id="ed-occ"
                  className={inputCls}
                  value={draft.occasionTitle}
                  onChange={(e) => setDraft({ ...draft, occasionTitle: e.target.value })}
                />
              </div>
              <div>
                <label className={labelCls} htmlFor="ed-code">Kode Rahasia Masuk</label>
                <input
                  id="ed-code"
                  className={`${inputCls} font-mono uppercase`}
                  value={draft.secretCode}
                  onChange={(e) => setDraft({ ...draft, secretCode: e.target.value })}
                  placeholder="Kosongkan jika bebas masuk"
                />
              </div>
              <div className="flex items-end pb-2">
                <label className="flex items-center gap-2 text-xs font-semibold text-[#4f3422] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.showCodeHint}
                    onChange={(e) => setDraft({ ...draft, showCodeHint: e.target.checked })}
                    className="w-4 h-4 accent-[#d97706]"
                  />
                  <span>Tampilkan petunjuk kode di halaman depan</span>
                </label>
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls} htmlFor="ed-head">Judul Kartu Pembuka</label>
                <input
                  id="ed-head"
                  className={inputCls}
                  value={draft.cardHeadline}
                  onChange={(e) => setDraft({ ...draft, cardHeadline: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls} htmlFor="ed-sub">Subjudul Kartu Pembuka</label>
                <textarea
                  id="ed-sub"
                  rows={2}
                  className={inputCls}
                  value={draft.cardSubtitle}
                  onChange={(e) => setDraft({ ...draft, cardSubtitle: e.target.value })}
                />
              </div>
              <div>
                <p className={labelCls}>Warna Hijab Karakter Utama</p>
                <div className="flex flex-wrap gap-2 mt-1">
                  {HIJAB_PALETTE.map((h) => (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => setDraft({ ...draft, avatarHijabColor: h.color })}
                      aria-label={`Hijab ${h.label}`}
                      className={`w-8 h-8 rounded-full border-2 cursor-pointer ${
                        draft.avatarHijabColor === h.color ? 'border-[#3a2314] ring-2 ring-[#d97706]' : 'border-[#9c744c]'
                      }`}
                      style={{ backgroundColor: h.color }}
                    />
                  ))}
                </div>
              </div>
              <div>
                <p className={labelCls}>Warna Baju Karakter Utama</p>
                <div className="flex flex-wrap gap-2 mt-1">
                  {OUTFIT_PALETTE.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => setDraft({ ...draft, avatarOutfitColor: o.color })}
                      aria-label={`Baju ${o.label}`}
                      className={`w-8 h-8 rounded-full border-2 cursor-pointer ${
                        draft.avatarOutfitColor === o.color ? 'border-[#3a2314] ring-2 ring-[#d97706]' : 'border-[#9c744c]'
                      }`}
                      style={{ backgroundColor: o.color }}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'surat' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls} htmlFor="ed-mb-title">Judul Surat Kotak Pos</label>
                  <input
                    id="ed-mb-title"
                    className={inputCls}
                    value={draft.mailboxTitle}
                    onChange={(e) => setDraft({ ...draft, mailboxTitle: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelCls} htmlFor="ed-npc-name">Nama NPC Halaman</label>
                  <input
                    id="ed-npc-name"
                    className={inputCls}
                    value={draft.npcName}
                    onChange={(e) => setDraft({ ...draft, npcName: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label className={labelCls} htmlFor="ed-mb-body">Isi Surat Kotak Pos (Petunjuk)</label>
                <textarea
                  id="ed-mb-body"
                  rows={3}
                  className={inputCls}
                  value={draft.mailboxBody}
                  onChange={(e) => setDraft({ ...draft, mailboxBody: e.target.value })}
                />
              </div>
              <div>
                <label className={labelCls} htmlFor="ed-npc-dialog">Dialog NPC Halaman</label>
                <textarea
                  id="ed-npc-dialog"
                  rows={2}
                  className={inputCls}
                  value={draft.npcDialogue}
                  onChange={(e) => setDraft({ ...draft, npcDialogue: e.target.value })}
                />
              </div>
              <div>
                <label className={labelCls} htmlFor="ed-rosyid">Sapaan Pengirim di Dalam Rumah</label>
                <textarea
                  id="ed-rosyid"
                  rows={2}
                  className={inputCls}
                  value={draft.rosyidGreeting}
                  onChange={(e) => setDraft({ ...draft, rosyidGreeting: e.target.value })}
                />
              </div>
              <div>
                <label className={labelCls} htmlFor="ed-scroll-title">Judul Surat Utama (Gulungan)</label>
                <input
                  id="ed-scroll-title"
                  className={inputCls}
                  value={draft.scrollTitle}
                  onChange={(e) => setDraft({ ...draft, scrollTitle: e.target.value })}
                />
              </div>
              <div>
                <label className={labelCls} htmlFor="ed-scroll-body">Isi Surat Utama</label>
                <textarea
                  id="ed-scroll-body"
                  rows={6}
                  className={inputCls}
                  value={draft.scrollBody}
                  onChange={(e) => setDraft({ ...draft, scrollBody: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls} htmlFor="ed-celeb-head">Judul Perayaan Setelah Tiup Lilin</label>
                  <input
                    id="ed-celeb-head"
                    className={inputCls}
                    value={draft.celebrationHeadline}
                    onChange={(e) => setDraft({ ...draft, celebrationHeadline: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelCls} htmlFor="ed-cake-title">Judul Momen Kue</label>
                  <input
                    id="ed-cake-title"
                    className={inputCls}
                    value={draft.cakeTitle}
                    onChange={(e) => setDraft({ ...draft, cakeTitle: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label className={labelCls} htmlFor="ed-celeb-msg">Pesan Perayaan</label>
                <textarea
                  id="ed-celeb-msg"
                  rows={2}
                  className={inputCls}
                  value={draft.celebrationMessage}
                  onChange={(e) => setDraft({ ...draft, celebrationMessage: e.target.value })}
                />
              </div>
            </div>
          )}

          {tab === 'album' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs text-[#6b4528]">
                  Unggah foto langsung dari perangkat (otomatis diperkecil) atau tempel tautan gambar.
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      photos: [
                        ...draft.photos,
                        {
                          id: `photo-${Date.now()}`,
                          title: 'Kenangan Baru',
                          caption: 'Tulis cerita singkat di sini.',
                          date: `Kenangan 0${draft.photos.length + 1}`,
                          imageUrl: draft.photos[0]?.imageUrl ?? DEFAULT_GIFT_CONFIG.photos[0].imageUrl,
                        },
                      ],
                    })
                  }
                  className="pixel-btn inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#527842] text-white text-xs font-semibold shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Tambah Foto</span>
                </button>
              </div>

              {draft.photos.map((photo, idx) => (
                <div
                  key={photo.id}
                  className="parchment-inset rounded-xl p-3.5 grid grid-cols-1 sm:grid-cols-[120px_1fr] gap-3.5 items-start"
                >
                  <div className="space-y-2">
                    <img
                      src={photo.imageUrl}
                      alt={photo.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-24 object-cover rounded-lg border border-[#8f6239]"
                    />
                    <label className="pixel-btn w-full inline-flex items-center justify-center gap-1 px-2 py-1 rounded-md bg-[#fbf2de] text-[#3a2314] text-[11px] font-semibold cursor-pointer">
                      <Upload className="w-3 h-3" aria-hidden="true" />
                      <span>Unggah</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={(e) => handlePhotoUpload(idx, e.target.files?.[0])}
                      />
                    </label>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <input
                        className={inputCls}
                        value={photo.title}
                        placeholder="Judul foto"
                        onChange={(e) => {
                          const photos = draft.photos.slice();
                          photos[idx] = { ...photo, title: e.target.value };
                          setDraft({ ...draft, photos });
                        }}
                      />
                      <input
                        className={`${inputCls} max-w-[130px]`}
                        value={photo.date}
                        placeholder="Label/Tanggal"
                        onChange={(e) => {
                          const photos = draft.photos.slice();
                          photos[idx] = { ...photo, date: e.target.value };
                          setDraft({ ...draft, photos });
                        }}
                      />
                      <button
                        type="button"
                        disabled={draft.photos.length <= 1}
                        onClick={() =>
                          setDraft({ ...draft, photos: draft.photos.filter((_, i) => i !== idx) })
                        }
                        aria-label={`Hapus foto ${photo.title}`}
                        className="pixel-btn p-2 rounded-lg bg-[#c95244] text-white cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      className={inputCls}
                      value={photo.caption}
                      placeholder="Cerita foto"
                      onChange={(e) => {
                        const photos = draft.photos.slice();
                        photos[idx] = { ...photo, caption: e.target.value };
                        setDraft({ ...draft, photos });
                      }}
                    />
                    <input
                      className={`${inputCls} text-xs font-mono`}
                      value={photo.imageUrl.startsWith('data:') ? '' : photo.imageUrl}
                      placeholder={
                        photo.imageUrl.startsWith('data:')
                          ? 'Gambar tersimpan dari unggahan lokal'
                          : 'Atau tempel URL gambar (https://...)'
                      }
                      onChange={(e) => {
                        if (!e.target.value.trim()) return;
                        const photos = draft.photos.slice();
                        photos[idx] = { ...photo, imageUrl: e.target.value.trim() };
                        setDraft({ ...draft, photos });
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'musik' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs text-[#6b4528]">
                  Pilih melodi bawaan, unggah MP3 pendek (&lt;2.6 MB), atau tempel URL file audio langsung.
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      tracks: [
                        ...draft.tracks,
                        {
                          id: `track-${Date.now()}`,
                          title: 'Lagu Baru',
                          artist: draft.senderName,
                          durationSec: 120,
                          builtInMelody: 'senja_lullaby',
                        },
                      ],
                    })
                  }
                  className="pixel-btn inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#527842] text-white text-xs font-semibold shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Tambah Lagu</span>
                </button>
              </div>

              {draft.tracks.map((track, idx) => (
                <div key={track.id} className="parchment-inset rounded-xl p-3.5 space-y-2.5">
                  <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                    <input
                      className={inputCls}
                      value={track.title}
                      placeholder="Judul lagu"
                      onChange={(e) => {
                        const tracks = draft.tracks.slice();
                        tracks[idx] = { ...track, title: e.target.value };
                        setDraft({ ...draft, tracks });
                      }}
                    />
                    <input
                      className={inputCls}
                      value={track.artist}
                      placeholder="Artis / Keterangan"
                      onChange={(e) => {
                        const tracks = draft.tracks.slice();
                        tracks[idx] = { ...track, artist: e.target.value };
                        setDraft({ ...draft, tracks });
                      }}
                    />
                    <button
                      type="button"
                      disabled={draft.tracks.length <= 1}
                      onClick={() =>
                        setDraft({ ...draft, tracks: draft.tracks.filter((_, i) => i !== idx) })
                      }
                      aria-label={`Hapus lagu ${track.title}`}
                      className="pixel-btn p-2 rounded-lg bg-[#c95244] text-white cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-2 items-center">
                    <select
                      className={inputCls}
                      value={track.builtInMelody ?? 'senja_lullaby'}
                      onChange={(e) => {
                        const tracks = draft.tracks.slice();
                        tracks[idx] = {
                          ...track,
                          builtInMelody: e.target.value as BuiltInMelodyId,
                          audioUrl: undefined,
                          audioName: undefined,
                        };
                        setDraft({ ...draft, tracks });
                      }}
                    >
                      {BUILTIN_MELODIES.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.label}
                        </option>
                      ))}
                    </select>

                    <label className="pixel-btn inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#fbf2de] text-[#3a2314] text-xs font-semibold cursor-pointer whitespace-nowrap">
                      <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{track.audioName ? 'Ganti MP3' : 'Unggah Audio'}</span>
                      <input
                        type="file"
                        accept="audio/*"
                        className="sr-only"
                        onChange={(e) => handleAudioUpload(idx, e.target.files?.[0])}
                      />
                    </label>
                  </div>

                  <input
                    className={`${inputCls} text-xs font-mono`}
                    value={track.audioUrl?.startsWith('data:') ? '' : track.audioUrl ?? ''}
                    placeholder={
                      track.audioUrl?.startsWith('data:')
                        ? `Audio lokal dimuat: ${track.audioName ?? 'File Audio'}`
                        : 'Opsional: URL langsung file audio (.mp3/.ogg)'
                    }
                    onChange={(e) => {
                      const tracks = draft.tracks.slice();
                      tracks[idx] = {
                        ...track,
                        audioUrl: e.target.value.trim() || undefined,
                      };
                      setDraft({ ...draft, tracks });
                    }}
                  />
                </div>
              ))}
            </div>
          )}

          {tab === 'catatan' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs text-[#6b4528]">
                  Kartu catatan kecil yang tampil di tab Catatan pada komputer mini.
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      notes: [
                        ...draft.notes,
                        {
                          id: `note-${Date.now()}`,
                          label: `Catatan 0${draft.notes.length + 1}`,
                          title: 'Judul Catatan Baru',
                          body: 'Tulis pesan manis untuknya di sini.',
                        },
                      ],
                    })
                  }
                  className="pixel-btn inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#527842] text-white text-xs font-semibold shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Tambah Catatan</span>
                </button>
              </div>

              {draft.notes.map((note, idx) => (
                <div key={note.id} className="parchment-inset rounded-xl p-3.5 space-y-2">
                  <div className="flex items-center gap-2">
                    <input
                      className={`${inputCls} max-w-[140px]`}
                      value={note.label}
                      onChange={(e) => {
                        const notes = draft.notes.slice();
                        notes[idx] = { ...note, label: e.target.value };
                        setDraft({ ...draft, notes });
                      }}
                    />
                    <input
                      className={inputCls}
                      value={note.title}
                      onChange={(e) => {
                        const notes = draft.notes.slice();
                        notes[idx] = { ...note, title: e.target.value };
                        setDraft({ ...draft, notes });
                      }}
                    />
                    <button
                      type="button"
                      disabled={draft.notes.length <= 1}
                      onClick={() =>
                        setDraft({ ...draft, notes: draft.notes.filter((_, i) => i !== idx) })
                      }
                      aria-label={`Hapus catatan ${note.title}`}
                      className="pixel-btn p-2 rounded-lg bg-[#c95244] text-white cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <textarea
                    rows={3}
                    className={inputCls}
                    value={note.body}
                    onChange={(e) => {
                      const notes = draft.notes.slice();
                      notes[idx] = { ...note, body: e.target.value };
                      setDraft({ ...draft, notes });
                    }}
                  />
                </div>
              ))}
            </div>
          )}

          {tab === 'kartu' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
              <div className="parchment-inset rounded-xl p-5 text-center space-y-3">
                <p className="text-xs font-semibold text-[#9a5526]">
                  Pratinjau Kartu QR Digital
                </p>
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt="QR Code Kartu Kado"
                    className="w-40 h-40 mx-auto rounded-lg border-2 border-[#5c3c24] bg-[#fbf2de] p-2"
                  />
                ) : null}
                <p className="font-[var(--font-display)] text-xl font-bold text-[#3a2314]">
                  {draft.recipientName}
                </p>
                <p className="text-xs font-mono text-[#6b4528]">
                  Kode: <span className="font-bold">{draft.secretCode || 'BEBAS'}</span>
                </p>
                <button
                  type="button"
                  onClick={handleDownloadQrCard}
                  className="pixel-btn inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#d97706] text-white text-xs font-semibold cursor-pointer"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>Unduh Kartu QR (PNG)</span>
                </button>
              </div>

              <div className="space-y-3">
                <h3 className="font-[var(--font-display)] text-lg font-bold text-[#3a2314]">
                  Cadangkan & Pulihkan Data
                </h3>
                <p className="text-xs text-[#6b4528] leading-relaxed">
                  Ekspor semua teks, foto, lagu, dan kode rahasia ke file JSON untuk disimpan atau diimpor ulang di perangkat lain.
                </p>
                <div className="flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="pixel-btn w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#527842] text-white text-xs font-semibold cursor-pointer"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>Ekspor Konfigurasi (.json)</span>
                  </button>
                  <label className="pixel-btn w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#6c4932] text-white text-xs font-semibold cursor-pointer">
                    <Upload className="w-4 h-4" aria-hidden="true" />
                    <span>Impor Konfigurasi (.json)</span>
                    <input
                      type="file"
                      accept="application/json"
                      className="sr-only"
                      onChange={(e) => handleImportJson(e.target.files?.[0])}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      onReset();
                      setDraft(JSON.parse(JSON.stringify(DEFAULT_GIFT_CONFIG)));
                      showMsg('ok', 'Data dikembalikan ke contoh awal.');
                    }}
                    className="pixel-btn w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#e6cf9f] text-[#3a2314] text-xs font-semibold cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    <span>Kembalikan ke Contoh Awal</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
