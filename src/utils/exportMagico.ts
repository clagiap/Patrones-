import { jsPDF } from 'jspdf';
import { PatternDocument } from '../types/magico';
import { loadImageElement, processImageToCanvas } from './recolorImage';

const A4_BASE_W = 1240;
const A4_BASE_H = 1754;

function sanitizeName(name: string): string {
  return (
    name
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9-_]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'patron'
  );
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const paragraphs = text.split('\n');
  const out: string[] = [];
  for (const p of paragraphs) {
    if (!p.trim()) {
      out.push('');
      continue;
    }
    const words = p.split(/\s+/);
    let line = words[0] ?? '';
    for (let i = 1; i < words.length; i++) {
      const test = `${line} ${words[i]}`;
      if (ctx.measureText(test).width <= maxWidth) line = test;
      else {
        out.push(line);
        line = words[i];
      }
    }
    out.push(line);
  }
  return out;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export async function renderPatternPages(
  doc: PatternDocument,
  scale = 1.5
): Promise<HTMLCanvasElement[]> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const fontHeading =
    doc.fontStyle === 'editorial'
      ? '"Lora", Georgia, serif'
      : doc.fontStyle === 'craft'
        ? '"Cormorant Garamond", Georgia, serif'
        : '"Plus Jakarta Sans", sans-serif';
  const fontBody =
    doc.fontStyle === 'craft'
      ? '"Lora", Georgia, serif'
      : '"Plus Jakarta Sans", sans-serif';

  const scaleMult = doc.fontSize === 'compact' ? 0.9 : doc.fontSize === 'large' ? 1.12 : 1;
  const { theme, show } = doc;
  const padX = 92;
  const contentW = A4_BASE_W - padX * 2;
  const bottomLimit = A4_BASE_H - 96;

  // Preload and recolor images
  let heroCanvas: HTMLCanvasElement | null = null;
  if (show.heroImage && doc.heroImage) {
    try {
      const img = await loadImageElement(doc.heroImage);
      heroCanvas = processImageToCanvas(img, doc.heroAdjustments, 1600);
    } catch {
      heroCanvas = null;
    }
  }
  let diagramCanvas: HTMLCanvasElement | null = null;
  if (show.diagram && doc.diagramImage) {
    try {
      const img = await loadImageElement(doc.diagramImage);
      diagramCanvas = processImageToCanvas(img, doc.diagramAdjustments, 2000);
    } catch {
      diagramCanvas = null;
    }
  }

  const pages: HTMLCanvasElement[] = [];
  let ctx!: CanvasRenderingContext2D;
  let y = 0;

  const newPage = () => {
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(A4_BASE_W * scale);
    canvas.height = Math.round(A4_BASE_H * scale);
    const c = canvas.getContext('2d')!;
    c.scale(scale, scale);
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = 'high';
    c.fillStyle = theme.pageBg;
    c.fillRect(0, 0, A4_BASE_W, A4_BASE_H);
    c.fillStyle = theme.primary;
    c.fillRect(0, 0, A4_BASE_W, 18);
    pages.push(canvas);
    ctx = c;
    y = 78;
  };

  const ensureSpace = (needed: number) => {
    if (y + needed > bottomLimit) {
      newPage();
    }
  };

  const drawSectionHeader = (title: string, note?: string) => {
    ensureSpace(74);
    ctx.font = `600 ${Math.round(30 * scaleMult)}px ${fontHeading}`;
    ctx.fillStyle = theme.primary;
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';
    ctx.fillText(title, padX, y);
    if (note) {
      ctx.font = `italic ${Math.round(20 * scaleMult)}px ${fontBody}`;
      ctx.fillStyle = theme.mutedText;
      ctx.textAlign = 'right';
      ctx.fillText(note, A4_BASE_W - padX, y + 6);
      ctx.textAlign = 'left';
    }
    y += Math.round(42 * scaleMult);
    ctx.strokeStyle = `${theme.primary}66`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padX, y);
    ctx.lineTo(A4_BASE_W - padX, y);
    ctx.stroke();
    y += 18;
  };

  const drawDiagram = (tall: boolean) => {
    if (!diagramCanvas) return;
    const maxH = tall ? 820 : 540;
    ensureSpace(280);
    drawSectionHeader(doc.diagramTitle || 'Patrón y esquema');
    const ratio = diagramCanvas.width / Math.max(1, diagramCanvas.height);
    let drawW = contentW - 36;
    let drawH = drawW / ratio;
    if (drawH > maxH) {
      drawH = maxH;
      drawW = drawH * ratio;
    }
    if (y + drawH + 56 > bottomLimit) {
      newPage();
      drawSectionHeader(doc.diagramTitle || 'Patrón y esquema');
    }
    roundRect(ctx, padX, y, contentW, drawH + 28, 18);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = `${theme.primary}33`;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.drawImage(diagramCanvas, padX + (contentW - drawW) / 2, y + 14, drawW, drawH);
    y += drawH + 40;
    if (doc.diagramCaption) {
      ctx.font = `400 ${Math.round(19 * scaleMult)}px ${fontBody}`;
      ctx.fillStyle = theme.mutedText;
      ctx.textAlign = 'center';
      ctx.fillText(doc.diagramCaption, A4_BASE_W / 2, y);
      ctx.textAlign = 'left';
      y += 38;
    }
  };

  // --- PAGE 1 ---
  newPage();

  // Header
  ctx.font = `600 20px ${fontBody}`;
  ctx.fillStyle = theme.primary;
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';
  ctx.fillText(`${doc.category} · ${doc.author}`, padX, y);
  y += 34;

  ctx.font = `700 ${Math.round(54 * scaleMult)}px ${fontHeading}`;
  ctx.fillStyle = theme.textColor;
  const titleLines = wrapLines(ctx, doc.title || 'Patrón', contentW - 60);
  titleLines.forEach((line) => {
    ctx.fillText(line, padX, y);
    y += Math.round(62 * scaleMult);
  });

  if (doc.subtitle) {
    ctx.font = `400 ${Math.round(23 * scaleMult)}px ${fontBody}`;
    ctx.fillStyle = theme.mutedText;
    const subLines = wrapLines(ctx, doc.subtitle, contentW);
    subLines.forEach((line) => {
      ctx.fillText(line, padX, y);
      y += Math.round(30 * scaleMult);
    });
  }

  y += 14;
  ctx.strokeStyle = `${theme.primary}40`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, y);
  ctx.lineTo(A4_BASE_W - padX, y);
  ctx.stroke();
  ctx.fillStyle = theme.secondary;
  ctx.fillRect(padX, y - 3, 90, 6);
  y += 34;

  const isPatternFirst = doc.layout === 'pattern-focus';

  if (!isPatternFirst && (heroCanvas || show.specs || (show.materials && doc.materials.length > 0))) {
    const startTop = y;
    let leftBottom = startTop;
    let rightX = padX;
    let rightW = contentW;

    if (heroCanvas) {
      const imgW = 400;
      const imgH = 520;
      ctx.save();
      roundRect(ctx, padX, y, imgW, imgH, 18);
      ctx.clip();
      const baseScale = Math.max(imgW / heroCanvas.width, imgH / heroCanvas.height);
      const dw = heroCanvas.width * baseScale;
      const dh = heroCanvas.height * baseScale;
      ctx.drawImage(heroCanvas, padX + (imgW - dw) / 2, y + (imgH - dh) / 2, dw, dh);
      ctx.restore();
      roundRect(ctx, padX, y, imgW, imgH, 18);
      ctx.strokeStyle = `${theme.primary}2A`;
      ctx.lineWidth = 2;
      ctx.stroke();
      leftBottom = y + imgH + 12;

      if (doc.heroCaption) {
        ctx.font = `400 18px ${fontBody}`;
        ctx.fillStyle = theme.mutedText;
        ctx.textAlign = 'center';
        const capLines = wrapLines(ctx, doc.heroCaption, imgW);
        capLines.forEach((l) => {
          ctx.fillText(l, padX + imgW / 2, leftBottom);
          leftBottom += 24;
        });
        ctx.textAlign = 'left';
      }

      rightX = padX + imgW + 40;
      rightW = contentW - imgW - 40;
    }

    let ry = startTop;
    if (show.specs) {
      roundRect(ctx, rightX, ry, rightW, 152, 16);
      ctx.fillStyle = theme.surfaceBg;
      ctx.fill();

      const specs = [
        { k: 'Tamaño final', v: doc.specs.size },
        { k: 'Dificultad', v: doc.specs.difficulty },
        { k: 'Tiempo aprox.', v: doc.specs.duration },
        { k: 'Gancho / Aguja', v: doc.specs.hook },
      ];
      specs.forEach((sp, i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const sx = rightX + 24 + col * (rightW / 2 - 12);
        const sy = ry + 22 + row * 64;
        ctx.font = `500 17px ${fontBody}`;
        ctx.fillStyle = theme.mutedText;
        ctx.fillText(sp.k, sx, sy);
        ctx.font = `600 23px ${fontBody}`;
        ctx.fillStyle = theme.textColor;
        ctx.fillText(sp.v || '—', sx, sy + 24);
      });
      ry += 182;
    }

    if (show.materials && doc.materials.length > 0) {
      ctx.font = `600 ${Math.round(27 * scaleMult)}px ${fontHeading}`;
      ctx.fillStyle = theme.primary;
      ctx.fillText('Materiales y colores', rightX, ry);
      ry += 38;
      ctx.strokeStyle = `${theme.primary}55`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(rightX, ry);
      ctx.lineTo(rightX + rightW, ry);
      ctx.stroke();
      ry += 18;

      doc.materials.forEach((m) => {
        ctx.beginPath();
        ctx.arc(rightX + 11, ry + 13, 10, 0, Math.PI * 2);
        ctx.fillStyle = m.color;
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.18)';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.font = `600 ${Math.round(21 * scaleMult)}px ${fontBody}`;
        ctx.fillStyle = theme.textColor;
        const txt = m.detail ? `${m.name} — ${m.detail}` : m.name;
        const lines = wrapLines(ctx, txt, rightW - 34);
        lines.forEach((l) => {
          ctx.fillText(l, rightX + 34, ry + 1);
          ry += Math.round(28 * scaleMult);
        });
        ry += 8;
      });
    }

    y = Math.max(leftBottom, ry) + 28;
  } else {
    if (show.specs) {
      roundRect(ctx, padX, y, contentW, 92, 14);
      ctx.fillStyle = theme.surfaceBg;
      ctx.fill();
      const specs = [
        { k: 'Tamaño', v: doc.specs.size },
        { k: 'Dificultad', v: doc.specs.difficulty },
        { k: 'Tiempo', v: doc.specs.duration },
        { k: 'Aguja', v: doc.specs.hook },
      ];
      specs.forEach((sp, i) => {
        const sx = padX + 26 + i * (contentW / 4);
        ctx.font = `500 17px ${fontBody}`;
        ctx.fillStyle = theme.mutedText;
        ctx.fillText(sp.k, sx, y + 18);
        ctx.font = `600 22px ${fontBody}`;
        ctx.fillStyle = theme.textColor;
        ctx.fillText(sp.v || '—', sx, y + 44);
      });
      y += 120;
    }

    if (isPatternFirst) drawDiagram(true);

    if (show.materials && doc.materials.length > 0) {
      drawSectionHeader('Materiales y colores');
      doc.materials.forEach((m) => {
        ensureSpace(40);
        ctx.beginPath();
        ctx.arc(padX + 12, y + 12, 10, 0, Math.PI * 2);
        ctx.fillStyle = m.color;
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.18)';
        ctx.stroke();
        ctx.font = `600 ${Math.round(21 * scaleMult)}px ${fontBody}`;
        ctx.fillStyle = theme.textColor;
        ctx.fillText(m.detail ? `${m.name} · ${m.detail}` : m.name, padX + 34, y);
        y += 36;
      });
      y += 16;
    }
  }

  // Abbreviations
  if (show.abbreviations && doc.abbreviations.length > 0) {
    drawSectionHeader('Abreviaturas');
    const cols = 3;
    const colW = contentW / cols;
    const startY = y;
    doc.abbreviations.forEach((ab, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const ax = padX + col * colW;
      const ay = startY + row * 34;
      ctx.font = `600 ${Math.round(19 * scaleMult)}px "IBM Plex Mono", monospace`;
      ctx.fillStyle = theme.primary;
      ctx.fillText(`${ab.code}:`, ax, ay);
      ctx.font = `400 ${Math.round(19 * scaleMult)}px ${fontBody}`;
      ctx.fillStyle = theme.mutedText;
      ctx.fillText(ab.meaning, ax + ctx.measureText(`${ab.code}: `).width + 4, ay);
    });
    y = startY + Math.ceil(doc.abbreviations.length / cols) * 34 + 28;
  }

  // Instructions
  if (show.instructions && doc.sections.length > 0) {
    doc.sections.forEach((sec) => {
      drawSectionHeader(sec.title, sec.note);
      sec.rows.forEach((row, rIdx) => {
        ctx.font = `400 ${Math.round(21 * scaleMult)}px ${fontBody}`;
        const instLines = wrapLines(ctx, row.instruction, contentW - 290);
        const rowH = Math.max(40, instLines.length * Math.round(28 * scaleMult) + 16);
        ensureSpace(rowH + 8);
        if (rIdx % 2 === 1) {
          roundRect(ctx, padX, y, contentW, rowH, 8);
          ctx.fillStyle = theme.surfaceBg;
          ctx.fill();
        }
        ctx.font = `600 ${Math.round(19 * scaleMult)}px "IBM Plex Mono", monospace`;
        ctx.fillStyle = theme.primary;
        ctx.fillText(row.round, padX + 16, y + 10);

        ctx.font = `400 ${Math.round(21 * scaleMult)}px ${fontBody}`;
        ctx.fillStyle = theme.textColor;
        instLines.forEach((l, li) => {
          ctx.fillText(l, padX + 180, y + 9 + li * Math.round(28 * scaleMult));
        });

        ctx.font = `500 ${Math.round(19 * scaleMult)}px "IBM Plex Mono", monospace`;
        ctx.fillStyle = theme.mutedText;
        ctx.textAlign = 'right';
        ctx.fillText(row.stitches || '—', A4_BASE_W - padX - 16, y + 10);
        ctx.textAlign = 'left';
        y += rowH + 4;
      });
      y += 24;
    });
  }

  if (!isPatternFirst) drawDiagram(false);

  // Notes
  if (show.notes && doc.notes.trim()) {
    ctx.font = `400 ${Math.round(20 * scaleMult)}px ${fontBody}`;
    const noteLines = wrapLines(ctx, doc.notes, contentW - 52);
    const boxH = 56 + noteLines.length * Math.round(28 * scaleMult);
    ensureSpace(boxH + 20);
    roundRect(ctx, padX, y, contentW, boxH, 16);
    ctx.fillStyle = theme.surfaceBg;
    ctx.fill();
    ctx.strokeStyle = `${theme.primary}30`;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.font = `600 19px ${fontBody}`;
    ctx.fillStyle = theme.primary;
    ctx.fillText('Notas y consejos', padX + 26, y + 20);
    ctx.font = `400 ${Math.round(20 * scaleMult)}px ${fontBody}`;
    ctx.fillStyle = theme.textColor;
    noteLines.forEach((l, li) => {
      ctx.fillText(l, padX + 26, y + 50 + li * Math.round(28 * scaleMult));
    });
  }

  // Footer on every page
  pages.forEach((canvas, idx) => {
    const c = canvas.getContext('2d')!;
    if (show.footer) {
      c.strokeStyle = `${theme.primary}25`;
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(padX, A4_BASE_H - 72);
      c.lineTo(A4_BASE_W - padX, A4_BASE_H - 72);
      c.stroke();

      c.font = `400 18px ${fontBody}`;
      c.fillStyle = theme.mutedText;
      c.textAlign = 'left';
      c.textBaseline = 'top';
      c.fillText(doc.footerText || '', padX, A4_BASE_H - 54);
      c.textAlign = 'right';
      c.fillText(`Página ${idx + 1} de ${pages.length}`, A4_BASE_W - padX, A4_BASE_H - 54);
      c.textAlign = 'left';
    }
  });

  return pages;
}

