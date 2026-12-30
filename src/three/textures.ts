import * as THREE from 'three';

export interface ChibiDrawOptions {
  hijabColor?: string;
  outfitColor?: string;
  skinColor?: string;
  expression?: 'smile' | 'happy' | 'shy' | 'blink' | 'wink';
  pose?: 'stand' | 'wave' | 'heart' | 'peace';
  withHijab?: boolean;
  isMale?: boolean;
  isElder?: boolean;
  walkPhase?: number;
}

/**
 * Draw a crisp, cozy chibi character (used for 3D billboard sprites, dialogue portraits, and photo booth!).
 */
export function drawChibiCharacter(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  opts: ChibiDrawOptions = {}
): void {
  const {
    hijabColor = '#8d9b7c',
    outfitColor = '#f3ead8',
    skinColor = '#f6d7be',
    expression = 'smile',
    pose = 'stand',
    withHijab = true,
    isMale = false,
    isElder = false,
    walkPhase = 0,
  } = opts;

  ctx.save();
  ctx.clearRect(0, 0, w, h);

  const s = Math.min(w / 160, h / 200);
  ctx.translate(w / 2, h - 10 * s);
  ctx.scale(s, s);

  const bob = Math.abs(Math.sin(walkPhase)) * -5;
  const footSwing = Math.sin(walkPhase) * 6;
  const outline = '#3a2314';
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Soft ground shadow oval
  ctx.fillStyle = 'rgba(30, 18, 12, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 32, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, bob);

  // Shoes / feet
  ctx.fillStyle = isMale || isElder ? '#4f3525' : '#6c4938';
  ctx.strokeStyle = outline;
  ctx.lineWidth = 3.5;
  // left foot
  ctx.beginPath();
  ctx.ellipse(-12 + footSwing * 0.4, -7, 10, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // right foot
  ctx.beginPath();
  ctx.ellipse(12 - footSwing * 0.4, -7, 10, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Body / dress or cardigan + trousers
  if (isMale || isElder) {
    // Trousers
    ctx.fillStyle = isElder ? '#5c4b3b' : '#3a4252';
    ctx.beginPath();
    ctx.roundRect(-20, -40, 40, 31, 9);
    ctx.fill();
    ctx.stroke();

    // Shirt / cardigan
    ctx.fillStyle = isElder ? '#72825e' : '#f4eee1';
    ctx.beginPath();
    ctx.roundRect(-27, -80, 54, 46, 14);
    ctx.fill();
    ctx.stroke();

    // Sweater / vest overlay
    ctx.fillStyle = isElder ? '#9b6f47' : '#53403a';
    ctx.beginPath();
    ctx.roundRect(-27, -80, 16, 44, 8);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(11, -80, 16, 44, 8);
    ctx.fill();
    ctx.stroke();

    if (isElder) {
      // Cozy scarf
      ctx.fillStyle = '#c85a3a';
      ctx.beginPath();
      ctx.roundRect(-22, -84, 44, 14, 7);
      ctx.fill();
      ctx.stroke();
    }
  } else {
    // Long modest skirt / dress
    ctx.fillStyle = '#6f5c4e';
    ctx.beginPath();
    ctx.moveTo(-24, -44);
    ctx.lineTo(24, -44);
    ctx.lineTo(31, -10);
    ctx.quadraticCurveTo(0, -4, -31, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cozy cream cardigan / top
    ctx.fillStyle = outfitColor;
    ctx.beginPath();
    ctx.roundRect(-28, -82, 56, 44, 16);
    ctx.fill();
    ctx.stroke();

    // Inner blouse strip & tiny buttons
    ctx.fillStyle = '#d7c3a8';
    ctx.beginPath();
    ctx.roundRect(-7, -79, 14, 40, 4);
    ctx.fill();
    ctx.fillStyle = '#8b5e3c';
    ctx.beginPath();
    ctx.arc(0, -64, 2.2, 0, Math.PI * 2);
    ctx.arc(0, -52, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Arms / Pose
  const drawArm = (side: -1 | 1, angle: number) => {
    ctx.save();
    ctx.translate(side * 25, -70);
    ctx.rotate(angle);
    ctx.fillStyle = isElder ? '#72825e' : isMale ? '#53403a' : outfitColor;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(-8, -4, 16, 30, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = skinColor;
    ctx.beginPath();
    ctx.arc(0, 26, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };

  if (pose === 'wave') {
    drawArm(-1, 0.25);
    drawArm(1, -2.15);
  } else if (pose === 'peace') {
    drawArm(-1, 0.25);
    // Raised right arm with V-sign fingers attached seamlessly to palm
    ctx.save();
    ctx.translate(25, -70);
    ctx.rotate(-1.72);
    ctx.fillStyle = isElder ? '#72825e' : isMale ? '#53403a' : outfitColor;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(-8, -4, 16, 30, 8);
    ctx.fill();
    ctx.stroke();

    // Move to exact hand center and counter-rotate so V-sign points upright
    ctx.translate(0, 26);
    ctx.rotate(1.72);
    ctx.fillStyle = skinColor;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.6;
    // Index finger (up-left)
    ctx.save();
    ctx.translate(-3.4, -5.2);
    ctx.rotate(-0.3);
    ctx.beginPath();
    ctx.roundRect(-3, -10.5, 6, 13, 3);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    // Middle finger (up-right)
    ctx.save();
    ctx.translate(3.4, -5.2);
    ctx.rotate(0.3);
    ctx.beginPath();
    ctx.roundRect(-3, -10.5, 6, 13, 3);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    // Palm drawn over base of fingers
    ctx.fillStyle = skinColor;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(0, 0, 7.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (pose === 'heart') {
    drawArm(-1, -0.5);
    drawArm(1, 0.5);
  } else {
    drawArm(-1, 0.18 + Math.sin(walkPhase) * 0.12);
    drawArm(1, -0.18 - Math.sin(walkPhase) * 0.12);
  }

  // Head + Hijab / Hair
  ctx.translate(0, -118);

  if (withHijab && !isMale && !isElder) {
    // Back hijab drape covering shoulders softly
    ctx.fillStyle = hijabColor;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-44, 0);
    ctx.quadraticCurveTo(-48, -48, 0, -52);
    ctx.quadraticCurveTo(48, -48, 44, 0);
    ctx.quadraticCurveTo(50, 34, 34, 48);
    ctx.quadraticCurveTo(0, 62, -34, 48);
    ctx.quadraticCurveTo(-50, 34, -44, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle hijab shade fold
    ctx.fillStyle = 'rgba(30, 18, 12, 0.12)';
    ctx.beginPath();
    ctx.moveTo(-36, 20);
    ctx.quadraticCurveTo(0, 46, 36, 20);
    ctx.quadraticCurveTo(38, 42, 0, 52);
    ctx.quadraticCurveTo(-38, 42, -36, 20);
    ctx.fill();
  } else if (isMale) {
    // Short visible neck so head never looks hooded
    ctx.fillStyle = skinColor;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.roundRect(-9, 24, 18, 16, 4);
    ctx.fill();
    ctx.stroke();

    // Cute side ears (behind face edge)
    ctx.fillStyle = skinColor;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.ellipse(-31, 5, 6.5, 8.5, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(31, 5, 6.5, 8.5, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Subtle ear inner lines
    ctx.strokeStyle = 'rgba(130, 82, 58, 0.45)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(-31, 5, 3, -0.8, 1.4);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(31, 5, 3, Math.PI - 1.4, Math.PI + 0.8);
    ctx.stroke();

    // Short cropped male back-hair cap strictly on upper half of head
    ctx.fillStyle = '#2d1f1a';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.arc(0, -6, 35, Math.PI * 0.92, Math.PI * 2.08);
    ctx.quadraticCurveTo(36, 4, 28, -2);
    ctx.lineTo(-28, -2);
    ctx.quadraticCurveTo(-36, 4, -34, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    // Elder hair back (unchanged)
    ctx.fillStyle = '#dedad3';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, -6, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Face oval
  ctx.fillStyle = skinColor;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.ellipse(0, 2, 31, 29, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (withHijab && !isMale && !isElder) {
    // Hijab front framing arch
    ctx.fillStyle = hijabColor;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-34, 2);
    ctx.quadraticCurveTo(-24, -34, 0, -34);
    ctx.quadraticCurveTo(24, -34, 34, 2);
    ctx.quadraticCurveTo(38, -28, 18, -42);
    ctx.quadraticCurveTo(0, -48, -18, -42);
    ctx.quadraticCurveTo(-38, -28, -34, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner fold highlight
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, -10, 32, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();

    // Hijab pin under chin
    ctx.fillStyle = '#f4b942';
    ctx.beginPath();
    ctx.arc(0, 32, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (isMale) {
    // Short sideburns tucked neatly in front of ears
    ctx.fillStyle = '#2d1f1a';
    ctx.beginPath();
    ctx.roundRect(-31, -6, 6.5, 13, 2);
    ctx.roundRect(24.5, -6, 6.5, 13, 2);
    ctx.fill();

    // Styled short boy hair (comma/textured side-part silhouette with tiny cowlick tuft)
    ctx.fillStyle = '#2d1f1a';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-33, -4);
    ctx.quadraticCurveTo(-34, -26, -16, -34);
    // Subtle top tuft
    ctx.quadraticCurveTo(-6, -42, 4, -35);
    ctx.quadraticCurveTo(14, -40, 22, -31);
    ctx.quadraticCurveTo(34, -22, 33, -4);
    // Crisp layered bangs across forehead
    ctx.quadraticCurveTo(22, -16, 12, -10);
    ctx.quadraticCurveTo(4, -20, -4, -10);
    ctx.quadraticCurveTo(-15, -18, -24, -8);
    ctx.quadraticCurveTo(-29, -5, -33, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Soft hair sheen highlight
    ctx.strokeStyle = 'rgba(255, 232, 204, 0.2)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(-2, -14, 21, Math.PI * 1.18, Math.PI * 1.62);
    ctx.stroke();

    // Clean masculine eyebrows
    ctx.strokeStyle = '#2d1f1a';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-19, -8);
    ctx.lineTo(-9, -9);
    ctx.moveTo(9, -9);
    ctx.lineTo(19, -8);
    ctx.stroke();

    // Warm rectangular glasses with side arms toward ears
    ctx.strokeStyle = '#3a2314';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(-22, -4, 17, 11);
    ctx.strokeRect(5, -4, 17, 11);
    ctx.beginPath();
    ctx.moveTo(-5, 1);
    ctx.lineTo(5, 1);
    ctx.moveTo(-22, 0);
    ctx.lineTo(-30, 1);
    ctx.moveTo(22, 0);
    ctx.lineTo(30, 1);
    ctx.stroke();
  } else if (isElder) {
    // Cozy straw/gardener hat
    ctx.fillStyle = '#d4a362';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(0, -24, 46, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(-24, -50, 48, 28, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#72825e';
    ctx.fillRect(-24, -31, 48, 6);

    // Friendly white beard
    ctx.fillStyle = '#ede8e0';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-26, 12);
    ctx.quadraticCurveTo(-24, 42, 0, 44);
    ctx.quadraticCurveTo(24, 42, 26, 12);
    ctx.quadraticCurveTo(10, 18, 0, 16);
    ctx.quadraticCurveTo(-10, 18, -26, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Blush cheeks
  if (expression === 'shy') {
    ctx.fillStyle = 'rgba(235, 108, 120, 0.68)';
    ctx.beginPath();
    ctx.ellipse(-19, 10, 8, 4.6, 0, 0, Math.PI * 2);
    ctx.ellipse(19, 10, 8, 4.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(210, 82, 96, 0.72)';
    ctx.lineWidth = 1.6;
    [-22, -18, -14, 15, 19, 23].forEach((bx) => {
      ctx.beginPath();
      ctx.moveTo(bx - 1.2, 12.2);
      ctx.lineTo(bx + 1.2, 8);
      ctx.stroke();
    });
  } else {
    ctx.fillStyle = 'rgba(232, 130, 125, 0.42)';
    ctx.beginPath();
    ctx.ellipse(-19, 10, 6.5, 3.8, 0, 0, Math.PI * 2);
    ctx.ellipse(19, 10, 6.5, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Eyes
  const drawEye = (cx: number, isClosed: boolean, shiftX = 0, shiftY = 0) => {
    if (isClosed) {
      ctx.strokeStyle = '#332016';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, 3, 5, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#2d1c13';
      ctx.beginPath();
      ctx.ellipse(cx + shiftX, 2 + shiftY, 4.2, 5.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cx + shiftX - 1.3, shiftY, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  if (expression === 'happy') {
    drawEye(-13, true);
    drawEye(13, true);
  } else if (expression === 'blink') {
    drawEye(-13, true);
    drawEye(13, true);
  } else if (expression === 'wink') {
    drawEye(-13, false);
    drawEye(13, true);
  } else if (expression === 'shy') {
    drawEye(-13, false, 1.5, 1.2);
    drawEye(13, false, 1.5, 1.2);
  } else {
    drawEye(-13, false);
    drawEye(13, false);
  }

  // Mouth
  ctx.strokeStyle = '#6b3828';
  ctx.lineWidth = 2.6;
  if (expression === 'happy') {
    ctx.fillStyle = '#8b4134';
    ctx.beginPath();
    ctx.arc(0, 10.5, 6.2, 0.05 * Math.PI, 0.95 * Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e58888';
    ctx.beginPath();
    ctx.ellipse(0, 14.2, 3.3, 2, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (expression === 'shy') {
    ctx.beginPath();
    ctx.moveTo(-4.5, 14.5);
    ctx.quadraticCurveTo(-2.2, 12.2, 0, 14.5);
    ctx.quadraticCurveTo(2.2, 16.5, 4.5, 14.2);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(0, 10, 5.5, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }

  // Heart pose overlay drawn after head/hijab so hijab drape never clips the heart
  if (pose === 'heart') {
    ctx.fillStyle = '#e05a65';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(0, 82);
    ctx.bezierCurveTo(-14, 71, -18, 53, 0, 62);
    ctx.bezierCurveTo(18, 53, 14, 71, 0, 82);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Tiny glossy highlight
    ctx.fillStyle = 'rgba(255, 224, 228, 0.65)';
    ctx.beginPath();
    ctx.ellipse(-5.5, 64, 2.4, 1.5, -0.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function createChibiSpriteTexture(opts: ChibiDrawOptions, maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    drawChibiCharacter(ctx, canvas.width, canvas.height, opts);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createChickenTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 128, 128);
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#3a2314';
    ctx.fillStyle = '#fff9ec';
    // Body
    ctx.beginPath();
    ctx.ellipse(64, 78, 30, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Wing
    ctx.fillStyle = '#efe0c6';
    ctx.beginPath();
    ctx.ellipse(58, 80, 16, 11, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Comb
    ctx.fillStyle = '#d44c3b';
    ctx.beginPath();
    ctx.arc(76, 44, 7, 0, Math.PI * 2);
    ctx.arc(85, 48, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Beak
    ctx.fillStyle = '#e89b32';
    ctx.beginPath();
    ctx.moveTo(92, 62);
    ctx.lineTo(106, 67);
    ctx.lineTo(92, 72);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Eye
    ctx.fillStyle = '#2d1c13';
    ctx.beginPath();
    ctx.arc(84, 62, 3.5, 0, Math.PI * 2);
    ctx.fill();
    // Legs
    ctx.strokeStyle = '#d68224';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(54, 100);
    ctx.lineTo(54, 116);
    ctx.moveTo(72, 100);
    ctx.lineTo(72, 116);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createGrassTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Rich senja grass base (deep olive-emerald blend)
    ctx.fillStyle = '#476437';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 420; i++) {
      const x = (i * 73) % 256;
      const y = (i * 137) % 256;
      const shade = i % 3 === 0 ? '#557540' : i % 3 === 1 ? '#3c562f' : '#618046';
      ctx.fillStyle = shade;
      ctx.fillRect(x, y, 6 + (i % 5), 3 + (i % 3));
    }
    // Tiny sunlit clover/blade accents
    for (let i = 0; i < 90; i++) {
      const x = (i * 97 + 19) % 256;
      const y = (i * 53 + 11) % 256;
      ctx.fillStyle = i % 5 === 0 ? '#c49d56' : '#6d8d4e';
      ctx.fillRect(x, y, 3, 7);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createStonePathTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#8b7b6c';
    ctx.fillRect(0, 0, 256, 256);
    const rows = 4;
    const h = 256 / rows;
    for (let r = 0; r < rows; r++) {
      const offset = r % 2 === 0 ? 0 : 32;
      for (let c = -1; c < 5; c++) {
        const x = c * 64 + offset + 3;
        const y = r * h + 3;
        const shade = (r + c) % 3 === 0 ? '#aea08f' : (r + c) % 2 === 0 ? '#9d8f80' : '#c0b19e';
        ctx.fillStyle = shade;
        ctx.beginPath();
        ctx.roundRect(x, y, 58, h - 6, 8);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 240, 215, 0.2)';
        ctx.fillRect(x + 4, y + 3, 46, 5);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 3);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createWoodPlankTexture(base = '#966b47', dark = '#764f32', maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 32) {
      ctx.fillStyle = y % 64 === 0 ? base : '#8c613e';
      ctx.fillRect(0, y, 256, 30);
      ctx.fillStyle = dark;
      ctx.fillRect(0, y + 30, 256, 2);
      // wood grain lines
      ctx.fillStyle = 'rgba(58, 35, 20, 0.14)';
      ctx.fillRect(0, y + 9, 256, 2);
      ctx.fillRect(0, y + 20, 256, 1.5);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createRoofTileTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#5f4537';
    ctx.fillRect(0, 0, 256, 256);
    for (let r = 0; r < 8; r++) {
      const y = r * 32;
      const off = r % 2 === 0 ? 0 : 16;
      for (let c = -1; c < 9; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#745240' : '#654636';
        ctx.beginPath();
        ctx.roundRect(c * 32 + off + 1, y + 1, 30, 29, [2, 2, 10, 10]);
        ctx.fill();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createBrickTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#c9b399';
    ctx.fillRect(0, 0, 256, 256);
    for (let r = 0; r < 8; r++) {
      const off = r % 2 === 0 ? 0 : 24;
      for (let c = -1; c < 7; c++) {
        ctx.fillStyle = (r * 3 + c) % 3 === 0 ? '#a85a44' : '#964c38';
        ctx.fillRect(c * 48 + off + 2, r * 32 + 2, 44, 28);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 58);
    grad.addColorStop(0, 'rgba(20, 12, 16, 0.52)');
    grad.addColorStop(0.6, 'rgba(20, 12, 16, 0.22)');
    grad.addColorStop(1, 'rgba(20, 12, 16, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

export function createArcadeScreenTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#14261e';
    ctx.fillRect(0, 0, 128, 128);
    const colors = ['#f4b942', '#4ea8de', '#e36b64', '#6ec27c', '#c87dd9'];
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 6; c++) {
        if ((r * 5 + c) % 2 === 0 || r >= 4) {
          ctx.fillStyle = colors[(r + c) % colors.length];
          ctx.fillRect(16 + c * 16, 20 + r * 14, 13, 11);
        }
      }
    }
    ctx.fillStyle = '#f8e6a8';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('PLAY!', 64, 114);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createSignTexture(title: string, subtitle: string, bg = '#6b4528'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 112;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 256, 112);
    ctx.strokeStyle = '#3a2212';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, 246, 102);
    ctx.fillStyle = '#fbf0d8';
    ctx.textAlign = 'center';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText(title, 128, 52);
    ctx.fillStyle = '#f3cc8a';
    ctx.font = '20px sans-serif';
    ctx.fillText(subtitle, 128, 84);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createExclamationTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 96;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 96, 96);
    ctx.fillStyle = '#f5b942';
    ctx.strokeStyle = '#3a2314';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(22, 10, 52, 66, 14);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(40, 74);
    ctx.lineTo(48, 88);
    ctx.lineTo(56, 74);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#3a2314';
    ctx.fillRect(42, 22, 12, 26);
    ctx.beginPath();
    ctx.arc(48, 60, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
