export type LayerType = 'text' | 'image' | 'shape';

export type MaskShape = 'rect' | 'rounded' | 'circle' | 'arch' | 'diamond';

export type BackgroundRepeatMode = 'cover' | 'contain' | 'stretch';

export type ShapeKind = 'rect' | 'circle' | 'line' | 'arch' | 'frame';

export type TextTransformMode = 'none' | 'uppercase' | 'lowercase' | 'capitalize';

export type TextAlignMode = 'left' | 'center' | 'right';

export interface ImageFilters {
  brightness: number; // 0 to 200 (default 100)
  contrast: number; // 0 to 200 (default 100)
  saturation: number; // 0 to 200 (default 100)
  blur: number; // 0 to 20 (default 0)
  grayscale: number; // 0 to 100 (default 0)
  sepia: number; // 0 to 100 (default 0)
}

export const DEFAULT_FILTERS: ImageFilters = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
  blur: 0,
  grayscale: 0,
  sepia: 0,
};

export interface BaseLayer {
  id: string;
  name: string;
  type: LayerType;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number; // degrees
  opacity: number; // 0 to 1
  visible: boolean;
  locked: boolean;
  quickEditable?: boolean;
}

export interface TextLayer extends BaseLayer {
  type: 'text';
  text: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: number;
  fontStyle: 'normal' | 'italic';
  color: string;
  align: TextAlignMode;
  lineHeight: number;
  letterSpacing: number;
  textTransform: TextTransformMode;
  strokeColor: string;
  strokeWidth: number;
  shadowEnabled: boolean;
  shadowColor: string;
  shadowBlur: number;
  shadowOffsetX: number;
  shadowOffsetY: number;
  backgroundEnabled: boolean;
  backgroundColor: string;
  backgroundPadding: number;
  backgroundRadius: number;
}

export interface ImageLayer extends BaseLayer {
  type: 'image';
  src: string; // URL or dataURL; empty string represents an empty photo slot
  fit: 'cover' | 'contain';
  maskShape: MaskShape;
  borderRadius: number;
  borderWidth: number;
  borderColor: string;
  shadowEnabled: boolean;
  shadowColor: string;
  shadowBlur: number;
  shadowOffsetY: number;
  cropZoom: number; // 1 to 3
  cropOffsetX: number; // -100 to 100 (%)
  cropOffsetY: number; // -100 to 100 (%)
  flipX: boolean;
  flipY: boolean;
  filters: ImageFilters;
  placeholderLabel?: string;
}

export interface ShapeLayer extends BaseLayer {
  type: 'shape';
  shape: ShapeKind;
  fill: string;
  fillOpacity: number; // 0 to 1
  stroke: string;
  strokeWidth: number;
  strokeStyle: 'solid' | 'dashed' | 'dotted';
  borderRadius: number;
}

export type Layer = TextLayer | ImageLayer | ShapeLayer;

export interface CanvasBackground {
  type: 'color' | 'transparent' | 'image';
  color: string;
  imageSrc: string;
  mode: BackgroundRepeatMode;
  scale: number; // 0.1 to 3 (for tile/repeat modes)
  offsetX: number; // % or px offset
  offsetY: number;
  rotation: number; // degrees for tiled background
  opacity: number; // 0 to 1
  filters: ImageFilters;
}

export interface PatternProject {
  id: string;
  name: string;
  category: string;
  width: number;
  height: number;
  unitLabel?: string;
  background: CanvasBackground;
  layers: Layer[];
  updatedAt: number;
  thumbnail?: string;
  isCustom?: boolean;
}

export interface UploadedAsset {
  id: string;
  name: string;
  src: string;
  width: number;
  height: number;
  createdAt: number;
  kind: 'pattern' | 'image';
}

export interface FormatPreset {
  id: string;
  label: string;
  subtitle: string;
  width: number;
  height: number;
  dpiHint: number;
}

export type ExportFormat = 'png' | 'jpg' | 'webp' | 'pdf';

export interface ExportOptions {
  format: ExportFormat;
  scale: number; // 1, 2, 3, 4
  quality: number; // 0.6 to 1
  transparentBg: boolean;
  fileName: string;
}

export type ActiveView = 'editor' | 'library';
export type LeftTab = 'layers' | 'upload' | 'templates';
export type RightMode = 'inspector' | 'quick';
