import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  AbbrevItem,
  DEFAULT_IMAGE_ADJUSTMENTS,
  InstructionSection,
  MaterialItem,
  PatternDocument,
  StepRow,
} from '../types/magico';
import { THEME_PALETTES, uid } from '../data/magicoTemplates';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

const COLOR_KEYWORDS: Array<[RegExp, string]> = [
  [/\b(blanco|blanca|marfil|natural)\b/i, '#F5F2EC'],
  [/\b(crema|crudo|vainilla|hueso)\b/i, '#EDE3D2'],
  [/\b(beige|arena|camel|tostado|avena)\b/i, '#CBB092'],
  [/\b(marr[oó]n|chocolate|caf[eé]|cacao|tabaco)\b/i, '#6B4C3B'],
  [/\b(negro|negra|carb[oó]n)\b/i, '#262626'],
  [/\b(gris|plata|ceniza|plomo)\b/i, '#8E9196'],
  [/\b(rosa|rosado|salm[oó]n|coral|malva|empolvado)\b/i, '#C98990'],
  [/\b(rojo|roja|granate|burdeos|vino|cereza)\b/i, '#A8424A'],
  [/\b(terracota|teja|ladrillo|naranja|melocot[oó]n|calabaza)\b/i, '#C66B43'],
  [/\b(amarillo|amarilla|mostaza|miel|dorado|oro|lim[oó]n)\b/i, '#C99B3B'],
  [/\b(verde|salvia|oliva|menta|esmeralda|bosque|musgo)\b/i, '#5B7C65'],
  [/\b(azul|celeste|marino|turquesa|cielo|petr[oó]leo|vaquero|denim)\b/i, '#4A6E8C'],
  [/\b(lila|lavanda|morado|violeta|p[uú]rpura|uva|berenjena)\b/i, '#7A6494'],
];

function guessColorFromText(text: string, fallbackIdx: number): string {
  for (const [regex, hex] of COLOR_KEYWORDS) {
    if (regex.test(text)) return hex;
  }
  const defaults = ['#527360', '#C8A97E', '#B96B70', '#426482', '#72608C', '#A87439'];
  return defaults[fallbackIdx % defaults.length];
}

export interface ParsedPatternText {
  title: string;
  subtitle: string;
  materials: MaterialItem[];
  abbreviations: AbbrevItem[];
  sections: InstructionSection[];
  notes: string;
  specsPatch: {
    size?: string;
    difficulty?: string;
    hook?: string;
    duration?: string;
  };
}

const MATERIALS_HEADER_RE = /^(materiales|materials|supplies|herramientas|necesitar[aá]s|hilos|lanas)\s*:?$/i;
const ABBREV_HEADER_RE = /^(abreviaturas|abbreviations|puntos|leyenda|s[ií]mbolos)\s*:?$/i;
const NOTES_HEADER_RE = /^(notas|notes|observaciones|consejos|tips|importante|acabados?)\s*:?$/i;
const INSTRUCTIONS_HEADER_RE = /^(instrucciones|instructions|paso a paso|patr[oó]n|elaboraci[oó]n|proceso|realizaci[oó]n|c[oó]mo hacer)\s*:?$/i;

const KNOWN_PART_RE = /^(cabeza|cuerpo|brazos?|piernas?|orejas?|cola|hocico|ojos?|pelo|cabello|gorro|sombrero|vestido|falda|pantal[oó]n|peto|chaqueta|c[aá]rdigan|su[eé]ter|camiseta|bufanda|cuello|mangas?|bolso|bolsillo|base|asas?|tapa|fondo|correa|forro|flor|hoja|lazo|mo[nñ]o|zapatos?|botas?|pies?|manos?|alas?|pico|aletas?|cuernos?|detalles?|montaje|ensamblaje|armado|uni[oó]n|costura|borde|remate|volante|pechera|tirantes?)(\s*\([^)]+\)|\s*x\s*\d+|\s*×\s*\d+|\s+\d+)?\s*:?$/i;

const ROUND_LINE_RE = /^(vta\.?\s*\d+(?:\s*[-–a]\s*\d+)?|vuelta\s*\d+(?:\s*[-–a]\s*\d+)?|v\.?\s*\d+(?:\s*[-–a]\s*\d+)?|hil\.?\s*\d+(?:\s*[-–a]\s*\d+)?|hilera\s*\d+(?:\s*[-–a]\s*\d+)?|fila\s*\d+(?:\s*[-–a]\s*\d+)?|r\.?\s*\d+(?:\s*[-–a]\s*\d+)?|rnd\.?\s*\d+(?:\s*[-–a]\s*\d+)?|row\s*\d+(?:\s*[-–a]\s*\d+)?|paso\s*\d+(?:\s*[-–a]\s*\d+)?|\d+\s*[.)])\s*[:.\-–]?\s*(.+)$/i;

