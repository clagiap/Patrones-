import React, { useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Image as ImageIcon,
  Layout,
  Palette,
  Pipette,
  Plus,
  RotateCcw,
  Trash2,
  Type,
  Upload,
} from 'lucide-react';
import {
  DEFAULT_IMAGE_ADJUSTMENTS,
  EditorTab,
  ImageAdjustments,
  InstructionSection,
  PatternDocument,
  PatternFontStyle,
  PatternTextScale,
} from '../types/magico';
import { THEME_PALETTES, uid } from '../data/magicoTemplates';

interface MagicoSidebarProps {
  activeTab: EditorTab;
  onTabChange: (tab: EditorTab) => void;
  doc: PatternDocument;
  folders: string[];
  onPatchDoc: (patch: Partial<PatternDocument>) => void;
  onUploadHero: (file: File) => void;
  onUploadDiagram: (file: File) => void;
  onOpenImport: () => void;
}

const ColorRow: React.FC<{
  label: string;
  value: string;
  onChange: (hex: string) => void;
}> = ({ label, value, onChange }) => (
  <label className="flex items-center justify-between gap-2 py-1">
    <span className="text-xs text-[#4A3F38]">{label}</span>
    <div className="flex items-center gap-2">
      <input
        type="color"
        value={value.startsWith('#') && value.length === 7 ? value : '#527360'}
        onChange={(e) => onChange(e.target.value)}
        className="w-7 h-7 rounded-md border border-[#DDD4C8] cursor-pointer bg-white p-0.5"
      />
      <span className="font-mono text-[11px] text-[#7D6E63] w-16">{value.toUpperCase()}</span>
    </div>
  </label>
);

const SliderControl: React.FC<{
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (v: number) => void;
}> = ({ label, value, min, max, step = 1, unit = '', onChange }) => (
  <div className="space-y-1">
    <div className="flex items-center justify-between text-[11px]">
      <span className="text-[#5C4F46]">{label}</span>
      <span className="font-mono tabular-nums text-[#8A7B70]">
        {value}
        {unit}
      </span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value))}
      className="w-full h-1.5 cursor-pointer accent-[#527360]"
    />
  </div>
);

