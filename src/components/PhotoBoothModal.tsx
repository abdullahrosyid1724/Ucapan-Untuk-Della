import { useEffect, useRef, useState } from 'react';
import { X, Camera, Download, RotateCcw } from 'lucide-react';
import type { GiftConfig } from '../types/gift';
import { HIJAB_PALETTE, OUTFIT_PALETTE, STRIP_FRAMES } from '../data/defaultGift';
import { drawChibiCharacter } from '../three/textures';
import { playShutterSfx } from '../utils/audio';

interface PhotoBoothModalProps {
  config: GiftConfig;
  onSaveAvatarColors: (hijabColor: string, outfitColor: string) => void;
  onClose: () => void;
}

type BackdropId = 'senja_pantai' | 'taman_lampion' | 'langit_bintang' | 'kafe_hangat';
type PoseId = 'stand' | 'wave' | 'peace' | 'heart';
type ExprId = 'smile' | 'happy' | 'wink' | 'shy';

const BACKDROPS: { id: BackdropId; label: string; top: string; bottom: string }[] = [
  { id: 'senja_pantai', label: 'Senja', top: '#4a3358', bottom: '#ea9560' },
  { id: 'taman_lampion', label: 'Taman', top: '#2b4238', bottom: '#9b7b4c' },
  { id: 'langit_bintang', label: 'Malam', top: '#1d2440', bottom: '#4d4166' },
  { id: 'kafe_hangat', label: 'Kafe', top: '#593728', bottom: '#c48758' },
];

const POSES: { id: PoseId; label: string }[] = [
  { id: 'wave', label: 'Lambai' },
  { id: 'peace', label: 'Peace' },
  { id: 'heart', label: 'Hati' },
  { id: 'stand', label: 'Santai' },
];

const EXPRS: { id: ExprId; label: string }[] = [
  { id: 'smile', label: 'Senyum' },
  { id: 'happy', label: 'Ceria' },
  { id: 'wink', label: 'Kedip' },
  { id: 'shy', label: 'Malu' },
];

