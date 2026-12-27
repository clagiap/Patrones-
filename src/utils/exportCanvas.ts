import { jsPDF } from 'jspdf';
import {
  CanvasBackground,
  ExportOptions,
  ImageLayer,
  Layer,
  MaskShape,
  PatternProject,
  ShapeLayer,
  TextLayer,
} from '../types/pattern';
import { buildFilterString, sanitizeFileName } from './files';

const MAX_CANVAS_SIDE = 8192;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (!src.startsWith('data:') && !src.startsWith('blob:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`No se pudo cargar la imagen: ${src.slice(0, 48)}`));
    img.src = src;
  });
}

function traceMaskPath(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  shape: MaskShape,
  borderRadius: number
) {
  ctx.beginPath();
  if (shape === 'circle') {
    ctx.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
  } else if (shape === 'diamond') {
    ctx.moveTo(w / 2, 0);
    ctx.lineTo(w, h / 2);
    ctx.lineTo(w / 2, h);
    ctx.lineTo(0, h / 2);
    ctx.closePath();
  } else if (shape === 'arch') {
    const r = Math.min(w / 2, h);
    ctx.moveTo(0, h);
    ctx.lineTo(0, r);
    ctx.arcTo(0, 0, w / 2, 0, r);
    ctx.arcTo(w, 0, w, r, r);
    ctx.lineTo(w, h);
    ctx.closePath();
  } else if (shape === 'rounded' && borderRadius > 0) {
    const r = Math.min(borderRadius, w / 2, h / 2);
    ctx.moveTo(r, 0);
    ctx.arcTo(w, 0, w, h, r);
    ctx.arcTo(w, h, 0, h, r);
    ctx.arcTo(0, h, 0, 0, r);
    ctx.arcTo(0, 0, w, 0, r);
    ctx.closePath();
  } else {
    ctx.rect(0, 0, w, h);
  }
}

function transformText(text: string, mode: TextLayer['textTransform']): string {
  switch (mode) {
    case 'uppercase':
      return text.toUpperCase();
    case 'lowercase':
      return text.toLowerCase();
    case 'capitalize':
      return text.replace(/\b\p{L}/gu, (ch) => ch.toUpperCase());
    default:
      return text;
  }
}

function measureTrackedText(ctx: CanvasRenderingContext2D, line: string, letterSpacing: number): number {
  if (!line) return 0;
  if (letterSpacing === 0) return ctx.measureText(line).width;
  let total = 0;
  for (let i = 0; i < line.length; i++) {
    total += ctx.measureText(line[i]).width;
    if (i < line.length - 1) total += letterSpacing;
  }
  return total;
}