export async function exportMagicoDocument(
  doc: PatternDocument,
  format: 'pdf' | 'png' | 'jpg',
  scale: 1 | 1.5 | 2
): Promise<{ pages: number; width: number; height: number }> {
  const pages = await renderPatternPages(doc, scale);
  const name = sanitizeName(doc.title);

  if (format === 'pdf') {
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });
    pages.forEach((canvas, idx) => {
      if (idx > 0) pdf.addPage('a4', 'portrait');
      const dataUrl = canvas.toDataURL('image/jpeg', 0.94);
      pdf.addImage(dataUrl, 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
    });
    pdf.save(`${name}.pdf`);
  } else {
    const mime = format === 'png' ? 'image/png' : 'image/jpeg';
    pages.forEach((canvas, idx) => {
      const link = document.createElement('a');
      link.download = pages.length > 1 ? `${name}-pag-${idx + 1}.${format}` : `${name}.${format}`;
      link.href = canvas.toDataURL(mime, format === 'jpg' ? 0.95 : undefined);
      document.body.appendChild(link);
      link.click();
      link.remove();
    });
  }

  return {
    pages: pages.length,
    width: pages[0]?.width ?? 0,
    height: pages[0]?.height ?? 0,
  };
}

export function exportMagicoJson(doc: PatternDocument) {
  const blob = new Blob([JSON.stringify({ ...doc, updatedAt: Date.now() }, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${sanitizeName(doc.title)}.patron.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