function paintBoothShot(
  canvas: HTMLCanvasElement,
  hijabColor: string,
  outfitColor: string,
  backdropId: BackdropId,
  pose: PoseId,
  expr: ExprId,
  includeRosyid: boolean
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  const bg = BACKDROPS.find((b) => b.id === backdropId) ?? BACKDROPS[0];

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, bg.top);
  grad.addColorStop(1, bg.bottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Decorative stars / sunset glow / detailed park & cafe illustrations
  if (backdropId === 'langit_bintang' || backdropId === 'senja_pantai') {
    ctx.fillStyle = 'rgba(255, 240, 195, 0.85)';
    for (let i = 0; i < 16; i++) {
      const sx = (i * 53 + 17) % w;
      const sy = (i * 29 + 12) % Math.floor(h * 0.55);
      ctx.beginPath();
      ctx.arc(sx, sy, (i % 3) + 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fde6a8';
    ctx.beginPath();
    ctx.arc(w * 0.78, h * 0.24, 24, 0, Math.PI * 2);
    ctx.fill();

    // Ground horizon strip
    ctx.fillStyle = 'rgba(40, 24, 18, 0.24)';
    ctx.fillRect(0, h - 38, w, 38);
  } else if (backdropId === 'taman_lampion') {
    // Evening garden sky glow
    const parkSky = ctx.createLinearGradient(0, 0, 0, h * 0.8);
    parkSky.addColorStop(0, '#243c38');
    parkSky.addColorStop(0.65, '#466957');
    parkSky.addColorStop(1, '#c79e69');
    ctx.fillStyle = parkSky;
    ctx.fillRect(0, 0, w, h);

    // Distant rolling park hills
    ctx.fillStyle = '#335241';
    ctx.beginPath();
    ctx.moveTo(0, h - 60);
    ctx.quadraticCurveTo(w * 0.28, h - 130, w * 0.58, h - 78);
    ctx.quadraticCurveTo(w * 0.82, h - 122, w, h - 68);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Mid-ground lush bushes
    const bushColors = ['#3c6143', '#497349', '#315037'];
    const bushCoords: [number, number, number][] = [
      [25, h - 55, 34],
      [70, h - 52, 28],
      [120, h - 48, 24],
      [240, h - 48, 25],
      [292, h - 52, 30],
      [338, h - 56, 36],
    ];
    bushCoords.forEach(([bx, by, br], idx) => {
      ctx.fillStyle = bushColors[idx % bushColors.length];
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    });

    // Tiny park blossoms on bushes
    const flowerDots: [number, number, string][] = [
      [20, h - 64, '#f8e6b8'],
      [42, h - 52, '#f2a494'],
      [74, h - 62, '#f8e6b8'],
      [288, h - 60, '#f2a494'],
      [318, h - 68, '#f8e6b8'],
      [340, h - 50, '#f2a494'],
    ];
    flowerDots.forEach(([fx, fy, fc]) => {
      ctx.fillStyle = fc;
      ctx.beginPath();
      ctx.arc(fx, fy, 3.2, 0, Math.PI * 2);
      ctx.fill();
    });

    // Wooden park bench behind center characters
    ctx.fillStyle = '#6f482b';
    ctx.strokeStyle = '#3a2314';
    ctx.lineWidth = 2;
    ctx.fillRect(w * 0.28, h - 78, w * 0.44, 12);
    ctx.strokeRect(w * 0.28, h - 78, w * 0.44, 12);
    ctx.fillRect(w * 0.28, h - 62, w * 0.44, 10);
    ctx.strokeRect(w * 0.28, h - 62, w * 0.44, 10);
    ctx.fillStyle = '#473022';
    ctx.fillRect(w * 0.31, h - 82, 6, 44);
    ctx.fillRect(w * 0.67, h - 82, 6, 44);

    // Side park trees (framing without blocking faces)
    const drawParkTree = (tx: number) => {
      ctx.fillStyle = '#5c3c24';
      ctx.fillRect(tx - 9, 55, 18, h - 95);
      ctx.fillStyle = '#2d4b34';
      ctx.beginPath();
      ctx.arc(tx, 34, 48, 0, Math.PI * 2);
      ctx.arc(tx + (tx < w / 2 ? 32 : -32), 48, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#446b44';
      ctx.beginPath();
      ctx.arc(tx + (tx < w / 2 ? 6 : -6), 24, 30, 0, Math.PI * 2);
      ctx.fill();
    };
    drawParkTree(12);
    drawParkTree(w - 12);

    // Draped warm lampion / fairy string lights across top
    ctx.strokeStyle = 'rgba(42, 28, 22, 0.72)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, 22);
    ctx.quadraticCurveTo(w * 0.5, 62, w, 20);
    ctx.stroke();

    const lampionCount = 7;
    for (let i = 1; i <= lampionCount; i++) {
      const t = i / (lampionCount + 1);
      const lx = t * w;
      const ly = (1 - t) * (1 - t) * 22 + 2 * (1 - t) * t * 62 + t * t * 20;
      const glow = ctx.createRadialGradient(lx, ly + 4, 1, lx, ly + 4, 18);
      glow.addColorStop(0, 'rgba(255, 222, 130, 0.75)');
      glow.addColorStop(1, 'rgba(255, 186, 80, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(lx, ly + 4, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = i % 2 === 0 ? '#ffd878' : '#ffb861';
      ctx.strokeStyle = '#6c421c';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(lx, ly + 6, 5.5, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Vintage park lamp posts flanking characters
    const drawParkLamp = (px: number) => {
      const halo = ctx.createRadialGradient(px, 114, 3, px, 114, 38);
      halo.addColorStop(0, 'rgba(255, 220, 128, 0.72)');
      halo.addColorStop(1, 'rgba(255, 180, 75, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(px, 114, 38, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#2b2829';
      ctx.fillRect(px - 2.5, 124, 5, h - 166);
      ctx.fillRect(px - 7, h - 46, 14, 6);
      ctx.fillStyle = '#ffe59c';
      ctx.strokeStyle = '#2b2829';
      ctx.lineWidth = 1.6;
      ctx.fillRect(px - 6, 108, 12, 16);
      ctx.strokeRect(px - 6, 108, 12, 16);
      ctx.fillStyle = '#2b2829';
      ctx.beginPath();
      ctx.moveTo(px - 9, 108);
      ctx.lineTo(px, 99);
      ctx.lineTo(px + 9, 108);
      ctx.closePath();
      ctx.fill();
    };
    drawParkLamp(46);
    drawParkLamp(w - 46);

    // Grass edge & stone garden walkway
    ctx.fillStyle = '#4e7342';
    ctx.fillRect(0, h - 48, w, 12);
    ctx.fillStyle = '#9c8c78';
    ctx.fillRect(0, h - 38, w, 38);
    ctx.fillStyle = '#b4a38d';
    for (let sx = -10; sx < w; sx += 44) {
      ctx.beginPath();
      ctx.roundRect(sx + 2, h - 34, 38, 14, 4);
      ctx.roundRect(sx + 22, h - 17, 38, 14, 4);
      ctx.fill();
    }

    // Soft floating fireflies
    ctx.fillStyle = 'rgba(255, 236, 148, 0.85)';
    [
      [96, 86],
      [148, 62],
      [216, 74],
      [272, 92],
      [182, 48],
    ].forEach(([fx, fy]) => {
      ctx.beginPath();
      ctx.arc(fx, fy, 2.1, 0, Math.PI * 2);
      ctx.fill();
    });
  } else {
    // Cozy warm twilight Kafe interior
    ctx.fillStyle = '#6f4630';
    ctx.fillRect(0, 0, w, h);

    // Warm cream plaster upper wall & walnut wainscoting
    ctx.fillStyle = '#e7cfab';
    ctx.fillRect(0, 0, w, h - 98);
    ctx.fillStyle = '#6b4328';
    ctx.fillRect(0, h - 98, w, 62);
    ctx.fillStyle = '#4c2e1b';
    ctx.fillRect(0, h - 102, w, 6);
    for (let wx = 12; wx < w; wx += 44) {
      ctx.strokeStyle = '#52321d';
      ctx.lineWidth = 2;
      ctx.strokeRect(wx, h - 90, 32, 46);
    }

    // Large cafe window looking out to twilight dusk
    const winX = 16;
    const winY = 34;
    const winW = 112;
    const winH = 122;
    const duskGrad = ctx.createLinearGradient(0, winY, 0, winY + winH);
    duskGrad.addColorStop(0, '#2e4166');
    duskGrad.addColorStop(0.58, '#87576e');
    duskGrad.addColorStop(1, '#ed9c5e');
    ctx.fillStyle = duskGrad;
    ctx.fillRect(winX, winY, winW, winH);

    // Distant twilight city bokeh lights outside window
    [
      [winX + 22, winY + 96, 3.5],
      [winX + 46, winY + 88, 3],
      [winX + 74, winY + 98, 4],
      [winX + 94, winY + 92, 3],
    ].forEach(([bx, by, br]) => {
      ctx.fillStyle = 'rgba(255, 224, 150, 0.78)';
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    });

    // Window frame & mullions
    ctx.strokeStyle = '#4d2e1b';
    ctx.lineWidth = 6;
    ctx.strokeRect(winX, winY, winW, winH);
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(winX + winW / 2, winY);
    ctx.lineTo(winX + winW / 2, winY + winH);
    ctx.moveTo(winX, winY + winH * 0.52);
    ctx.lineTo(winX + winW, winY + winH * 0.52);
    ctx.stroke();

    // Small potted plant on windowsill
    ctx.fillStyle = '#c46c48';
    ctx.fillRect(winX + 10, winY + winH - 18, 16, 15);
    ctx.fillStyle = '#4a7342';
    ctx.beginPath();
    ctx.arc(winX + 18, winY + winH - 22, 8, 0, Math.PI * 2);
    ctx.arc(winX + 11, winY + winH - 18, 6, 0, Math.PI * 2);
    ctx.arc(winX + 25, winY + winH - 18, 6, 0, Math.PI * 2);
    ctx.fill();

    // Cozy wall menu chalkboard placed cleanly in the open center gap
    ctx.fillStyle = '#2d3930';
    ctx.strokeStyle = '#4d2e1b';
    ctx.lineWidth = 4.5;
    ctx.fillRect(142, 36, 70, 50);
    ctx.strokeRect(142, 36, 70, 50);
    ctx.fillStyle = '#f6ecd8';
    ctx.font = 'bold 9px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('KOPI SENJA', 177, 52);
    ctx.fillStyle = 'rgba(246, 236, 216, 0.72)';
    ctx.fillRect(156, 60, 42, 2.5);
    ctx.fillRect(160, 68, 34, 2.5);
    ctx.fillRect(154, 76, 46, 2.5);

    // Floating wood shelf with mugs & jar visible on far right
    ctx.fillStyle = '#5c3a22';
    ctx.fillRect(288, 108, 60, 8);
    // Coffee cups
    ctx.fillStyle = '#fbf2de';
    ctx.fillRect(294, 92, 13, 16);
    ctx.fillStyle = '#d48d6a';
    ctx.fillRect(312, 94, 13, 14);
    // Tiny jar
    ctx.fillStyle = '#a47047';
    ctx.fillRect(330, 88, 12, 20);
    ctx.fillStyle = '#e7cfab';
    ctx.fillRect(329, 84, 14, 5);

    // Small wall shelf lower coffee counter hint
    ctx.fillStyle = '#8b5c3a';
    ctx.fillRect(268, h - 98, 92, 10);

    // Two hanging Edison pendant lamps with warm light cones
    [88, 278].forEach((lx) => {
      const cone = ctx.createRadialGradient(lx, 36, 4, lx, 110, 92);
      cone.addColorStop(0, 'rgba(255, 224, 142, 0.36)');
      cone.addColorStop(1, 'rgba(255, 200, 100, 0)');
      ctx.fillStyle = cone;
      ctx.beginPath();
      ctx.arc(lx, 62, 92, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#2d1c13';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(lx, 0);
      ctx.lineTo(lx, 24);
      ctx.stroke();

      ctx.fillStyle = '#3a261a';
      ctx.beginPath();
      ctx.moveTo(lx - 14, 34);
      ctx.lineTo(lx - 6, 20);
      ctx.lineTo(lx + 6, 20);
      ctx.lineTo(lx + 14, 34);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#ffe59c';
      ctx.beginPath();
      ctx.arc(lx, 35, 5, 0, Math.PI * 2);
      ctx.fill();
    });

    // Warm string lights draped along top wall
    ctx.strokeStyle = 'rgba(70, 42, 24, 0.6)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, 18);
    ctx.quadraticCurveTo(w * 0.5, 42, w, 16);
    ctx.stroke();
    for (let i = 1; i <= 8; i++) {
      const t = i / 9;
      const sx = t * w;
      const sy = (1 - t) * (1 - t) * 18 + 2 * (1 - t) * t * 42 + t * t * 16;
      ctx.fillStyle = '#ffe6a3';
      ctx.beginPath();
      ctx.arc(sx, sy + 2, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Warm wooden plank cafe floor
    ctx.fillStyle = '#8b5e3c';
    ctx.fillRect(0, h - 38, w, 38);
    ctx.strokeStyle = '#5c3a22';
    ctx.lineWidth = 1.5;
    for (let fy = h - 28; fy < h; fy += 12) {
      ctx.beginPath();
      ctx.moveTo(0, fy);
      ctx.lineTo(w, fy);
      ctx.stroke();
    }
  }

  if (includeRosyid) {
    const tmpA = document.createElement('canvas');
    tmpA.width = 220;
    tmpA.height = 280;
    const cA = tmpA.getContext('2d');
    if (cA) {
      drawChibiCharacter(cA, 220, 280, {
        isMale: true,
        expression: expr === 'wink' ? 'happy' : expr,
        pose: pose === 'heart' ? 'stand' : 'wave',
      });
      ctx.drawImage(tmpA, w * 0.08, h - 245, 195, 248);
    }
    const tmpB = document.createElement('canvas');
    tmpB.width = 220;
    tmpB.height = 280;
    const cB = tmpB.getContext('2d');
    if (cB) {
      drawChibiCharacter(cB, 220, 280, {
        hijabColor,
        outfitColor,
        expression: expr,
        pose,
      });
      ctx.drawImage(tmpB, w * 0.42, h - 245, 195, 248);
    }
  } else {
    const tmp = document.createElement('canvas');
    tmp.width = 240;
    tmp.height = 300;
    const cT = tmp.getContext('2d');
    if (cT) {
      drawChibiCharacter(cT, 240, 300, {
        hijabColor,
        outfitColor,
        expression: expr,
        pose,
      });
      ctx.drawImage(tmp, (w - 220) / 2, h - 262, 220, 275);
    }
  }
}

export function PhotoBoothModal({
  config,
  onSaveAvatarColors,
  onClose,
}: PhotoBoothModalProps) {
  const [hijab, setHijab] = useState(config.avatarHijabColor);
  const [outfit, setOutfit] = useState(config.avatarOutfitColor);
  const [backdrop, setBackdrop] = useState<BackdropId>('senja_pantai');
  const [pose, setPose] = useState<PoseId>('wave');
  const [expr, setExpr] = useState<ExprId>('happy');
  const [withRosyid, setWithRosyid] = useState(true);
  const [frameId, setFrameId] = useState(STRIP_FRAMES[0].id);
  const [shots, setShots] = useState<string[]>([]);
  const [flash, setFlash] = useState(false);

  const previewRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = previewRef.current;
    if (!canvas) return;
    paintBoothShot(canvas, hijab, outfit, backdrop, pose, expr, withRosyid);
  }, [hijab, outfit, backdrop, pose, expr, withRosyid]);

  const activeFrame = STRIP_FRAMES.find((f) => f.id === frameId) ?? STRIP_FRAMES[0];

  const handleCapture = () => {
    if (shots.length >= 3) return;
    const canvas = previewRef.current;
    if (!canvas) return;
    playShutterSfx();
    setFlash(true);
    window.setTimeout(() => setFlash(false), 180);
    const dataUrl = canvas.toDataURL('image/png');
    setShots((prev) => [...prev, dataUrl]);
    onSaveAvatarColors(hijab, outfit);
  };

  const handleDownloadStrip = async () => {
    if (shots.length < 3) return;
    const stripCanvas = document.createElement('canvas');
    stripCanvas.width = 400;
    stripCanvas.height = 980;
    const ctx = stripCanvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = activeFrame.bg;
    ctx.fillRect(0, 0, stripCanvas.width, stripCanvas.height);
    ctx.strokeStyle = activeFrame.border;
    ctx.lineWidth = 12;
    ctx.strokeRect(6, 6, stripCanvas.width - 12, stripCanvas.height - 12);

    const loadImg = (src: string) =>
      new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = src;
      });

    for (let i = 0; i < 3; i++) {
      const img = await loadImg(shots[i]);
      const y = 34 + i * 278;
      ctx.drawImage(img, 30, y, 340, 255);
      ctx.strokeStyle = activeFrame.border;
      ctx.lineWidth = 4;
      ctx.strokeRect(30, y, 340, 255);
    }

    ctx.fillStyle = activeFrame.text;
    ctx.textAlign = 'center';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(`Selamat Ulang Tahun, ${config.recipientNickname}`, 200, 916);
    ctx.font = '18px sans-serif';
    ctx.fillText(`Tiga jepret, satu kenangan · dari ${config.senderName}`, 200, 948);

    const link = document.createElement('a');
    link.download = `photo-strip-${config.recipientNickname.toLowerCase()}.png`;
    link.href = stripCanvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-5 [@media(max-height:560px)]:p-2 bg-[#181018]/80"
      role="dialog"
      aria-modal="true"
      aria-label="Photo Booth Tiga Jepret"
    >
      <div className="parchment-panel animate-modal-in w-full max-w-4xl rounded-2xl p-5 sm:p-6 [@media(max-height:560px)]:p-3 max-h-[92vh] [@media(max-height:560px)]:max-h-[96dvh] overflow-y-auto cozy-scroll relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup photo booth"
          className="pixel-btn absolute top-4 right-4 [@media(max-height:560px)]:top-2.5 [@media(max-height:560px)]:right-2.5 p-1.5 rounded-md bg-[#c95244] text-white cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <h2 className="font-[var(--font-display)] text-2xl sm:text-3xl [@media(max-height:560px)]:text-lg font-bold text-[#3a2314] pr-10 leading-tight">
          Tiga jepret, satu kenangan.
        </h2>
        <p className="text-xs sm:text-sm [@media(max-height:560px)]:text-[11px] [@media(max-height:560px)]:leading-snug text-[#6b4528] pr-10">
          Atur gaya hijab, pose, dan latar senja. Ambil 3 jepretan lalu unduh strip foto kenangan!
        </p>

        <div className="mt-4 [@media(max-height:560px)]:mt-2 grid grid-cols-1 md:grid-cols-[1.05fr_1fr_0.65fr] [@media(max-height:560px)]:grid-cols-[0.98fr_1.32fr_0.52fr] gap-5 [@media(max-height:560px)]:gap-2.5 items-start">
          {/* Column 1: Live Camera Preview */}
          <div>
            <div className="relative rounded-xl overflow-hidden border-3 border-[#4a2e1b] bg-[#2a1d28] flex items-center justify-center">
              <canvas
                ref={previewRef}
                width={360}
                height={270}
                className="w-full h-auto block [@media(max-height:560px)]:max-h-[calc(96dvh-158px)] [@media(max-height:560px)]:w-auto [@media(max-height:560px)]:max-w-full"
              />
              {flash && <div className="absolute inset-0 bg-white/90" />}
            </div>

            <div className="mt-3 [@media(max-height:560px)]:mt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={handleCapture}
                disabled={shots.length >= 3}
                className="pixel-btn flex-1 inline-flex items-center justify-center gap-1.5 sm:gap-2 py-2.5 [@media(max-height:560px)]:py-1.5 rounded-lg bg-[#d97706] hover:bg-[#e5840d] text-white text-sm [@media(max-height:560px)]:text-xs font-semibold cursor-pointer"
              >
                <Camera className="w-4 h-4 [@media(max-height:560px)]:w-3.5 [@media(max-height:560px)]:h-3.5" aria-hidden="true" />
                <span>{shots.length >= 3 ? '3 Jepretan Lengkap' : `Jepret (${shots.length}/3)`}</span>
              </button>
              <button
                type="button"
                onClick={() => setShots([])}
                aria-label="Ulangi foto"
                className="pixel-btn p-2.5 [@media(max-height:560px)]:p-1.5 rounded-lg bg-[#e6cf9f] text-[#3a2314] cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 [@media(max-height:560px)]:w-3.5 [@media(max-height:560px)]:h-3.5" />
              </button>
            </div>

            <label className="mt-3 [@media(max-height:560px)]:mt-1.5 flex items-center gap-2 text-xs [@media(max-height:560px)]:text-[11px] font-medium text-[#4f3422] cursor-pointer">
              <input
                type="checkbox"
                checked={withRosyid}
                onChange={(e) => setWithRosyid(e.target.checked)}
                className="accent-[#d97706] w-4 h-4 [@media(max-height:560px)]:w-3.5 [@media(max-height:560px)]:h-3.5"
              />
              <span>Foto bareng {config.senderName}</span>
            </label>
          </div>

          {/* Column 2: Customization Controls */}
          <div className="space-y-4 [@media(max-height:560px)]:space-y-1">
            <div>
              <p className="text-xs [@media(max-height:560px)]:text-[10px] font-semibold text-[#6b4528] mb-1.5 [@media(max-height:560px)]:mb-0.5">Warna Hijab</p>
              <div className="flex flex-wrap gap-2 [@media(max-height:560px)]:gap-1.5">
                {HIJAB_PALETTE.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => setHijab(h.color)}
                    title={h.label}
                    aria-label={`Hijab ${h.label}`}
                    className={`w-8 h-8 [@media(max-height:560px)]:w-6 [@media(max-height:560px)]:h-6 rounded-full border-2 cursor-pointer transition ${
                      hijab === h.color ? 'border-[#3a2314] scale-110 ring-2 ring-[#d97706]' : 'border-[#8f6239]'
                    }`}
                    style={{ backgroundColor: h.color }}
                  />
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs [@media(max-height:560px)]:text-[10px] font-semibold text-[#6b4528] mb-1.5 [@media(max-height:560px)]:mb-1">Warna Baju</p>
              <div className="flex flex-wrap gap-2 [@media(max-height:560px)]:gap-1.5">
                {OUTFIT_PALETTE.map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => setOutfit(o.color)}
                    title={o.label}
                    aria-label={`Baju ${o.label}`}
                    className={`w-8 h-8 [@media(max-height:560px)]:w-6 [@media(max-height:560px)]:h-6 rounded-full border-2 cursor-pointer transition ${
                      outfit === o.color ? 'border-[#3a2314] scale-110 ring-2 ring-[#d97706]' : 'border-[#8f6239]'
                    }`}
                    style={{ backgroundColor: o.color }}
                  />
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs [@media(max-height:560px)]:text-[10px] font-semibold text-[#6b4528] mb-1.5 [@media(max-height:560px)]:mb-1">Latar Suasana</p>
              <div className="grid grid-cols-2 gap-1.5 [@media(max-height:560px)]:gap-1">
                {BACKDROPS.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setBackdrop(b.id)}
                    className={`pixel-btn px-2.5 py-1.5 [@media(max-height:560px)]:px-2 [@media(max-height:560px)]:py-0.5 rounded-md text-xs [@media(max-height:560px)]:text-[11px] font-medium cursor-pointer ${
                      backdrop === b.id ? 'bg-[#d97706] text-white' : 'bg-[#f3e4c3] text-[#3a2314]'
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs [@media(max-height:560px)]:text-[10px] font-semibold text-[#6b4528] mb-1.5 [@media(max-height:560px)]:mb-1">Pose & Ekspresi</p>
              <div className="flex flex-wrap gap-1.5 [@media(max-height:560px)]:gap-1 mb-2 [@media(max-height:560px)]:mb-1">
                {POSES.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPose(p.id)}
                    className={`pixel-btn px-2.5 py-1 [@media(max-height:560px)]:px-1.5 [@media(max-height:560px)]:py-0.5 rounded-md text-xs [@media(max-height:560px)]:text-[10px] cursor-pointer ${
                      pose === p.id ? 'bg-[#6c4932] text-white' : 'bg-[#f3e4c3] text-[#3a2314]'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5 [@media(max-height:560px)]:gap-1">
                {EXPRS.map((ex) => (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() => setExpr(ex.id)}
                    className={`pixel-btn px-2.5 py-1 [@media(max-height:560px)]:px-1.5 [@media(max-height:560px)]:py-0.5 rounded-md text-xs [@media(max-height:560px)]:text-[10px] cursor-pointer ${
                      expr === ex.id ? 'bg-[#527842] text-white' : 'bg-[#f3e4c3] text-[#3a2314]'
                    }`}
                  >
                    {ex.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs [@media(max-height:560px)]:text-[10px] font-semibold text-[#6b4528] mb-1.5 [@media(max-height:560px)]:mb-1">Bingkai Strip</p>
              <div className="flex flex-wrap gap-1.5 [@media(max-height:560px)]:gap-1">
                {STRIP_FRAMES.map((fr) => (
                  <button
                    key={fr.id}
                    type="button"
                    onClick={() => setFrameId(fr.id)}
                    className={`pixel-btn px-2.5 py-1 [@media(max-height:560px)]:px-1.5 [@media(max-height:560px)]:py-0.5 rounded-md text-xs [@media(max-height:560px)]:text-[10px] cursor-pointer ${
                      frameId === fr.id ? 'bg-[#3a2314] text-[#f9eedc]' : 'bg-[#f3e4c3] text-[#3a2314]'
                    }`}
                  >
                    {fr.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Column 3: Composed Photo Strip */}
          <div className="flex flex-col items-center">
            <div
              className="w-40 [@media(max-height:560px)]:w-full [@media(max-height:560px)]:max-w-[110px] p-2.5 [@media(max-height:560px)]:p-1.5 rounded-lg border-3 shadow-md space-y-2 [@media(max-height:560px)]:space-y-1"
              style={{
                backgroundColor: activeFrame.bg,
                borderColor: activeFrame.border,
                color: activeFrame.text,
              }}
            >
              {[0, 1, 2].map((idx) => (
                <div
                  key={idx}
                  className="aspect-[4/3] w-full rounded-sm overflow-hidden border flex items-center justify-center text-[10px] [@media(max-height:560px)]:text-[9px] opacity-90"
                  style={{ borderColor: activeFrame.border }}
                >
                  {shots[idx] ? (
                    <img src={shots[idx]} alt={`Jepretan ${idx + 1}`} className="w-full h-full object-cover" />
                  ) : (
                    <span>Slot {idx + 1}</span>
                  )}
                </div>
              ))}
              <p className="text-[9px] [@media(max-height:560px)]:text-[8px] text-center font-semibold pt-1 [@media(max-height:560px)]:pt-0.5 leading-tight">
                {config.recipientNickname} · {config.occasionTitle}
              </p>
            </div>

            <button
              type="button"
              onClick={handleDownloadStrip}
              disabled={shots.length < 3}
              className="pixel-btn mt-3 [@media(max-height:560px)]:mt-2 w-40 [@media(max-height:560px)]:w-full [@media(max-height:560px)]:max-w-[110px] inline-flex items-center justify-center gap-1.5 py-2 [@media(max-height:560px)]:py-1.5 rounded-lg bg-[#527842] text-white text-xs [@media(max-height:560px)]:text-[10px] font-semibold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 [@media(max-height:560px)]:w-3 [@media(max-height:560px)]:h-3" aria-hidden="true" />
              <span>Unduh Strip</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