function wrapParagraphs(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  letterSpacing: number
): string[] {
  const paragraphs = text.split('\n');
  const lines: string[] = [];
  for (const para of paragraphs) {
    if (!para.trim()) {
      lines.push('');
      continue;
    }
    const words = para.split(' ');
    let current = words[0] ?? '';
    for (let i = 1; i < words.length; i++) {
      const candidate = `${current} ${words[i]}`;
      if (measureTrackedText(ctx, candidate, letterSpacing) <= maxWidth) {
        current = candidate;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
  }
  return lines;
}

function drawTrackedLine(
  ctx: CanvasRenderingContext2D,
  line: string,
  x: number,
  y: number,
  align: TextLayer['align'],
  letterSpacing: number,
  mode: 'fill' | 'stroke'
) {
  const width = measureTrackedText(ctx, line, letterSpacing);
  let cursor = x;
  if (align === 'center') cursor = x - width / 2;
  else if (align === 'right') cursor = x - width;

  if (letterSpacing === 0) {
    if (mode === 'stroke') ctx.strokeText(line, cursor, y);
    else ctx.fillText(line, cursor, y);
    return;
  }

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (mode === 'stroke') ctx.strokeText(ch, cursor, y);
    else ctx.fillText(ch, cursor, y);
    cursor += ctx.measureText(ch).width + letterSpacing;
  }
}

async function drawBackground(
  ctx: CanvasRenderingContext2D,
  bg: CanvasBackground,
  width: number,
  height: number,
  forceTransparent: boolean
) {
  if (forceTransparent || bg.type === 'transparent') return;

  if (bg.color) {
    ctx.fillStyle = bg.color;
    ctx.fillRect(0, 0, width, height);
  }

  if (bg.type !== 'image' || !bg.imageSrc) return;

  try {
    const img = await loadImage(bg.imageSrc);
    ctx.save();
    ctx.globalAlpha = bg.opacity;
    ctx.filter = buildFilterString(bg.filters);

    const iw = img.naturalWidth || width;
    const ih = img.naturalHeight || height;

    if (bg.mode === 'stretch') {
      ctx.drawImage(img, 0, 0, width, height);
    } else {
      const ratio = bg.mode === 'cover' ? Math.max(width / iw, height / ih) : Math.min(width / iw, height / ih);
      const dw = iw * ratio * (bg.scale || 1);
      const dh = ih * ratio * (bg.scale || 1);
      const dx = (width - dw) / 2 + (bg.offsetX / 100) * width;
      const dy = (height - dh) / 2 + (bg.offsetY / 100) * height;
      ctx.translate(width / 2, height / 2);
      ctx.rotate((bg.rotation * Math.PI) / 180);
      ctx.drawImage(img, dx - width / 2, dy - height / 2, dw, dh);
    }
    ctx.restore();
  } catch {
    // Graceful fallback keeps background color visible
  }
}

async function drawImageLayer(ctx: CanvasRenderingContext2D, layer: ImageLayer) {
  const { width: w, height: h } = layer;
  ctx.save();
  ctx.translate(layer.x + w / 2, layer.y + h / 2);
  ctx.rotate((layer.rotation * Math.PI) / 180);
  ctx.translate(-w / 2, -h / 2);
  ctx.globalAlpha = layer.opacity;

  if (layer.shadowEnabled) {
    ctx.save();
    traceMaskPath(ctx, w, h, layer.maskShape, layer.borderRadius);
    ctx.shadowColor = layer.shadowColor || 'rgba(0,0,0,0.18)';
    ctx.shadowBlur = layer.shadowBlur;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = layer.shadowOffsetY;
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  traceMaskPath(ctx, w, h, layer.maskShape, layer.borderRadius);
  ctx.clip();

  if (layer.src) {
    try {
      const img = await loadImage(layer.src);
      const iw = img.naturalWidth || w;
      const ih = img.naturalHeight || h;
      const baseScale = layer.fit === 'cover' ? Math.max(w / iw, h / ih) : Math.min(w / iw, h / ih);
      const zoom = layer.cropZoom || 1;
      const dw = iw * baseScale * zoom;
      const dh = ih * baseScale * zoom;
      const offsetX = (layer.cropOffsetX / 100) * (w / 2);
      const offsetY = (layer.cropOffsetY / 100) * (h / 2);

      ctx.filter = buildFilterString(layer.filters);
      ctx.translate(w / 2 + offsetX, h / 2 + offsetY);
      ctx.scale(layer.flipX ? -1 : 1, layer.flipY ? -1 : 1);
      ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
    } catch {
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(0, 0, w, h);
    }
  } else {
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(0, 0, w, h);
  }
  ctx.restore();

  if (layer.borderWidth > 0) {
    ctx.save();
    traceMaskPath(ctx, w, h, layer.maskShape, layer.borderRadius);
    ctx.strokeStyle = layer.borderColor;
    ctx.lineWidth = layer.borderWidth * 2;
    ctx.clip();
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

function drawShapeLayer(ctx: CanvasRenderingContext2D, layer: ShapeLayer) {
  const { width: w, height: h } = layer;
  ctx.save();
  ctx.translate(layer.x + w / 2, layer.y + h / 2);
  ctx.rotate((layer.rotation * Math.PI) / 180);
  ctx.translate(-w / 2, -h / 2);
  ctx.globalAlpha = layer.opacity;

  if (layer.shape === 'line') {
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.strokeStyle = layer.stroke || layer.fill;
    ctx.lineWidth = Math.max(1, layer.strokeWidth || h);
    if (layer.strokeStyle === 'dashed') ctx.setLineDash([12, 8]);
    else if (layer.strokeStyle === 'dotted') ctx.setLineDash([3, 6]);
    ctx.stroke();
    ctx.restore();
    return;
  }

  ctx.beginPath();
  if (layer.shape === 'circle') {
    ctx.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
  } else if (layer.shape === 'arch') {
    const r = Math.min(w / 2, h);
    ctx.moveTo(0, h);
    ctx.lineTo(0, r);
    ctx.arcTo(0, 0, w / 2, 0, r);
    ctx.arcTo(w, 0, w, r, r);
    ctx.lineTo(w, h);
    ctx.closePath();
  } else {
    const r = Math.min(layer.borderRadius, w / 2, h / 2);
    if (r > 0) {
      ctx.moveTo(r, 0);
      ctx.arcTo(w, 0, w, h, r);
      ctx.arcTo(w, h, 0, h, r);
      ctx.arcTo(0, h, 0, 0, r);
      ctx.arcTo(0, 0, w, 0, r);
      ctx.closePath();
    } else {
      ctx.rect(0, 0, w, h);
    }
  }

  if (layer.fill && layer.fill !== 'transparent' && layer.fillOpacity > 0) {
    ctx.save();
    ctx.globalAlpha = layer.opacity * layer.fillOpacity;
    ctx.fillStyle = layer.fill;
    ctx.fill();
    ctx.restore();
  }

  if (layer.strokeWidth > 0 && layer.stroke && layer.stroke !== 'transparent') {
    ctx.strokeStyle = layer.stroke;
    ctx.lineWidth = layer.strokeWidth;
    if (layer.strokeStyle === 'dashed') ctx.setLineDash([12, 8]);
    else if (layer.strokeStyle === 'dotted') ctx.setLineDash([3, 6]);
    ctx.stroke();
  }

  ctx.restore();
}

function drawTextLayer(ctx: CanvasRenderingContext2D, layer: TextLayer) {
  const { width: w, height: h } = layer;
  ctx.save();
  ctx.translate(layer.x + w / 2, layer.y + h / 2);
  ctx.rotate((layer.rotation * Math.PI) / 180);
  ctx.translate(-w / 2, -h / 2);
  ctx.globalAlpha = layer.opacity;

  const pad = layer.backgroundEnabled ? layer.backgroundPadding : 0;
  if (layer.backgroundEnabled && layer.backgroundColor) {
    const r = Math.min(layer.backgroundRadius, w / 2, h / 2);
    ctx.beginPath();
    if (r > 0) {
      ctx.moveTo(r, 0);
      ctx.arcTo(w, 0, w, h, r);
      ctx.arcTo(w, h, 0, h, r);
      ctx.arcTo(0, h, 0, 0, r);
      ctx.arcTo(0, 0, w, 0, r);
      ctx.closePath();
    } else {
      ctx.rect(0, 0, w, h);
    }
    ctx.fillStyle = layer.backgroundColor;
    ctx.fill();
  }

  ctx.font = `${layer.fontStyle} ${layer.fontWeight} ${layer.fontSize}px ${layer.fontFamily}`;
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';

  const renderedText = transformText(layer.text, layer.textTransform);
  const maxWidth = Math.max(20, w - pad * 2);
  const lines = wrapParagraphs(ctx, renderedText, maxWidth, layer.letterSpacing);
  const linePx = layer.fontSize * layer.lineHeight;
  const totalTextHeight = lines.length * linePx;
  const startY = Math.max(pad, (h - totalTextHeight) / 2);

  const anchorX = layer.align === 'center' ? w / 2 : layer.align === 'right' ? w - pad : pad;

  if (layer.shadowEnabled) {
    ctx.shadowColor = layer.shadowColor || 'rgba(0,0,0,0.25)';
    ctx.shadowBlur = layer.shadowBlur;
    ctx.shadowOffsetX = layer.shadowOffsetX;
    ctx.shadowOffsetY = layer.shadowOffsetY;
  }

  lines.forEach((line, idx) => {
    const y = startY + idx * linePx + (linePx - layer.fontSize) * 0.15;
    if (layer.strokeWidth > 0) {
      ctx.save();
      ctx.strokeStyle = layer.strokeColor;
      ctx.lineWidth = layer.strokeWidth * 2;
      ctx.lineJoin = 'round';
      drawTrackedLine(ctx, line, anchorX, y, layer.align, layer.letterSpacing, 'stroke');
      ctx.restore();
    }
    ctx.fillStyle = layer.color;
    drawTrackedLine(ctx, line, anchorX, y, layer.align, layer.letterSpacing, 'fill');
  });

  ctx.restore();
}

export async function renderProjectToCanvas(
  project: PatternProject,
  scale: number,
  forceTransparent = false
): Promise<{ canvas: HTMLCanvasElement; actualScale: number; clamped: boolean }> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const maxSide = Math.max(project.width, project.height);
  const safeMaxScale = Math.max(0.25, MAX_CANVAS_SIDE / maxSide);
  const actualScale = Math.min(scale, safeMaxScale);
  const clamped = actualScale < scale - 0.01;

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(project.width * actualScale));
  canvas.height = Math.max(1, Math.round(project.height * actualScale));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('No se pudo inicializar el lienzo de exportación.');

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.scale(actualScale, actualScale);

  await drawBackground(ctx, project.background, project.width, project.height, forceTransparent);

  for (const layer of project.layers) {
    if (!layer.visible) continue;
    await drawSingleLayer(ctx, layer);
  }

  return { canvas, actualScale, clamped };
}

async function drawSingleLayer(ctx: CanvasRenderingContext2D, layer: Layer) {
  if (layer.type === 'shape') drawShapeLayer(ctx, layer);
  else if (layer.type === 'image') await drawImageLayer(ctx, layer);
  else if (layer.type === 'text') drawTextLayer(ctx, layer);
}

export async function generateThumbnail(project: PatternProject, maxDim = 420): Promise<string> {
  const scale = Math.min(maxDim / project.width, maxDim / project.height, 0.5);
  const { canvas } = await renderProjectToCanvas(project, scale, false);
  return canvas.toDataURL('image/jpeg', 0.82);
}

export async function exportPattern(project: PatternProject, options: ExportOptions): Promise<{ width: number; height: number; clamped: boolean }> {
  const baseName = sanitizeFileName(options.fileName || project.name);
  const isTransparent = options.format !== 'jpg' && (options.transparentBg || project.background.type === 'transparent');
  const { canvas, clamped } = await renderProjectToCanvas(project, options.scale, isTransparent);

  if (options.format === 'pdf') {
    const orientation = canvas.width >= canvas.height ? 'landscape' : 'portrait';
    // Convert pixels at 300 DPI to millimeters
    const widthMm = (canvas.width / 300) * 25.4;
    const heightMm = (canvas.height / 300) * 25.4;
    const doc = new jsPDF({
      orientation,
      unit: 'mm',
      format: [widthMm, heightMm],
      compress: true,
    });
    const mime = isTransparent ? 'image/png' : 'image/jpeg';
    const dataUrl = canvas.toDataURL(mime, isTransparent ? undefined : options.quality);
    doc.addImage(dataUrl, isTransparent ? 'PNG' : 'JPEG', 0, 0, widthMm, heightMm, undefined, 'FAST');
    doc.save(`${baseName}-${canvas.width}x${canvas.height}.pdf`);
    return { width: canvas.width, height: canvas.height, clamped };
  }

  const mimeMap = {
    png: 'image/png',
    jpg: 'image/jpeg',
    webp: 'image/webp',
  } as const;
  const mime = mimeMap[options.format];
  const blob: Blob = await new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('No se pudo generar el archivo de imagen.'))),
      mime,
      options.format === 'png' ? undefined : options.quality
    );
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${baseName}-${canvas.width}x${canvas.height}.${options.format}`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);

  return { width: canvas.width, height: canvas.height, clamped };
}

export function exportEditableTemplateJson(project: PatternProject) {
  const cleanName = sanitizeFileName(project.name);
  const payload = JSON.stringify({ ...project, updatedAt: Date.now() }, null, 2);
  const blob = new Blob([payload], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${cleanName}.moldia.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
