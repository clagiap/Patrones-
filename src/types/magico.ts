export interface ThemePalette {
  id: string;
  name: string;
  primary: string;
  secondary: string;
  pageBg: string;
  surfaceBg: string;
  textColor: string;
  mutedText: string;
}

export interface ImageAdjustments {
  hue: number; // -180 to 180
  saturation: number; // 0 to 200 (default 100)
  brightness: number; // 40 to 180 (default 100)
  contrast: number; // 40 to 180 (default 100)
  grayscale: number; // 0 to 100
  tintColor: string;
  tintStrength: number; // 0 to 65 (%)
  recolorEnabled: boolean;
  recolorFrom: string; // hex color to replace
  recolorTo: string; // hex target color
  recolorTolerance: number; // 10 to 95
}

export const DEFAULT_IMAGE_ADJUSTMENTS: ImageAdjustments = {
  hue: 0,
  saturation: 100,
  brightness: 100,
  contrast: 100,
  grayscale: 0,
  tintColor: '#C46D6D',
  tintStrength: 0,
  recolorEnabled: false,
  recolorFrom: '#8F9B8B',
  recolorTo: '#C46D6D',
  recolorTolerance: 42,
};

export interface MaterialItem {
  id: string;
  name: string;
  detail: string;
  color: string;
}

export interface AbbrevItem {
  id: string;
  code: string;
  meaning: string;
}

export interface StepRow {
  id: string;
  round: string;
  instruction: string;
  stitches: string;
}

export interface InstructionSection {
  id: string;
  title: string;
  note?: string;
  rows: StepRow[];
}

export interface PatternSpecs {
  size: string;
  difficulty: string;
  duration: string;
  hook: string;
}

export interface PatternVisibility {
  heroImage: boolean;
  specs: boolean;
  materials: boolean;
  abbreviations: boolean;
  instructions: boolean;
  diagram: boolean;
  notes: boolean;
  footer: boolean;
}

export type PatternFontStyle = 'editorial' | 'modern' | 'craft';
export type PatternTextScale = 'compact' | 'normal' | 'large';
export type PatternLayoutMode = 'classic' | 'pattern-focus';

export const DEFAULT_FOLDERS = [
  'Animales',
  'Muñecos',
  'Ropa',
  'Bolsos',
  'Bebés',
  'Accesorios',
  'Personajes',
  'Hogar',
  'Amigurumi',
] as const;

export interface PatternFolder {
  id: string;
  name: string;
  createdAt: number;
}

export interface PatternDocument {
  id: string;
  title: string;
  subtitle: string;
  author: string;
  category: string;
  specs: PatternSpecs;
  theme: ThemePalette;
  fontStyle: PatternFontStyle;
  fontSize: PatternTextScale;
  layout: PatternLayoutMode;
  show: PatternVisibility;
  heroImage: string;
  heroCaption: string;
  heroAdjustments: ImageAdjustments;
  diagramImage: string;
  diagramTitle: string;
  diagramCaption: string;
  diagramAdjustments: ImageAdjustments;
  materials: MaterialItem[];
  abbreviations: AbbrevItem[];
  sections: InstructionSection[];
  notes: string;
  footerText: string;
  updatedAt: number;
  isCustom?: boolean;
}

export type EditorTab = 'colors' | 'images' | 'texts' | 'layout';
export type AppView = 'editor' | 'library';
