import React, { useRef } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  FlipHorizontal,
  FlipVertical,
  ImagePlus,
  RotateCcw,
  Upload,
} from 'lucide-react';
import {
  BackgroundRepeatMode,
  CanvasBackground,
  DEFAULT_FILTERS,
  ImageLayer,
  Layer,
  MaskShape,
  PatternProject,
  RightMode,
  ShapeLayer,
  TextLayer,
} from '../types/pattern';
import { COLOR_SWATCHES, FONT_OPTIONS, FORMAT_PRESETS } from '../data/presets';

interface RightInspectorProps {
  mode: RightMode;
  onModeChange: (mode: RightMode) => void;
  project: PatternProject;
  selectedLayer: Layer | null;
  onSelectLayer: (id: string | null) => void;
  onUpdateProject: (patch: Partial<PatternProject>, commit?: boolean) => void;
  onUpdateBackground: (patch: Partial<CanvasBackground>, commit?: boolean) => void;
  onUpdateLayer: (id: string, patch: Partial<Layer>, commit?: boolean) => void;
  onReplaceImageFile: (layerId: string, file: File) => void;
  onUploadBgFile: (file: File) => void;
  onAlignLayer: (id: string, edge: 'left' | 'center-h' | 'right' | 'top' | 'center-v' | 'bottom') => void;
}

const SectionTitle: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <h3 className="text-xs font-semibold text-slate-500 mb-2">{children}</h3>
);

const NumberField: React.FC<{
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  suffix?: string;
  onChange: (v: number) => void;
}> = ({ label, value, min, max, step = 1, suffix, onChange }) => (
  <label className="block">
    <span className="text-[11px] text-slate-500 block mb-1">{label}</span>
    <div className="relative flex items-center">
      <input
        type="number"
        value={Number.isFinite(value) ? Math.round(value * 100) / 100 : 0}
        min={min}
        max={max}
        step={step}
        onChange={(e) => {
          const parsed = parseFloat(e.target.value);
          if (!Number.isNaN(parsed)) onChange(parsed);
        }}
        className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-[#2555E6] focus:bg-white"
      />
      {suffix && (
        <span className="absolute right-2 text-[10px] font-mono text-slate-400 pointer-events-none">
          {suffix}
        </span>
      )}
    </div>
  </label>
);

const SliderRow: React.FC<{
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  displayValue?: string;
  onChange: (v: number, commit: boolean) => void;
}> = ({ label, value, min, max, step = 1, displayValue, onChange }) => (
  <div>
    <div className="flex items-center justify-between text-[11px] mb-1">
      <span className="text-slate-600">{label}</span>
      <span className="font-mono tabular-nums text-slate-400">{displayValue ?? value}</span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value), false)}
      onPointerUp={(e) => onChange(parseFloat((e.target as HTMLInputElement).value), true)}
      className="w-full h-1.5 cursor-pointer"
    />
  </div>
);

