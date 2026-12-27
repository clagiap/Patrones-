import { ImageAdjustments } from '../types/magico';

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [128, 128, 128];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }
  return [h, s, l];
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  if (s === 0) {
    const v = Math.round(l * 255);
    return [v, v, v];
  }
  const hue2rgb = (p: number, q: number, t: number) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [
    Math.round(hue2rgb(p, q, h + 1 / 3) * 255),
    Math.round(hue2rgb(p, q, h) * 255),
    Math.round(hue2rgb(p, q, h - 1 / 3) * 255),
  ];
}

export function isNeutralAdjustment(adj: ImageAdjustments): boolean {
  return (
    adj.hue === 0 &&
    adj.saturation === 100 &&
    adj.brightness === 100 &&
    adj.contrast === 100 &&
    adj.grayscale === 0 &&
    adj.tintStrength === 0 &&
    !adj.recolorEnabled
  );
}

/**
 * Renders an image onto a Canvas2D with hue, saturation, brightness, contrast,
 * grayscale, optional color tint, AND targeted pixel recoloring that preserves
 * highlights/shadows so yarn, fabric, and drawn pattern lines stay completely natural.
 */
export function processImageToCanvas(
  img: HTMLImageElement,
  adj: ImageAdjustments,
  maxDimension = 1800
): HTMLCanvasElement {
  const nw = img.naturalWidth || 1000;
  const nh = img.naturalHeight || 1000;
  const scale = Math.min(1, maxDimension / Math.max(nw, nh));
  const w = Math.max(1, Math.round(nw * scale));
  const h = Math.max(1, Math.round(nh * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: adj.recolorEnabled });
  if (!ctx) return canvas;

  const filterParts: string[] = [];
  if (adj.hue !== 0) filterParts.push(`hue-rotate(${adj.hue}deg)`);
  if (adj.saturation !== 100) filterParts.push(`saturate(${adj.saturation}%)`);
  if (adj.brightness !== 100) filterParts.push(`brightness(${adj.brightness}%)`);
  if (adj.contrast !== 100) filterParts.push(`contrast(${adj.contrast}%)`);
  if (adj.grayscale > 0) filterParts.push(`grayscale(${adj.grayscale}%)`);

  ctx.filter = filterParts.length > 0 ? filterParts.join(' ') : 'none';
  ctx.drawImage(img, 0, 0, w, h);
  ctx.filter = 'none';

  if (adj.recolorEnabled) {
    const imgData = ctx.getImageData(0, 0, w, h);
    const data = imgData.data;
    const [fr, fg, fb] = hexToRgb(adj.recolorFrom);
    const [tr, tg, tb] = hexToRgb(adj.recolorTo);
    const [, , fl] = rgbToHsl(fr, fg, fb);
    const [th, ts] = rgbToHsl(tr, tg, tb);
    const maxDist = (adj.recolorTolerance / 100) * 210;
    const softEdge = Math.max(16, maxDist * 0.45);

    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 20) continue;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const dr = r - fr;
      const dg = g - fg;
      const db = b - fb;
      const dist = Math.sqrt(dr * dr + dg * dg + db * db);
      if (dist >= maxDist + softEdge) continue;

      const weight = dist <= maxDist ? 1 : 1 - (dist - maxDist) / softEdge;
      const [, , pl] = rgbToHsl(r, g, b);
      // Preserve relative luminance/shading of yarn & folds
      const relL = Math.max(0.05, Math.min(0.95, pl + (fl > 0.1 ? 0 : 0.1)));
      const [nr, ng, nb] = hslToRgb(th, Math.max(0.12, ts), relL);
      data[i] = Math.round(r + (nr - r) * weight);
      data[i + 1] = Math.round(g + (ng - g) * weight);
      data[i + 2] = Math.round(b + (nb - b) * weight);
    }
    ctx.putImageData(imgData, 0, 0);
  }

  if (adj.tintStrength > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'color';
    ctx.globalAlpha = adj.tintStrength / 100;
    ctx.fillStyle = adj.tintColor;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  return canvas;
}

export async function renderAdjustedDataUrl(
  src: string,
  adj: ImageAdjustments,
  maxDimension = 1200
): Promise<string> {
  if (!src) return '';
  if (isNeutralAdjustment(adj)) return src;
  return new Promise((resolve) => {
    const img = new Image();
    if (!src.startsWith('data:') && !src.startsWith('blob:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      try {
        const canvas = processImageToCanvas(img, adj, maxDimension);
        resolve(canvas.toDataURL('image/png'));
      } catch {
        resolve(src);
      }
    };
    img.onerror = () => resolve(src);
    img.src = src;
  });
}

export function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (!src.startsWith('data:') && !src.startsWith('blob:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('No se pudo cargar la imagen.'));
    img.src = src;
  });
}