const STITCH_COUNT_TAIL_RE = /(?:\(\s*(\d+\s*(?:p\.?|pts\.?|pb|st|sts|pa|mpa)?)\s*\)|\[\s*(\d+\s*(?:p\.?|pts\.?|pb|st|sts)?)\s*\]|=\s*(\d+\s*(?:p\.?|pts\.?|pb|st|sts)?))\s*\.?$/i;

function cleanBullet(line: string): string {
  return line.replace(/^[\s•·\-–—*✓✔▸►]+/, '').trim();
}

function isLikelySectionHeading(line: string): boolean {
  const trimmed = line.replace(/:$/, '').trim();
  if (!trimmed || trimmed.length > 48) return false;
  if (ROUND_LINE_RE.test(line)) return false;
  if (KNOWN_PART_RE.test(line)) return true;
  if (/^[A-ZÁÉÍÓÚÑ0-9\s()×x\-/]+$/.test(trimmed) && /[A-ZÁÉÍÓÚÑ]{3,}/.test(trimmed)) {
    return true;
  }
  if (line.endsWith(':') && trimmed.split(/\s+/).length <= 5 && !/\d+\s*(pb|pa|mpa|cad|aum|dism|sc|inc|dec)/i.test(trimmed)) {
    return true;
  }
  return false;
}

function parseStepLine(line: string, fallbackStep: number): StepRow {
  const match = line.match(ROUND_LINE_RE);
  if (match) {
    const rawRound = match[1].replace(/\s+/g, ' ').trim();
    let rest = match[2].trim();
    let stitches = '—';
    const tail = rest.match(STITCH_COUNT_TAIL_RE);
    if (tail) {
      stitches = (tail[1] || tail[2] || tail[3] || '').trim();
      rest = rest.slice(0, tail.index).trim();
    }
    return {
      id: uid('r'),
      round: rawRound.replace(/\.$/, ''),
      instruction: rest || line,
      stitches,
    };
  }

  let rest = cleanBullet(line);
  let stitches = '—';
  const tail = rest.match(STITCH_COUNT_TAIL_RE);
  if (tail) {
    stitches = (tail[1] || tail[2] || tail[3] || '').trim();
    rest = rest.slice(0, tail.index).trim();
  }
  return {
    id: uid('r'),
    round: `Paso ${fallbackStep}`,
    instruction: rest,
    stitches,
  };
}

