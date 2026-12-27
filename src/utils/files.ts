import { DEFAULT_FILTERS, ImageFilters, MaskShape, PatternProject } from '../types/pattern';

export function buildFilterString(filters: ImageFilters = DEFAULT_FILTERS): string {
  const b = filters.brightness ?? 100;
  const c = filters.contrast ?? 100;
  const s = filters.saturation ?? 100;
  const bl = filters.blur ?? 0;
  const g = filters.grayscale ?? 0;
  const sp = filters.sepia ?? 0;
  const parts: string[] = [];
  if (b !== 100) parts.push(`brightness(${b}%)`);
  if (c !== 100) parts.push(`contrast(${c}%)`);
  if (s !== 100) parts.push(`saturate(${s}%)`);
  if (bl > 0) parts.push(`blur(${bl}px)`);
  if (g > 0) parts.push(`grayscale(${g}%)`);
  if (sp > 0) parts.push(`sepia(${sp}%)`);
  return parts.length > 0 ? parts.join(' ') : 'none';
}

export function getMaskClipPath(shape: MaskShape, borderRadius: number): string {
  switch (shape) {
    case 'circle':
      return 'ellipse(50% 50% at 50% 50%)';
    case 'arch':
      return 'inset(0px 0px 0px 0px round 9999px 9999px 0px 0px)';
    case 'diamond':
      return 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)';
    case 'rounded':
      return `inset(0px 0px 0px 0px round ${borderRadius}px)`;
    case 'rect':
    default:
      return 'none';
  }
}

export function readImageFile(file: File): Promise<{ src: string; width: number; height: number; name: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const src = reader.result as string;
      const img = new Image();
      img.onload = () => {
        resolve({
          src,
          width: img.naturalWidth || 1200,
          height: img.naturalHeight || 1200,
          name: file.name.replace(/\.[^.]+$/, ''),
        });
      };
      img.onerror = () => reject(new Error('No se pudo leer la imagen seleccionada.'));
      img.src = src;
    };
    reader.onerror = () => reject(new Error('Error al abrir el archivo.'));
    reader.readAsDataURL(file);
  });
}

export function readJsonPatternFile(file: File): Promise<PatternProject> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result as string) as PatternProject;
        if (!parsed || typeof parsed.width !== 'number' || typeof parsed.height !== 'number' || !Array.isArray(parsed.layers)) {
          reject(new Error('El archivo no es un patrón válido de Moldia.'));
          return;
        }
        resolve(parsed);
      } catch {
        reject(new Error('El archivo JSON está dañado o no tiene el formato correcto.'));
      }
    };
    reader.onerror = () => reject(new Error('Error al leer el archivo de patrón.'));
    reader.readAsText(file);
  });
}

export function sanitizeFileName(name: string): string {
  return (
    name
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9-_]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'patron-moldia'
  );
}