const ImageColorEditor: React.FC<{
  title: string;
  src: string;
  adjustments: ImageAdjustments;
  onChange: (adj: ImageAdjustments) => void;
  onUpload: (file: File) => void;
  onClear: () => void;
}> = ({ title, src, adjustments, onChange, onUpload, onClear }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [picking, setPicking] = useState(false);

  const patch = (p: Partial<ImageAdjustments>) => onChange({ ...adjustments, ...p });

  const handlePickPixel = (e: React.MouseEvent<HTMLImageElement>) => {
    if (!picking || !src) return;
    const imgEl = e.currentTarget;
    const rect = imgEl.getBoundingClientRect();
    const xRatio = (e.clientX - rect.left) / rect.width;
    const yRatio = (e.clientY - rect.top) / rect.height;

    const temp = new Image();
    temp.crossOrigin = 'anonymous';
    temp.onload = () => {
      const c = document.createElement('canvas');
      c.width = temp.naturalWidth || 100;
      c.height = temp.naturalHeight || 100;
      const ctx = c.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(temp, 0, 0, c.width, c.height);
      const px = Math.min(c.width - 1, Math.max(0, Math.round(xRatio * c.width)));
      const py = Math.min(c.height - 1, Math.max(0, Math.round(yRatio * c.height)));
      const [r, g, b] = ctx.getImageData(px, py, 1, 1).data;
      const hex = `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
      patch({ recolorEnabled: true, recolorFrom: hex });
      setPicking(false);
    };
    temp.src = src;
  };

  return (
    <div className="space-y-3 p-3.5 rounded-xl bg-[#FAF7F2] border border-[#E8E1D7]">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold text-[#2C2420]">{title}</p>
        <div className="flex items-center gap-1.5">
          {src && (
            <button
              type="button"
              onClick={() => onChange({ ...DEFAULT_IMAGE_ADJUSTMENTS })}
              title="Restablecer colores"
              className="p-1 text-[#7D6E63] hover:text-[#2C2420] rounded cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
          {src && (
            <button
              type="button"
              onClick={onClear}
              title="Quitar imagen"
              className="p-1 text-[#A45050] hover:bg-rose-50 rounded cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-white bg-[#2C2420] hover:bg-[#3D322D] rounded-lg cursor-pointer"
      >
        <Upload className="w-3.5 h-3.5" />
        {src ? 'Cambiar imagen' : 'Subir imagen'}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onUpload(f);
          e.target.value = '';
        }}
      />

      {src && (
        <div className="space-y-3 pt-1">
          {/* Interactive pixel color picker preview */}
          <div className="relative rounded-lg overflow-hidden border border-[#DDD4C8] bg-white">
            <img
              src={src}
              alt={title}
              referrerPolicy="no-referrer"
              onClick={handlePickPixel}
              className={`w-full max-h-36 object-contain bg-white ${
                picking ? 'cursor-crosshair ring-2 ring-[#527360]' : ''
              }`}
            />
            {picking && (
              <div className="bg-[#2C2420]/90 text-white text-[11px] text-center py-1 px-2">
                Toca el color en la imagen que quieres cambiar
              </div>
            )}
          </div>

          {/* Targeted color replacement */}
          <div className="space-y-2 p-2.5 rounded-lg bg-white border border-[#E8E1D7]">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-xs font-semibold text-[#2C2420] cursor-pointer">
                <input
                  type="checkbox"
                  checked={adjustments.recolorEnabled}
                  onChange={(e) => patch({ recolorEnabled: e.target.checked })}
                  className="w-3.5 h-3.5 accent-[#527360]"
                />
                Cambiar un color
              </label>
              <button
                type="button"
                onClick={() => setPicking((p) => !p)}
                className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded border cursor-pointer ${
                  picking
                    ? 'bg-[#527360] border-[#527360] text-white'
                    : 'bg-[#FAF7F2] border-[#DDD4C8] text-[#4A3F38]'
                }`}
              >
                <Pipette className="w-3 h-3" />
                Elegir en foto
              </button>
            </div>

            {adjustments.recolorEnabled && (
              <div className="space-y-2 pt-1">
                <div className="grid grid-cols-2 gap-2">
                  <label className="block">
                    <span className="text-[10px] text-[#7D6E63] block mb-1">Color actual</span>
                    <input
                      type="color"
                      value={adjustments.recolorFrom}
                      onChange={(e) => patch({ recolorFrom: e.target.value })}
                      className="w-full h-7 rounded border border-[#DDD4C8] cursor-pointer"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[10px] text-[#7D6E63] block mb-1">Nuevo color</span>
                    <input
                      type="color"
                      value={adjustments.recolorTo}
                      onChange={(e) => patch({ recolorTo: e.target.value })}
                      className="w-full h-7 rounded border border-[#DDD4C8] cursor-pointer"
                    />
                  </label>
                </div>
                <SliderControl
                  label="Alcance / Tolerancia"
                  value={adjustments.recolorTolerance}
                  min={12}
                  max={90}
                  onChange={(recolorTolerance) => patch({ recolorTolerance })}
                />
              </div>
            )}
          </div>

          {/* General color sliders */}
          <div className="space-y-2">
            <SliderControl
              label="Cambiar tono (hue)"
              value={adjustments.hue}
              min={-180}
              max={180}
              unit="°"
              onChange={(hue) => patch({ hue })}
            />
            <SliderControl
              label="Intensidad de color"
              value={adjustments.saturation}
              min={0}
              max={200}
              unit="%"
              onChange={(saturation) => patch({ saturation })}
            />
            <SliderControl
              label="Brillo"
              value={adjustments.brightness}
              min={50}
              max={160}
              unit="%"
              onChange={(brightness) => patch({ brightness })}
            />
            <SliderControl
              label="Contraste"
              value={adjustments.contrast}
              min={50}
              max={180}
              unit="%"
              onChange={(contrast) => patch({ contrast })}
            />
            <SliderControl
              label="Blanco y negro (imprimir)"
              value={adjustments.grayscale}
              min={0}
              max={100}
              unit="%"
              onChange={(grayscale) => patch({ grayscale })}
            />
          </div>

          {/* Soft overall tint */}
          <div className="space-y-1.5 pt-2 border-t border-[#E8E1D7]">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-[#5C4F46]">Baño de color suave</span>
              <input
                type="color"
                value={adjustments.tintColor}
                onChange={(e) => patch({ tintColor: e.target.value })}
                className="w-6 h-6 rounded border border-[#DDD4C8] cursor-pointer"
              />
            </div>
            <SliderControl
              label="Fuerza del tinte"
              value={adjustments.tintStrength}
              min={0}
              max={60}
              unit="%"
              onChange={(tintStrength) => patch({ tintStrength })}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export const MagicoSidebar: React.FC<MagicoSidebarProps> = ({
  activeTab,
  onTabChange,
  doc,
  folders,
  onPatchDoc,
  onUploadHero,
  onUploadDiagram,
  onOpenImport,
}) => {
  const [openSectionId, setOpenSectionId] = useState<string | null>(doc.sections[0]?.id ?? null);

  const patchTheme = (p: Partial<PatternDocument['theme']>) =>
    onPatchDoc({ theme: { ...doc.theme, ...p } });

  const patchSpecs = (p: Partial<PatternDocument['specs']>) =>
    onPatchDoc({ specs: { ...doc.specs, ...p } });

  const updateSection = (sectionId: string, updater: (s: InstructionSection) => InstructionSection) =>
    onPatchDoc({
      sections: doc.sections.map((s) => (s.id === sectionId ? updater(s) : s)),
    });

  const tabs: { id: EditorTab; label: string; icon: React.ElementType }[] = [
    { id: 'colors', label: 'Colores', icon: Palette },
    { id: 'images', label: 'Imágenes', icon: ImageIcon },
    { id: 'texts', label: 'Textos', icon: Type },
    { id: 'layout', label: 'Diseño', icon: Layout },
  ];

  return (
    <aside className="w-full lg:w-[370px] shrink-0 bg-white border-r border-[#E8E1D7] flex flex-col min-h-0">
      {/* Clean 4-tab bar */}
      <div className="p-3 border-b border-[#E8E1D7]">
        <div className="grid grid-cols-4 gap-1 p-1 bg-[#F5F0E8] rounded-xl">
          {tabs.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onTabChange(id)}
                className={`flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                  active ? 'bg-white text-[#2C2420] shadow-xs' : 'text-[#7D6E63] hover:text-[#2C2420]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto studio-scroll p-4 space-y-5 min-h-0">
        {activeTab === 'colors' && (
          <>
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-[#5C4F46]">Paletas listas de un clic</p>
              <div className="grid grid-cols-2 gap-2">
                {THEME_PALETTES.map((pal) => {
                  const active = doc.theme.id === pal.id && doc.theme.primary === pal.primary;
                  return (
                    <button
                      key={pal.id}
                      type="button"
                      onClick={() => onPatchDoc({ theme: { ...pal } })}
                      className={`p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-[#2C2420] bg-[#FAF7F2]'
                          : 'border-[#E8E1D7] hover:border-[#C8BDB0] bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <span
                          className="w-5 h-5 rounded-full border border-black/10"
                          style={{ backgroundColor: pal.primary }}
                        />
                        <span
                          className="w-5 h-5 rounded-full border border-black/10"
                          style={{ backgroundColor: pal.secondary }}
                        />
                        <span
                          className="w-5 h-5 rounded-full border border-black/10"
                          style={{ backgroundColor: pal.surfaceBg }}
                        />
                      </div>
                      <span className="text-xs font-medium text-[#2C2420] block truncate">
                        {pal.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-[#EEE8DF] space-y-1.5">
              <p className="text-xs font-semibold text-[#5C4F46] mb-2">Colores de la ficha</p>
              <ColorRow
                label="Color principal (títulos y líneas)"
                value={doc.theme.primary}
                onChange={(primary) => patchTheme({ primary, id: 'custom' })}
              />
              <ColorRow
                label="Color de detalle"
                value={doc.theme.secondary}
                onChange={(secondary) => patchTheme({ secondary, id: 'custom' })}
              />
              <ColorRow
                label="Fondo de la hoja"
                value={doc.theme.pageBg}
                onChange={(pageBg) => patchTheme({ pageBg, id: 'custom' })}
              />
              <ColorRow
                label="Fondo de recuadros"
                value={doc.theme.surfaceBg}
                onChange={(surfaceBg) => patchTheme({ surfaceBg, id: 'custom' })}
              />
              <ColorRow
                label="Color del texto"
                value={doc.theme.textColor}
                onChange={(textColor) => patchTheme({ textColor, id: 'custom' })}
              />
            </div>

            {/* Quick material color swatches */}
            <div className="pt-4 border-t border-[#EEE8DF] space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-[#5C4F46]">Colores de hilos / materiales</p>
                <button
                  type="button"
                  onClick={() => onTabChange('texts')}
                  className="text-[11px] font-medium text-[#527360] hover:underline cursor-pointer"
                >
                  Editar lista
                </button>
              </div>
              {doc.materials.length === 0 ? (
                <p className="text-xs text-[#8A7B70]">Añade materiales en la pestaña Textos.</p>
              ) : (
                <div className="space-y-1.5">
                  {doc.materials.map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-[#FAF7F2] border border-[#EEE8DF]"
                    >
                      <span className="text-xs text-[#2C2420] truncate">{m.name}</span>
                      <input
                        type="color"
                        value={m.color}
                        onChange={(e) =>
                          onPatchDoc({
                            materials: doc.materials.map((item) =>
                              item.id === m.id ? { ...item, color: e.target.value } : item
                            ),
                          })
                        }
                        className="w-7 h-6 rounded border border-[#DDD4C8] cursor-pointer shrink-0 bg-white"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {activeTab === 'images' && (
          <div className="space-y-4">
            <ImageColorEditor
              title="Foto del muñeco / resultado"
              src={doc.heroImage}
              adjustments={doc.heroAdjustments}
              onChange={(heroAdjustments) => onPatchDoc({ heroAdjustments })}
              onUpload={onUploadHero}
              onClear={() => onPatchDoc({ heroImage: '' })}
            />

            <ImageColorEditor
              title="Patrón o esquema subido"
              src={doc.diagramImage}
              adjustments={doc.diagramAdjustments}
              onChange={(diagramAdjustments) => onPatchDoc({ diagramAdjustments })}
              onUpload={onUploadDiagram}
              onClear={() => onPatchDoc({ diagramImage: '' })}
            />

            <div className="space-y-2 pt-2 border-t border-[#EEE8DF]">
              <label className="block">
                <span className="text-[11px] font-medium text-[#5C4F46] block mb-1">
                  Pie de foto principal
                </span>
                <input
                  type="text"
                  value={doc.heroCaption}
                  onChange={(e) => onPatchDoc({ heroCaption: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs bg-[#FAF7F2] border border-[#E8E1D7] rounded-lg focus:outline-none focus:bg-white focus:border-[#527360]"
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-medium text-[#5C4F46] block mb-1">
                  Título del esquema / patrón
                </span>
                <input
                  type="text"
                  value={doc.diagramTitle}
                  onChange={(e) => onPatchDoc({ diagramTitle: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs bg-[#FAF7F2] border border-[#E8E1D7] rounded-lg focus:outline-none focus:bg-white focus:border-[#527360]"
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-medium text-[#5C4F46] block mb-1">
                  Nota bajo el esquema
                </span>
                <input
                  type="text"
                  value={doc.diagramCaption}
                  onChange={(e) => onPatchDoc({ diagramCaption: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs bg-[#FAF7F2] border border-[#E8E1D7] rounded-lg focus:outline-none focus:bg-white focus:border-[#527360]"
                />
              </label>
            </div>
          </div>
        )}

        {activeTab === 'texts' && (
          <div className="space-y-5">
            <button
              type="button"
              onClick={onOpenImport}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-[#2C2420] bg-[#FAF7F2] hover:bg-[#F1EAE0] border border-[#DDD4C8] rounded-lg cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Subir PDF o pegar texto de patrón
            </button>

            {/* General info */}
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-[#5C4F46]">Encabezado del patrón</p>
              <input
                type="text"
                placeholder="Título del patrón"
                value={doc.title}
                onChange={(e) => onPatchDoc({ title: e.target.value })}
                className="w-full px-3 py-2 text-xs font-semibold bg-[#FAF7F2] border border-[#E8E1D7] rounded-lg focus:outline-none focus:bg-white focus:border-[#527360]"
              />
              <input
                type="text"
                placeholder="Subtítulo breve"
                value={doc.subtitle}
                onChange={(e) => onPatchDoc({ subtitle: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-[#FAF7F2] border border-[#E8E1D7] rounded-lg focus:outline-none focus:bg-white focus:border-[#527360]"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Tu nombre / Taller"
                  value={doc.author}
                  onChange={(e) => onPatchDoc({ author: e.target.value })}
                  className="px-3 py-1.5 text-xs bg-[#FAF7F2] border border-[#E8E1D7] rounded-lg focus:outline-none focus:bg-white"
                />
                <select
                  aria-label="Carpeta del patrón"
                  value={doc.category || 'Personalizado'}
                  onChange={(e) => onPatchDoc({ category: e.target.value })}
                  className="px-2.5 py-1.5 text-xs bg-[#FAF7F2] border border-[#E8E1D7] rounded-lg focus:outline-none cursor-pointer"
                >
                  {(folders.includes(doc.category) ? folders : [doc.category || 'Personalizado', ...folders]).map(
                    (folder) => (
                      <option key={folder} value={folder}>
                        {folder}
                      </option>
                    )
                  )}
                </select>
              </div>
            </div>

            {/* Quick specs */}
            <div className="pt-4 border-t border-[#EEE8DF] space-y-2">
              <p className="text-xs font-semibold text-[#5C4F46]">Ficha técnica</p>
              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="text-[10px] text-[#7D6E63]">Tamaño</span>
                  <input
                    type="text"
                    value={doc.specs.size}
                    onChange={(e) => patchSpecs({ size: e.target.value })}
                    className="w-full mt-0.5 px-2.5 py-1.5 text-xs bg-[#FAF7F2] border border-[#E8E1D7] rounded-lg"
                  />
                </label>
                <label className="block">
                  <span className="text-[10px] text-[#7D6E63]">Dificultad</span>
                  <input
                    type="text"
                    value={doc.specs.difficulty}
                    onChange={(e) => patchSpecs({ difficulty: e.target.value })}
                    className="w-full mt-0.5 px-2.5 py-1.5 text-xs bg-[#FAF7F2] border border-[#E8E1D7] rounded-lg"
                  />
                </label>
                <label className="block">
                  <span className="text-[10px] text-[#7D6E63]">Tiempo</span>
                  <input
                    type="text"
                    value={doc.specs.duration}
                    onChange={(e) => patchSpecs({ duration: e.target.value })}
                    className="w-full mt-0.5 px-2.5 py-1.5 text-xs bg-[#FAF7F2] border border-[#E8E1D7] rounded-lg"
                  />
                </label>
                <label className="block">
                  <span className="text-[10px] text-[#7D6E63]">Gancho / Aguja</span>
                  <input
                    type="text"
                    value={doc.specs.hook}
                    onChange={(e) => patchSpecs({ hook: e.target.value })}
                    className="w-full mt-0.5 px-2.5 py-1.5 text-xs bg-[#FAF7F2] border border-[#E8E1D7] rounded-lg"
                  />
                </label>
              </div>
            </div>

            {/* Materials */}
            <div className="pt-4 border-t border-[#EEE8DF] space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-[#5C4F46]">Materiales</p>
                <button
                  type="button"
                  onClick={() =>
                    onPatchDoc({
                      materials: [
                        ...doc.materials,
                        { id: uid('m'), name: 'Nuevo material', detail: 'Cantidad', color: doc.theme.primary },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#527360] hover:underline cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Añadir
                </button>
              </div>
              <div className="space-y-2">
                {doc.materials.map((m) => (
                  <div key={m.id} className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={m.color}
                      onChange={(e) =>
                        onPatchDoc({
                          materials: doc.materials.map((item) =>
                            item.id === m.id ? { ...item, color: e.target.value } : item
                          ),
                        })
                      }
                      className="w-7 h-7 rounded border border-[#DDD4C8] shrink-0 cursor-pointer bg-white"
                    />
                    <input
                      type="text"
                      value={m.name}
                      placeholder="Material"
                      onChange={(e) =>
                        onPatchDoc({
                          materials: doc.materials.map((item) =>
                            item.id === m.id ? { ...item, name: e.target.value } : item
                          ),
                        })
                      }
                      className="flex-1 min-w-0 px-2 py-1.5 text-xs bg-[#FAF7F2] border border-[#E8E1D7] rounded-lg"
                    />
                    <input
                      type="text"
                      value={m.detail}
                      placeholder="Detalle"
                      onChange={(e) =>
                        onPatchDoc({
                          materials: doc.materials.map((item) =>
                            item.id === m.id ? { ...item, detail: e.target.value } : item
                          ),
                        })
                      }
                      className="w-24 px-2 py-1.5 text-xs bg-[#FAF7F2] border border-[#E8E1D7] rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onPatchDoc({ materials: doc.materials.filter((item) => item.id !== m.id) })
                      }
                      className="p-1 text-[#A45050] hover:bg-rose-50 rounded cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Abbreviations */}
            <div className="pt-4 border-t border-[#EEE8DF] space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-[#5C4F46]">Abreviaturas</p>
                <button
                  type="button"
                  onClick={() =>
                    onPatchDoc({
                      abbreviations: [
                        ...doc.abbreviations,
                        { id: uid('a'), code: 'pb', meaning: 'Descripción' },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#527360] hover:underline cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Añadir
                </button>
              </div>
              <div className="space-y-1.5">
                {doc.abbreviations.map((ab) => (
                  <div key={ab.id} className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={ab.code}
                      onChange={(e) =>
                        onPatchDoc({
                          abbreviations: doc.abbreviations.map((item) =>
                            item.id === ab.id ? { ...item, code: e.target.value } : item
                          ),
                        })
                      }
                      className="w-16 px-2 py-1.5 text-xs font-mono bg-[#FAF7F2] border border-[#E8E1D7] rounded-lg"
                    />
                    <input
                      type="text"
                      value={ab.meaning}
                      onChange={(e) =>
                        onPatchDoc({
                          abbreviations: doc.abbreviations.map((item) =>
                            item.id === ab.id ? { ...item, meaning: e.target.value } : item
                          ),
                        })
                      }
                      className="flex-1 px-2 py-1.5 text-xs bg-[#FAF7F2] border border-[#E8E1D7] rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onPatchDoc({
                          abbreviations: doc.abbreviations.filter((item) => item.id !== ab.id),
                        })
                      }
                      className="p-1 text-[#A45050] hover:bg-rose-50 rounded cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Instruction sections */}
            <div className="pt-4 border-t border-[#EEE8DF] space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-[#5C4F46]">Instrucciones paso a paso</p>
                <button
                  type="button"
                  onClick={() => {
                    const newSec: InstructionSection = {
                      id: uid('sec'),
                      title: 'Nueva parte',
                      note: '',
                      rows: [{ id: uid('row'), round: 'Vta 1', instruction: '6 pb en am', stitches: '6' }],
                    };
                    onPatchDoc({ sections: [...doc.sections, newSec] });
                    setOpenSectionId(newSec.id);
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#527360] hover:underline cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Sección
                </button>
              </div>

              <div className="space-y-2">
                {doc.sections.map((section) => {
                  const isOpen = openSectionId === section.id;
                  return (
                    <div
                      key={section.id}
                      className="rounded-xl border border-[#E8E1D7] bg-[#FAF7F2] overflow-hidden"
                    >
                      <div className="flex items-center justify-between px-3 py-2 bg-white">
                        <button
                          type="button"
                          onClick={() => setOpenSectionId(isOpen ? null : section.id)}
                          className="flex items-center gap-1.5 flex-1 text-left text-xs font-semibold text-[#2C2420] cursor-pointer min-w-0"
                        >
                          {isOpen ? (
                            <ChevronDown className="w-3.5 h-3.5 shrink-0 text-[#7D6E63]" />
                          ) : (
                            <ChevronRight className="w-3.5 h-3.5 shrink-0 text-[#7D6E63]" />
                          )}
                          <span className="truncate">{section.title}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onPatchDoc({ sections: doc.sections.filter((s) => s.id !== section.id) })
                          }
                          className="p-1 text-[#A45050] hover:bg-rose-50 rounded cursor-pointer"
                          title="Eliminar sección"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {isOpen && (
                        <div className="p-3 space-y-2.5 border-t border-[#E8E1D7]">
                          <input
                            type="text"
                            value={section.title}
                            onChange={(e) =>
                              updateSection(section.id, (s) => ({ ...s, title: e.target.value }))
                            }
                            placeholder="Nombre de la parte"
                            className="w-full px-2.5 py-1.5 text-xs font-semibold bg-white border border-[#E8E1D7] rounded-lg"
                          />
                          <input
                            type="text"
                            value={section.note || ''}
                            onChange={(e) =>
                              updateSection(section.id, (s) => ({ ...s, note: e.target.value }))
                            }
                            placeholder="Nota breve (ej. tejer en espiral)"
                            className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#E8E1D7] rounded-lg"
                          />

                          <div className="space-y-1.5">
                            {section.rows.map((row) => (
                              <div key={row.id} className="grid grid-cols-12 gap-1 items-start">
                                <input
                                  type="text"
                                  value={row.round}
                                  onChange={(e) =>
                                    updateSection(section.id, (s) => ({
                                      ...s,
                                      rows: s.rows.map((r) =>
                                        r.id === row.id ? { ...r, round: e.target.value } : r
                                      ),
                                    }))
                                  }
                                  className="col-span-3 px-1.5 py-1.5 text-[11px] font-mono bg-white border border-[#E8E1D7] rounded"
                                />
                                <input
                                  type="text"
                                  value={row.instruction}
                                  onChange={(e) =>
                                    updateSection(section.id, (s) => ({
                                      ...s,
                                      rows: s.rows.map((r) =>
                                        r.id === row.id ? { ...r, instruction: e.target.value } : r
                                      ),
                                    }))
                                  }
                                  className="col-span-6 px-2 py-1.5 text-[11px] bg-white border border-[#E8E1D7] rounded"
                                />
                                <input
                                  type="text"
                                  value={row.stitches}
                                  onChange={(e) =>
                                    updateSection(section.id, (s) => ({
                                      ...s,
                                      rows: s.rows.map((r) =>
                                        r.id === row.id ? { ...r, stitches: e.target.value } : r
                                      ),
                                    }))
                                  }
                                  className="col-span-2 px-1 py-1.5 text-[11px] font-mono text-center bg-white border border-[#E8E1D7] rounded"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateSection(section.id, (s) => ({
                                      ...s,
                                      rows: s.rows.filter((r) => r.id !== row.id),
                                    }))
                                  }
                                  className="col-span-1 py-1.5 flex items-center justify-center text-[#A45050] hover:bg-rose-50 rounded cursor-pointer"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            ))}
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              updateSection(section.id, (s) => ({
                                ...s,
                                rows: [
                                  ...s.rows,
                                  {
                                    id: uid('row'),
                                    round: `Vta ${s.rows.length + 1}`,
                                    instruction: '1 pb en cada punto',
                                    stitches: '—',
                                  },
                                ],
                              }))
                            }
                            className="w-full py-1.5 text-xs font-medium text-[#527360] bg-white border border-dashed border-[#C7D2C9] rounded-lg hover:bg-[#F4F7F4] cursor-pointer"
                          >
                            + Añadir vuelta / paso
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Notes & Footer */}
            <div className="pt-4 border-t border-[#EEE8DF] space-y-2.5">
              <label className="block">
                <span className="text-xs font-semibold text-[#5C4F46] block mb-1">Notas y consejos</span>
                <textarea
                  rows={3}
                  value={doc.notes}
                  onChange={(e) => onPatchDoc({ notes: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-[#FAF7F2] border border-[#E8E1D7] rounded-lg resize-y"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-[#5C4F46] block mb-1">Pie de página</span>
                <input
                  type="text"
                  value={doc.footerText}
                  onChange={(e) => onPatchDoc({ footerText: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs bg-[#FAF7F2] border border-[#E8E1D7] rounded-lg"
                />
              </label>
            </div>
          </div>
        )}

        {activeTab === 'layout' && (
          <div className="space-y-5">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#5C4F46]">Presentación de la hoja</p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'classic' as const, title: 'Ficha con foto', desc: 'Estilo revista / Patrón Mágico' },
                  { id: 'pattern-focus' as const, title: 'Patrón destacado', desc: 'Ideal para láminas subidas' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onPatchDoc({ layout: opt.id })}
                    className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                      doc.layout === opt.id
                        ? 'border-[#2C2420] bg-[#FAF7F2]'
                        : 'border-[#E8E1D7] hover:border-[#C8BDB0] bg-white'
                    }`}
                  >
                    <p className="text-xs font-semibold text-[#2C2420]">{opt.title}</p>
                    <p className="text-[11px] text-[#7D6E63] mt-0.5 leading-snug">{opt.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-[#EEE8DF] space-y-2">
              <p className="text-xs font-semibold text-[#5C4F46]">Estilo de letra</p>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'editorial', label: 'Editorial' },
                    { id: 'modern', label: 'Moderna' },
                    { id: 'craft', label: 'Artesanal' },
                  ] as { id: PatternFontStyle; label: string }[]
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => onPatchDoc({ fontStyle: f.id })}
                    className={`py-2 text-xs font-semibold rounded-lg border cursor-pointer ${
                      doc.fontStyle === f.id
                        ? 'bg-[#2C2420] border-[#2C2420] text-white'
                        : 'bg-white border-[#E8E1D7] text-[#4A3F38]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-[#EEE8DF] space-y-2">
              <p className="text-xs font-semibold text-[#5C4F46]">Tamaño de texto</p>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'compact', label: 'Compacto' },
                    { id: 'normal', label: 'Normal' },
                    { id: 'large', label: 'Grande' },
                  ] as { id: PatternTextScale; label: string }[]
                ).map((sz) => (
                  <button
                    key={sz.id}
                    type="button"
                    onClick={() => onPatchDoc({ fontSize: sz.id })}
                    className={`py-2 text-xs font-semibold rounded-lg border cursor-pointer ${
                      doc.fontSize === sz.id
                        ? 'bg-[#2C2420] border-[#2C2420] text-white'
                        : 'bg-white border-[#E8E1D7] text-[#4A3F38]'
                    }`}
                  >
                    {sz.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-[#EEE8DF] space-y-2">
              <p className="text-xs font-semibold text-[#5C4F46]">Bloques visibles</p>
              <div className="space-y-1.5">
                {(
                  [
                    { key: 'heroImage', label: 'Foto principal del resultado' },
                    { key: 'specs', label: 'Ficha técnica (tamaño, nivel...)' },
                    { key: 'materials', label: 'Lista de materiales y colores' },
                    { key: 'abbreviations', label: 'Abreviaturas' },
                    { key: 'instructions', label: 'Instrucciones paso a paso' },
                    { key: 'diagram', label: 'Esquema / patrón subido' },
                    { key: 'notes', label: 'Notas y consejos' },
                    { key: 'footer', label: 'Pie de página' },
                  ] as { key: keyof PatternDocument['show']; label: string }[]
                ).map((item) => (
                  <label
                    key={item.key}
                    className="flex items-center justify-between py-1.5 px-2.5 rounded-lg hover:bg-[#FAF7F2] text-xs text-[#2C2420] cursor-pointer"
                  >
                    <span>{item.label}</span>
                    <input
                      type="checkbox"
                      checked={doc.show[item.key]}
                      onChange={(e) =>
                        onPatchDoc({ show: { ...doc.show, [item.key]: e.target.checked } })
                      }
                      className="w-4 h-4 accent-[#527360]"
                    />
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