export function parsePatternText(rawText: string, fallbackTitle = 'Mi patrón'): ParsedPatternText {
  const lines = rawText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter((l) => l.length > 0);

  let title = fallbackTitle;
  let subtitle = 'Texto importado y listo para modificar';
  const materials: MaterialItem[] = [];
  const abbreviations: AbbrevItem[] = [];
  const sections: InstructionSection[] = [];
  const noteLines: string[] = [];
  const specsPatch: ParsedPatternText['specsPatch'] = {};

  type Mode = 'preamble' | 'materials' | 'abbrev' | 'instructions' | 'notes';
  let mode: Mode = 'preamble';
  let currentSection: InstructionSection | null = null;
  let titleCaptured = false;

  const ensureSection = (name = 'Instrucciones') => {
    if (!currentSection) {
      currentSection = { id: uid('s'), title: name, rows: [] };
      sections.push(currentSection);
    }
    return currentSection;
  };

  for (const line of lines) {
    // Check inline specs hints
    const hookMatch = line.match(/(?:ganchillo|aguja|crochet|hook)\s*[:\-]?\s*(\d+(?:[.,]\d+)?\s*mm)/i);
    if (hookMatch && !specsPatch.hook) specsPatch.hook = hookMatch[1].replace(',', '.');

    const sizeMatch = line.match(/(?:tama[nñ]o|medida|alto|altura|size)\s*[:\-]?\s*([0-9]+(?:[.,]\d+)?(?:\s*[x×\-–]\s*[0-9]+(?:[.,]\d+)?)?\s*cm)/i);
    if (sizeMatch && !specsPatch.size) specsPatch.size = sizeMatch[1];

    const diffMatch = line.match(/(?:dificultad|nivel|difficulty)\s*[:\-]?\s*(f[aá]cil|intermedio|intermedia|media|medio|avanzado|avanzada|b[aá]sico|principiante)/i);
    if (diffMatch && !specsPatch.difficulty) {
      const d = diffMatch[1];
      specsPatch.difficulty = d.charAt(0).toUpperCase() + d.slice(1).toLowerCase();
    }

    const durMatch = line.match(/(?:tiempo|duraci[oó]n)\s*[:\-]?\s*([^·|]{2,24})/i);
    if (durMatch && !specsPatch.duration) specsPatch.duration = durMatch[1].trim();

    // Check explicit top-level section headers
    if (MATERIALS_HEADER_RE.test(line)) {
      mode = 'materials';
      continue;
    }
    if (ABBREV_HEADER_RE.test(line)) {
      mode = 'abbrev';
      continue;
    }
    if (NOTES_HEADER_RE.test(line)) {
      mode = 'notes';
      continue;
    }
    if (INSTRUCTIONS_HEADER_RE.test(line)) {
      mode = 'instructions';
      currentSection = null;
      continue;
    }

    if (mode === 'preamble') {
      if (ROUND_LINE_RE.test(line) || isLikelySectionHeading(line)) {
        mode = 'instructions';
        if (isLikelySectionHeading(line) && !ROUND_LINE_RE.test(line)) {
          currentSection = {
            id: uid('s'),
            title: line.replace(/:$/, '').trim(),
            rows: [],
          };
          sections.push(currentSection);
          continue;
        }
      } else if (!titleCaptured && line.length <= 75) {
        title = cleanBullet(line).replace(/:$/, '');
        titleCaptured = true;
        continue;
      } else if (subtitle === 'Texto importado y listo para modificar' && line.length <= 110 && !/^(tama[nñ]o|medida|dificultad|nivel|ganchillo|aguja)/i.test(line)) {
        subtitle = cleanBullet(line);
        continue;
      } else if (materials.length === 0 && /^[-•*·]/.test(line)) {
        mode = 'materials';
      } else {
        // Skip pure metadata line already captured in specs
        if (/^(tama[nñ]o|medida|dificultad|nivel|ganchillo|aguja|tiempo|duraci[oó]n)\s*:/i.test(line)) {
          continue;
        }
        mode = 'instructions';
      }
    }

    if (mode === 'materials') {
      if (isLikelySectionHeading(line) && !/^[-•*·]/.test(line)) {
        mode = 'instructions';
        currentSection = {
          id: uid('s'),
          title: line.replace(/:$/, '').trim(),
          rows: [],
        };
        sections.push(currentSection);
        continue;
      }
      if (ROUND_LINE_RE.test(line)) {
        mode = 'instructions';
        ensureSection('Instrucciones').rows.push(parseStepLine(line, 1));
        continue;
      }
      const itemText = cleanBullet(line);
      if (!itemText) continue;
      const parts = itemText.split(/\s*[:\-–—(]\s*/);
      const name = parts[0].trim();
      const detail = parts.slice(1).join(' · ').replace(/\)$/, '').trim();
      materials.push({
        id: uid('m'),
        name: name || itemText,
        detail: detail || '',
        color: guessColorFromText(itemText, materials.length),
      });
      continue;
    }

    if (mode === 'abbrev') {
      if (isLikelySectionHeading(line) && !/^[-•*·]/.test(line) && !line.includes('=')) {
        mode = 'instructions';
        currentSection = {
          id: uid('s'),
          title: line.replace(/:$/, '').trim(),
          rows: [],
        };
        sections.push(currentSection);
        continue;
      }
      if (ROUND_LINE_RE.test(line)) {
        mode = 'instructions';
        ensureSection('Instrucciones').rows.push(parseStepLine(line, 1));
        continue;
      }
      const cleaned = cleanBullet(line);
      const pairMatch = cleaned.match(/^([A-Za-zÁÉÍÓÚáéíóúñÑ0-9.+]{1,12})\s*[:=\-–—]\s*(.+)$/);
      if (pairMatch) {
        abbreviations.push({
          id: uid('a'),
          code: pairMatch[1].trim(),
          meaning: pairMatch[2].trim(),
        });
      } else if (cleaned) {
        abbreviations.push({
          id: uid('a'),
          code: cleaned.split(/\s+/)[0].slice(0, 10),
          meaning: cleaned,
        });
      }
      continue;
    }

    if (mode === 'notes') {
      if (isLikelySectionHeading(line) && KNOWN_PART_RE.test(line)) {
        mode = 'instructions';
        currentSection = {
          id: uid('s'),
          title: line.replace(/:$/, '').trim(),
          rows: [],
        };
        sections.push(currentSection);
        continue;
      }
      noteLines.push(cleanBullet(line));
      continue;
    }

    // Instructions mode
    if (isLikelySectionHeading(line) && !ROUND_LINE_RE.test(line)) {
      currentSection = {
        id: uid('s'),
        title: line.replace(/:$/, '').trim(),
        rows: [],
      };
      sections.push(currentSection);
      continue;
    }

    const sec = ensureSection('Instrucciones');
    sec.rows.push(parseStepLine(line, sec.rows.length + 1));
  }

  // Filter out empty sections
  const nonEmptySections = sections.filter((s) => s.rows.length > 0);
  if (nonEmptySections.length === 0) {
    nonEmptySections.push({
      id: uid('s'),
      title: 'Instrucciones',
      rows: [
        {
          id: uid('r'),
          round: 'Paso 1',
          instruction: rawText.trim() || 'Escribe o pega aquí las indicaciones de tu patrón.',
          stitches: '—',
        },
      ],
    });
  }

  return {
    title,
    subtitle,
    materials,
    abbreviations,
    sections: nonEmptySections,
    notes: noteLines.join('\n'),
    specsPatch,
  };
}