const ColorPickerRow: React.FC<{
  label: string;
  value: string;
  onChange: (c: string) => void;
  showSwatches?: boolean;
}> = ({ label, value, onChange, showSwatches = false }) => (
  <div>
    <div className="flex items-center justify-between gap-2 mb-1.5">
      <span className="text-[11px] text-slate-600">{label}</span>
      <div className="flex items-center gap-1.5">
        <input
          type="color"
          value={value && value.startsWith('#') && value.length === 7 ? value : '#111827'}
          onChange={(e) => onChange(e.target.value)}
          className="w-6 h-6 rounded border border-slate-200 cursor-pointer bg-white p-0.5"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-20 px-2 py-1 text-[11px] font-mono bg-slate-50 border border-slate-200 rounded focus:outline-none focus:border-[#2555E6]"
        />
      </div>
    </div>
    {showSwatches && (
      <div className="grid grid-cols-6 gap-1.5">
        {COLOR_SWATCHES.map((swatch) => (
          <button
            key={swatch}
            type="button"
            onClick={() => onChange(swatch)}
            aria-label={`Color ${swatch}`}
            className={`h-6 rounded border transition-transform hover:scale-105 cursor-pointer ${
              value.toLowerCase() === swatch.toLowerCase()
                ? 'ring-2 ring-[#2555E6] border-white'
                : 'border-slate-200'
            }`}
            style={{ backgroundColor: swatch }}
          />
        ))}
      </div>
    )}
  </div>
);

export const RightInspector: React.FC<RightInspectorProps> = ({
  mode,
  onModeChange,
  project,
  selectedLayer,
  onSelectLayer,
  onUpdateProject,
  onUpdateBackground,
  onUpdateLayer,
  onReplaceImageFile,
  onUploadBgFile,
  onAlignLayer,
}) => {
  const replaceInputRef = useRef<HTMLInputElement>(null);
  const bgInputRef = useRef<HTMLInputElement>(null);

  const editableImages = project.layers.filter((l): l is ImageLayer => l.type === 'image' && !l.locked);
  const editableTexts = project.layers.filter((l): l is TextLayer => l.type === 'text' && !l.locked);

  const renderAlignControls = (layerId: string) => (
    <div className="pt-3 border-t border-slate-100">
      <SectionTitle>Alinear en el lienzo</SectionTitle>
      <div className="grid grid-cols-6 gap-1">
        {[
          { id: 'left' as const, label: 'Izq' },
          { id: 'center-h' as const, label: 'Cen H' },
          { id: 'right' as const, label: 'Der' },
          { id: 'top' as const, label: 'Arr' },
          { id: 'center-v' as const, label: 'Cen V' },
          { id: 'bottom' as const, label: 'Aba' },
        ].map((btn) => (
          <button
            key={btn.id}
            type="button"
            onClick={() => onAlignLayer(layerId, btn.id)}
            className="py-1.5 px-1 text-[10px] font-medium text-slate-600 bg-slate-50 border border-slate-200 rounded hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
          >
            {btn.label}
          </button>
        ))}
      </div>
    </div>
  );

  const renderQuickFill = () => (
    <div className="p-4 space-y-5">
      <div>
        <p className="text-sm font-semibold text-slate-900">Personalización rápida</p>
        <p className="text-xs text-slate-500 mt-1 leading-relaxed">
          Cambia aquí las imágenes y textos del patrón sin mover su posición ni formato.
        </p>
      </div>

      {/* Replace pattern background quickly */}
      <div className="pt-3 border-t border-slate-100">
        <SectionTitle>Fondo / Patrón base</SectionTitle>
        <div className="flex items-center gap-3">
          <div
            className={`w-12 h-12 rounded-lg border border-slate-200 overflow-hidden shrink-0 ${
              project.background.type === 'transparent' ? 'transparency-grid' : ''
            }`}
            style={
              project.background.type === 'color' ? { backgroundColor: project.background.color } : undefined
            }
          >
            {project.background.type === 'image' && project.background.imageSrc && (
              <img
                src={project.background.imageSrc}
                alt="Fondo del patrón"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            )}
          </div>
          <button
            type="button"
            onClick={() => bgInputRef.current?.click()}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-800 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            Cambiar patrón base
          </button>
        </div>
      </div>

      {/* Editable images */}
      {editableImages.length > 0 && (
        <div className="pt-3 border-t border-slate-100 space-y-3">
          <SectionTitle>Imágenes del patrón ({editableImages.length})</SectionTitle>
          {editableImages.map((img) => (
            <div key={img.id} className="flex items-center gap-3 p-2.5 rounded-lg border border-slate-200 bg-slate-50/60">
              <div className="w-12 h-12 rounded-md border border-slate-200 overflow-hidden bg-white shrink-0 flex items-center justify-center">
                {img.src ? (
                  <img
                    src={img.src}
                    alt={img.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <ImagePlus className="w-4 h-4 text-slate-400" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-slate-800 truncate">{img.name}</p>
                <div className="flex items-center gap-2 mt-1.5">
                  <label className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-white bg-slate-900 rounded hover:bg-slate-800 cursor-pointer">
                    Reemplazar
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) onReplaceImageFile(img.id, file);
                        e.target.value = '';
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectLayer(img.id);
                      onModeChange('inspector');
                    }}
                    className="text-[11px] font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    Encuadrar
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Editable texts */}
      {editableTexts.length > 0 && (
        <div className="pt-3 border-t border-slate-100 space-y-3">
          <SectionTitle>Textos editables ({editableTexts.length})</SectionTitle>
          {editableTexts.map((txt) => (
            <div key={txt.id}>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor={`quick-${txt.id}`} className="text-[11px] font-medium text-slate-700">
                  {txt.name}
                </label>
                <button
                  type="button"
                  onClick={() => {
                    onSelectLayer(txt.id);
                    onModeChange('inspector');
                  }}
                  className="text-[11px] text-[#2555E6] hover:underline cursor-pointer"
                >
                  Estilo
                </button>
              </div>
              <textarea
                id={`quick-${txt.id}`}
                rows={txt.text.includes('\n') ? 2 : 1}
                value={txt.text}
                onChange={(e) => onUpdateLayer(txt.id, { text: e.target.value }, true)}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-[#2555E6] resize-y"
              />
            </div>
          ))}
        </div>
      )}

      {editableImages.length === 0 && editableTexts.length === 0 && (
        <div className="p-4 rounded-lg border border-dashed border-slate-200 text-center">
          <p className="text-xs text-slate-500">
            Añade textos o imágenes desde la pestaña Capas para personalizarlos aquí fácilmente.
          </p>
        </div>
      )}
    </div>
  );

  const renderCanvasInspector = () => (
    <div className="p-4 space-y-5">
      <div>
        <SectionTitle>Nombre del patrón</SectionTitle>
        <input
          type="text"
          value={project.name}
          onChange={(e) => onUpdateProject({ name: e.target.value }, false)}
          onBlur={() => onUpdateProject({ name: project.name.trim() || 'Patrón sin título' }, true)}
          className="w-full px-3 py-2 text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-[#2555E6]"
        />
      </div>

      <div className="pt-3 border-t border-slate-100">
        <SectionTitle>Formato del lienzo</SectionTitle>
        <select
          value={
            FORMAT_PRESETS.find((p) => p.width === project.width && p.height === project.height)?.id ||
            'custom'
          }
          onChange={(e) => {
            const preset = FORMAT_PRESETS.find((p) => p.id === e.target.value);
            if (preset) {
              onUpdateProject({ width: preset.width, height: preset.height, unitLabel: preset.label }, true);
            }
          }}
          className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-[#2555E6] mb-3"
        >
          <option value="custom">Tamaño personalizado</option>
          {FORMAT_PRESETS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label} ({p.width}×{p.height})
            </option>
          ))}
        </select>

        <div className="grid grid-cols-2 gap-2">
          <NumberField
            label="Ancho"
            value={project.width}
            min={200}
            max={6000}
            suffix="px"
            onChange={(w) => onUpdateProject({ width: Math.max(200, Math.min(6000, w)) }, true)}
          />
          <NumberField
            label="Alto"
            value={project.height}
            min={200}
            max={6000}
            suffix="px"
            onChange={(h) => onUpdateProject({ height: Math.max(200, Math.min(6000, h)) }, true)}
          />
        </div>
      </div>

      <div className="pt-3 border-t border-slate-100 space-y-3">
        <SectionTitle>Fondo / Patrón base</SectionTitle>
        <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
          {[
            { id: 'color' as const, label: 'Color' },
            { id: 'image' as const, label: 'Patrón' },
            { id: 'transparent' as const, label: 'Sin fondo' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onUpdateBackground({ type: opt.id }, true)}
              className={`py-1.5 text-[11px] font-semibold rounded-md transition-colors cursor-pointer ${
                project.background.type === opt.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {project.background.type === 'color' && (
          <ColorPickerRow
            label="Color sólido"
            value={project.background.color}
            onChange={(color) => onUpdateBackground({ color }, true)}
            showSwatches
          />
        )}

        {project.background.type === 'image' && (
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => bgInputRef.current?.click()}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              {project.background.imageSrc ? 'Reemplazar imagen de patrón' : 'Subir imagen de patrón'}
            </button>

            <div>
              <span className="text-[11px] text-slate-600 block mb-1">Modo de ajuste / repetición</span>
              <select
                value={project.background.mode}
                onChange={(e) =>
                  onUpdateBackground({ mode: e.target.value as BackgroundRepeatMode }, true)
                }
                className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-[#2555E6]"
              >
                <option value="cover">Cubrir lienzo</option>
                <option value="contain">Ajustar completo</option>
                <option value="stretch">Estirar al tamaño</option>
              </select>
            </div>

            <SliderRow
              label="Escala"
              min={0.15}
              max={2.5}
              step={0.05}
              value={project.background.scale}
              displayValue={`${Math.round(project.background.scale * 100)}%`}
              onChange={(scale, commit) => onUpdateBackground({ scale }, commit)}
            />
            <SliderRow
              label="Rotación"
              min={-180}
              max={180}
              value={project.background.rotation}
              displayValue={`${project.background.rotation}°`}
              onChange={(rotation, commit) => onUpdateBackground({ rotation }, commit)}
            />
            <SliderRow
              label="Opacidad"
              min={0.1}
              max={1}
              step={0.05}
              value={project.background.opacity}
              displayValue={`${Math.round(project.background.opacity * 100)}%`}
              onChange={(opacity, commit) => onUpdateBackground({ opacity }, commit)}
            />

            <div className="pt-2 border-t border-slate-100 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">Ajustes de color</span>
                <button
                  type="button"
                  onClick={() => onUpdateBackground({ filters: { ...DEFAULT_FILTERS } }, true)}
                  className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-slate-900 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Restablecer
                </button>
              </div>
              <SliderRow
                label="Brillo"
                min={30}
                max={180}
                value={project.background.filters.brightness}
                displayValue={`${project.background.filters.brightness}%`}
                onChange={(brightness, commit) =>
                  onUpdateBackground({ filters: { ...project.background.filters, brightness } }, commit)
                }
              />
              <SliderRow
                label="Contraste"
                min={30}
                max={180}
                value={project.background.filters.contrast}
                displayValue={`${project.background.filters.contrast}%`}
                onChange={(contrast, commit) =>
                  onUpdateBackground({ filters: { ...project.background.filters, contrast } }, commit)
                }
              />
              <SliderRow
                label="Saturación"
                min={0}
                max={200}
                value={project.background.filters.saturation}
                displayValue={`${project.background.filters.saturation}%`}
                onChange={(saturation, commit) =>
                  onUpdateBackground({ filters: { ...project.background.filters, saturation } }, commit)
                }
              />
              <SliderRow
                label="Desenfoque"
                min={0}
                max={16}
                step={0.5}
                value={project.background.filters.blur}
                displayValue={`${project.background.filters.blur}px`}
                onChange={(blur, commit) =>
                  onUpdateBackground({ filters: { ...project.background.filters, blur } }, commit)
                }
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const renderTextInspector = (layer: TextLayer) => (
    <div className="p-4 space-y-4">
      <div>
        <SectionTitle>Contenido de texto</SectionTitle>
        <textarea
          rows={3}
          value={layer.text}
          onChange={(e) => onUpdateLayer(layer.id, { text: e.target.value }, false)}
          onBlur={() => onUpdateLayer(layer.id, { text: layer.text }, true)}
          className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-[#2555E6] resize-y"
        />
      </div>

      <div className="pt-3 border-t border-slate-100 space-y-3">
        <SectionTitle>Tipografía</SectionTitle>
        <select
          value={layer.fontFamily}
          onChange={(e) => onUpdateLayer(layer.id, { fontFamily: e.target.value }, true)}
          className="w-full px-2.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-[#2555E6]"
        >
          {FONT_OPTIONS.map((f) => (
            <option key={f.label} value={f.value}>
              {f.label} · {f.category}
            </option>
          ))}
        </select>

        <div className="grid grid-cols-2 gap-2">
          <NumberField
            label="Tamaño"
            value={layer.fontSize}
            min={8}
            max={360}
            suffix="px"
            onChange={(fontSize) => onUpdateLayer(layer.id, { fontSize }, true)}
          />
          <label className="block">
            <span className="text-[11px] text-slate-500 block mb-1">Peso</span>
            <select
              value={layer.fontWeight}
              onChange={(e) =>
                onUpdateLayer(layer.id, { fontWeight: parseInt(e.target.value, 10) }, true)
              }
              className="w-full px-2 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-[#2555E6]"
            >
              <option value={300}>Fina</option>
              <option value={400}>Regular</option>
              <option value={500}>Media</option>
              <option value={600}>SemiBold</option>
              <option value={700}>Negrita</option>
            </select>
          </label>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="flex-1 grid grid-cols-3 gap-0.5 p-0.5 bg-slate-100 rounded-lg">
            {[
              { id: 'left' as const, icon: AlignLeft },
              { id: 'center' as const, icon: AlignCenter },
              { id: 'right' as const, icon: AlignRight },
            ].map(({ id, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => onUpdateLayer(layer.id, { align: id }, true)}
                className={`py-1.5 flex items-center justify-center rounded-md cursor-pointer ${
                  layer.align === id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() =>
              onUpdateLayer(
                layer.id,
                { fontStyle: layer.fontStyle === 'italic' ? 'normal' : 'italic' },
                true
              )
            }
            className={`px-3 py-1.5 text-xs italic font-serif rounded-lg border cursor-pointer ${
              layer.fontStyle === 'italic'
                ? 'bg-slate-900 border-slate-900 text-white'
                : 'bg-white border-slate-200 text-slate-700'
            }`}
          >
            K
          </button>
          <select
            value={layer.textTransform}
            onChange={(e) =>
              onUpdateLayer(
                layer.id,
                { textTransform: e.target.value as TextLayer['textTransform'] },
                true
              )
            }
            className="px-2 py-1.5 text-[11px] bg-slate-50 border border-slate-200 rounded-lg cursor-pointer"
          >
            <option value="none">Aa</option>
            <option value="uppercase">AA</option>
            <option value="lowercase">aa</option>
            <option value="capitalize">Ab</option>
          </select>
        </div>

        <SliderRow
          label="Interlineado"
          min={0.8}
          max={2.4}
          step={0.05}
          value={layer.lineHeight}
          displayValue={layer.lineHeight.toFixed(2)}
          onChange={(lineHeight, commit) => onUpdateLayer(layer.id, { lineHeight }, commit)}
        />
        <SliderRow
          label="Espaciado entre letras"
          min={-4}
          max={20}
          step={0.5}
          value={layer.letterSpacing}
          displayValue={`${layer.letterSpacing}px`}
          onChange={(letterSpacing, commit) => onUpdateLayer(layer.id, { letterSpacing }, commit)}
        />
      </div>

      <div className="pt-3 border-t border-slate-100 space-y-3">
        <ColorPickerRow
          label="Color del texto"
          value={layer.color}
          onChange={(color) => onUpdateLayer(layer.id, { color }, true)}
          showSwatches
        />
        <SliderRow
          label="Opacidad"
          min={0.05}
          max={1}
          step={0.05}
          value={layer.opacity}
          displayValue={`${Math.round(layer.opacity * 100)}%`}
          onChange={(opacity, commit) => onUpdateLayer(layer.id, { opacity }, commit)}
        />
      </div>

      <div className="pt-3 border-t border-slate-100 space-y-2.5">
        <SectionTitle>Efectos</SectionTitle>
        <SliderRow
          label="Contorno"
          min={0}
          max={8}
          step={0.5}
          value={layer.strokeWidth}
          displayValue={`${layer.strokeWidth}px`}
          onChange={(strokeWidth, commit) => onUpdateLayer(layer.id, { strokeWidth }, commit)}
        />
        {layer.strokeWidth > 0 && (
          <ColorPickerRow
            label="Color de contorno"
            value={layer.strokeColor}
            onChange={(strokeColor) => onUpdateLayer(layer.id, { strokeColor }, true)}
          />
        )}

        <label className="flex items-center justify-between text-xs text-slate-700 cursor-pointer pt-1">
          <span>Sombra suave</span>
          <input
            type="checkbox"
            checked={layer.shadowEnabled}
            onChange={(e) => onUpdateLayer(layer.id, { shadowEnabled: e.target.checked }, true)}
            className="w-4 h-4 accent-[#2555E6] rounded"
          />
        </label>

        <label className="flex items-center justify-between text-xs text-slate-700 cursor-pointer">
          <span>Fondo de caja</span>
          <input
            type="checkbox"
            checked={layer.backgroundEnabled}
            onChange={(e) => onUpdateLayer(layer.id, { backgroundEnabled: e.target.checked }, true)}
            className="w-4 h-4 accent-[#2555E6] rounded"
          />
        </label>
        {layer.backgroundEnabled && (
          <div className="space-y-2 pt-1">
            <ColorPickerRow
              label="Color de caja"
              value={layer.backgroundColor}
              onChange={(backgroundColor) => onUpdateLayer(layer.id, { backgroundColor }, true)}
            />
            <SliderRow
              label="Relleno"
              min={0}
              max={48}
              value={layer.backgroundPadding}
              displayValue={`${layer.backgroundPadding}px`}
              onChange={(backgroundPadding, commit) =>
                onUpdateLayer(layer.id, { backgroundPadding }, commit)
              }
            />
          </div>
        )}
      </div>

      {renderTransformControls(layer)}
      {renderAlignControls(layer.id)}
    </div>
  );

  const renderImageInspector = (layer: ImageLayer) => {
    const masks: { id: MaskShape; label: string }[] = [
      { id: 'rect', label: 'Rect' },
      { id: 'rounded', label: 'Redon' },
      { id: 'circle', label: 'Óvalo' },
      { id: 'arch', label: 'Arco' },
      { id: 'diamond', label: 'Rombo' },
    ];

    return (
      <div className="p-4 space-y-4">
        <div>
          <SectionTitle>Imagen</SectionTitle>
          <button
            type="button"
            onClick={() => replaceInputRef.current?.click()}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-semibold text-white bg-[#2555E6] hover:bg-[#1E46C2] rounded-lg transition-colors cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            {layer.src ? 'Reemplazar imagen' : 'Subir imagen al marco'}
          </button>
          <input
            ref={replaceInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onReplaceImageFile(layer.id, file);
              e.target.value = '';
            }}
          />
        </div>

        <div className="pt-3 border-t border-slate-100 space-y-3">
          <SectionTitle>Forma del marco</SectionTitle>
          <div className="grid grid-cols-5 gap-1">
            {masks.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onUpdateLayer(layer.id, { maskShape: m.id }, true)}
                className={`py-1.5 text-[10px] font-semibold rounded border transition-colors cursor-pointer ${
                  layer.maskShape === m.id
                    ? 'bg-slate-900 border-slate-900 text-white'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {layer.maskShape === 'rounded' && (
            <SliderRow
              label="Radio de esquina"
              min={0}
              max={160}
              value={layer.borderRadius}
              displayValue={`${layer.borderRadius}px`}
              onChange={(borderRadius, commit) => onUpdateLayer(layer.id, { borderRadius }, commit)}
            />
          )}

          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => onUpdateLayer(layer.id, { fit: 'cover' }, true)}
              className={`py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                layer.fit === 'cover'
                  ? 'bg-slate-900 border-slate-900 text-white'
                  : 'bg-white border-slate-200 text-slate-600'
              }`}
            >
              Cubrir marco
            </button>
            <button
              type="button"
              onClick={() => onUpdateLayer(layer.id, { fit: 'contain' }, true)}
              className={`py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                layer.fit === 'contain'
                  ? 'bg-slate-900 border-slate-900 text-white'
                  : 'bg-white border-slate-200 text-slate-600'
              }`}
            >
              Ver completa
            </button>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 space-y-2.5">
          <div className="flex items-center justify-between">
            <SectionTitle>Encuadre y recorte</SectionTitle>
            <button
              type="button"
              onClick={() =>
                onUpdateLayer(layer.id, { cropZoom: 1, cropOffsetX: 0, cropOffsetY: 0 }, true)
              }
              className="text-[11px] text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              Centrar
            </button>
          </div>
          <SliderRow
            label="Zoom interno"
            min={1}
            max={3}
            step={0.05}
            value={layer.cropZoom}
            displayValue={`${Math.round(layer.cropZoom * 100)}%`}
            onChange={(cropZoom, commit) => onUpdateLayer(layer.id, { cropZoom }, commit)}
          />
          <SliderRow
            label="Desplazar X"
            min={-100}
            max={100}
            value={layer.cropOffsetX}
            displayValue={`${layer.cropOffsetX}%`}
            onChange={(cropOffsetX, commit) => onUpdateLayer(layer.id, { cropOffsetX }, commit)}
          />
          <SliderRow
            label="Desplazar Y"
            min={-100}
            max={100}
            value={layer.cropOffsetY}
            displayValue={`${layer.cropOffsetY}%`}
            onChange={(cropOffsetY, commit) => onUpdateLayer(layer.id, { cropOffsetY }, commit)}
          />
          <div className="grid grid-cols-2 gap-1.5 pt-1">
            <button
              type="button"
              onClick={() => onUpdateLayer(layer.id, { flipX: !layer.flipX }, true)}
              className={`inline-flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                layer.flipX
                  ? 'bg-slate-900 border-slate-900 text-white'
                  : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              <FlipHorizontal className="w-3.5 h-3.5" />
              Voltear H
            </button>
            <button
              type="button"
              onClick={() => onUpdateLayer(layer.id, { flipY: !layer.flipY }, true)}
              className={`inline-flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                layer.flipY
                  ? 'bg-slate-900 border-slate-900 text-white'
                  : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              <FlipVertical className="w-3.5 h-3.5" />
              Voltear V
            </button>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 space-y-2.5">
          <div className="flex items-center justify-between">
            <SectionTitle>Color y filtros</SectionTitle>
            <button
              type="button"
              onClick={() => onUpdateLayer(layer.id, { filters: { ...DEFAULT_FILTERS } }, true)}
              className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
          </div>
          <SliderRow
            label="Opacidad"
            min={0.05}
            max={1}
            step={0.05}
            value={layer.opacity}
            displayValue={`${Math.round(layer.opacity * 100)}%`}
            onChange={(opacity, commit) => onUpdateLayer(layer.id, { opacity }, commit)}
          />
          <SliderRow
            label="Brillo"
            min={30}
            max={180}
            value={layer.filters.brightness}
            displayValue={`${layer.filters.brightness}%`}
            onChange={(brightness, commit) =>
              onUpdateLayer(layer.id, { filters: { ...layer.filters, brightness } }, commit)
            }
          />
          <SliderRow
            label="Contraste"
            min={30}
            max={180}
            value={layer.filters.contrast}
            displayValue={`${layer.filters.contrast}%`}
            onChange={(contrast, commit) =>
              onUpdateLayer(layer.id, { filters: { ...layer.filters, contrast } }, commit)
            }
          />
          <SliderRow
            label="Saturación"
            min={0}
            max={200}
            value={layer.filters.saturation}
            displayValue={`${layer.filters.saturation}%`}
            onChange={(saturation, commit) =>
              onUpdateLayer(layer.id, { filters: { ...layer.filters, saturation } }, commit)
            }
          />
          <SliderRow
            label="Blanco y negro"
            min={0}
            max={100}
            value={layer.filters.grayscale}
            displayValue={`${layer.filters.grayscale}%`}
            onChange={(grayscale, commit) =>
              onUpdateLayer(layer.id, { filters: { ...layer.filters, grayscale } }, commit)
            }
          />
          <SliderRow
            label="Sepia"
            min={0}
            max={100}
            value={layer.filters.sepia}
            displayValue={`${layer.filters.sepia}%`}
            onChange={(sepia, commit) =>
              onUpdateLayer(layer.id, { filters: { ...layer.filters, sepia } }, commit)
            }
          />
        </div>

        <div className="pt-3 border-t border-slate-100 space-y-2.5">
          <SectionTitle>Borde y sombra</SectionTitle>
          <SliderRow
            label="Grosor del borde"
            min={0}
            max={24}
            value={layer.borderWidth}
            displayValue={`${layer.borderWidth}px`}
            onChange={(borderWidth, commit) => onUpdateLayer(layer.id, { borderWidth }, commit)}
          />
          {layer.borderWidth > 0 && (
            <ColorPickerRow
              label="Color del borde"
              value={layer.borderColor}
              onChange={(borderColor) => onUpdateLayer(layer.id, { borderColor }, true)}
            />
          )}
          <label className="flex items-center justify-between text-xs text-slate-700 cursor-pointer pt-1">
            <span>Sombra proyectada</span>
            <input
              type="checkbox"
              checked={layer.shadowEnabled}
              onChange={(e) => onUpdateLayer(layer.id, { shadowEnabled: e.target.checked }, true)}
              className="w-4 h-4 accent-[#2555E6] rounded"
            />
          </label>
        </div>

        {renderTransformControls(layer)}
        {renderAlignControls(layer.id)}
      </div>
    );
  };

  const renderShapeInspector = (layer: ShapeLayer) => (
    <div className="p-4 space-y-4">
      <div>
        <SectionTitle>Tipo de forma</SectionTitle>
        <div className="grid grid-cols-4 gap-1">
          {[
            { id: 'rect' as const, label: 'Rect' },
            { id: 'circle' as const, label: 'Óvalo' },
            { id: 'arch' as const, label: 'Arco' },
            { id: 'line' as const, label: 'Línea' },
          ].map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onUpdateLayer(layer.id, { shape: s.id }, true)}
              className={`py-1.5 text-[11px] font-semibold rounded border cursor-pointer ${
                layer.shape === s.id
                  ? 'bg-slate-900 border-slate-900 text-white'
                  : 'bg-white border-slate-200 text-slate-600'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {layer.shape !== 'line' && (
        <div className="pt-3 border-t border-slate-100 space-y-3">
          <ColorPickerRow
            label="Relleno"
            value={layer.fill === 'transparent' ? '#FFFFFF' : layer.fill}
            onChange={(fill) => onUpdateLayer(layer.id, { fill, fillOpacity: 1 }, true)}
            showSwatches
          />
          <SliderRow
            label="Opacidad de relleno"
            min={0}
            max={1}
            step={0.05}
            value={layer.fillOpacity}
            displayValue={`${Math.round(layer.fillOpacity * 100)}%`}
            onChange={(fillOpacity, commit) => onUpdateLayer(layer.id, { fillOpacity }, commit)}
          />
          {layer.shape === 'rect' && (
            <SliderRow
              label="Radio de esquina"
              min={0}
              max={200}
              value={layer.borderRadius}
              displayValue={`${layer.borderRadius}px`}
              onChange={(borderRadius, commit) => onUpdateLayer(layer.id, { borderRadius }, commit)}
            />
          )}
        </div>
      )}

      <div className="pt-3 border-t border-slate-100 space-y-2.5">
        <SectionTitle>Trazo / Borde</SectionTitle>
        <SliderRow
          label="Grosor"
          min={0}
          max={24}
          value={layer.strokeWidth}
          displayValue={`${layer.strokeWidth}px`}
          onChange={(strokeWidth, commit) => onUpdateLayer(layer.id, { strokeWidth }, commit)}
        />
        <ColorPickerRow
          label="Color de trazo"
          value={layer.stroke}
          onChange={(stroke) => onUpdateLayer(layer.id, { stroke }, true)}
        />
        <select
          value={layer.strokeStyle}
          onChange={(e) =>
            onUpdateLayer(layer.id, { strokeStyle: e.target.value as ShapeLayer['strokeStyle'] }, true)
          }
          className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg"
        >
          <option value="solid">Sólido</option>
          <option value="dashed">Discontinuo</option>
          <option value="dotted">Punteado</option>
        </select>
      </div>

      {renderTransformControls(layer)}
      {renderAlignControls(layer.id)}
    </div>
  );

  const renderTransformControls = (layer: Layer) => (
    <div className="pt-3 border-t border-slate-100 space-y-2.5">
      <SectionTitle>Posición y tamaño</SectionTitle>
      <div className="grid grid-cols-2 gap-2">
        <NumberField label="X" value={layer.x} suffix="px" onChange={(x) => onUpdateLayer(layer.id, { x }, true)} />
        <NumberField label="Y" value={layer.y} suffix="px" onChange={(y) => onUpdateLayer(layer.id, { y }, true)} />
        <NumberField
          label="Ancho"
          value={layer.width}
          min={20}
          suffix="px"
          onChange={(width) => onUpdateLayer(layer.id, { width: Math.max(20, width) }, true)}
        />
        <NumberField
          label="Alto"
          value={layer.height}
          min={4}
          suffix="px"
          onChange={(height) => onUpdateLayer(layer.id, { height: Math.max(4, height) }, true)}
        />
      </div>
      <SliderRow
        label="Rotación"
        min={-180}
        max={180}
        value={layer.rotation}
        displayValue={`${layer.rotation}°`}
        onChange={(rotation, commit) => onUpdateLayer(layer.id, { rotation }, commit)}
      />
    </div>
  );

  return (
    <aside className="w-80 shrink-0 bg-white border-l border-slate-200 flex flex-col min-h-0">
      <div className="p-3 border-b border-slate-200">
        <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
          <button
            type="button"
            onClick={() => onModeChange('inspector')}
            className={`px-2 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              mode === 'inspector' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {selectedLayer
              ? selectedLayer.type === 'text'
                ? 'Texto'
                : selectedLayer.type === 'image'
                  ? 'Imagen'
                  : 'Forma'
              : 'Lienzo'}
          </button>
          <button
            type="button"
            onClick={() => onModeChange('quick')}
            className={`px-2 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              mode === 'quick' ? 'bg-white text-[#2555E6] shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Relleno rápido
          </button>
        </div>
      </div>

      <input
        ref={bgInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onUploadBgFile(file);
          e.target.value = '';
        }}
      />

      <div className="flex-1 overflow-y-auto studio-scroll min-h-0">
        {mode === 'quick'
          ? renderQuickFill()
          : !selectedLayer
            ? renderCanvasInspector()
            : selectedLayer.type === 'text'
              ? renderTextInspector(selectedLayer)
              : selectedLayer.type === 'image'
                ? renderImageInspector(selectedLayer)
                : renderShapeInspector(selectedLayer)}
      </div>
    </aside>
  );
};