export function buildDocumentFromParsedText(
  rawText: string,
  options: {
    folder: string;
    titleOverride?: string;
    heroImage?: string;
    diagramImage?: string;
  }
): PatternDocument {
  const fallbackTitle = options.titleOverride?.trim() || 'Mi patrón';
  const parsed = parsePatternText(rawText, fallbackTitle);
  const finalTitle = options.titleOverride?.trim() || parsed.title;

  return {
    id: uid('doc'),
    title: finalTitle,
    subtitle: parsed.subtitle,
    author: 'Tu Taller',
    category: options.folder || 'Amigurumi',
    specs: {
      size: parsed.specsPatch.size || 'A medida',
      difficulty: parsed.specsPatch.difficulty || 'Fácil',
      duration: parsed.specsPatch.duration || '—',
      hook: parsed.specsPatch.hook || '—',
    },
    theme: { ...THEME_PALETTES[0] },
    fontStyle: 'editorial',
    fontSize: 'normal',
    layout: options.heroImage ? 'classic' : options.diagramImage ? 'pattern-focus' : 'classic',
    show: {
      heroImage: Boolean(options.heroImage),
      specs: true,
      materials: parsed.materials.length > 0,
      abbreviations: parsed.abbreviations.length > 0,
      instructions: true,
      diagram: Boolean(options.diagramImage),
      notes: Boolean(parsed.notes),
      footer: true,
    },
    heroImage: options.heroImage || '',
    heroCaption: '',
    heroAdjustments: { ...DEFAULT_IMAGE_ADJUSTMENTS },
    diagramImage: options.diagramImage || '',
    diagramTitle: 'Patrón de referencia',
    diagramCaption: '',
    diagramAdjustments: { ...DEFAULT_IMAGE_ADJUSTMENTS },
    materials: parsed.materials,
    abbreviations: parsed.abbreviations,
    sections: parsed.sections,
    notes: parsed.notes,
    footerText: 'Adaptado con Moldia',
    updatedAt: Date.now(),
    isCustom: true,
  };
}

export async function extractPdfData(file: File): Promise<{
  text: string;
  previewImage: string;
  pageCount: number;
}> {
  const buffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: buffer });
  const pdf = await loadingTask.promise;
  const pageCount = pdf.numPages;

  const pageTexts: string[] = [];
  for (let p = 1; p <= pageCount; p++) {
    const page = await pdf.getPage(p);
    const content = await page.getTextContent();
    // Reconstruct lines by grouping items with similar Y coordinate
    const linesMap = new Map<number, Array<{ x: number; str: string }>>();
    for (const rawItem of content.items) {
      if (!('str' in rawItem)) continue;
      const str = rawItem.str;
      if (!str.trim()) continue;
      const y = Math.round(rawItem.transform[5] / 4) * 4;
      const x = rawItem.transform[4];
      const existing = linesMap.get(y) || [];
      existing.push({ x, str });
      linesMap.set(y, existing);
    }
    const sortedYs = Array.from(linesMap.keys()).sort((a, b) => b - a);
    const lines = sortedYs.map((y) =>
      (linesMap.get(y) || [])
        .sort((a, b) => a.x - b.x)
        .map((it) => it.str)
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim()
    );
    if (lines.length > 0) {
      pageTexts.push(lines.join('\n'));
    }
  }

  // Render first page preview image so user can optionally attach it
  let previewImage = '';
  try {
    const firstPage = await pdf.getPage(1);
    const viewport = firstPage.getViewport({ scale: 1.5 });
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);
    const ctx = canvas.getContext('2d');
    if (ctx) {
      await firstPage.render({ canvasContext: ctx, viewport, canvas }).promise;
      previewImage = canvas.toDataURL('image/jpeg', 0.88);
    }
  } catch {
    previewImage = '';
  }

  return {
    text: pageTexts.join('\n\n'),
    previewImage,
    pageCount,
  };
}
