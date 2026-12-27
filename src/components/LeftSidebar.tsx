import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  FileJson,
  Frame,
  Image as ImageIcon,
  Layers,
  Lock,
  Square,
  Trash2,
  Type,
  Unlock,
  Upload,
} from 'lucide-react';
import { LeftTab, Layer, PatternProject, UploadedAsset } from '../types/pattern';
import { PATTERN_CATEGORIES } from '../data/presets';

interface LeftSidebarProps {
  activeTab: LeftTab;
  onTabChange: (tab: LeftTab) => void;
  project: PatternProject;
  selectedLayerId: string | null;
  onSelectLayer: (id: string | null) => void;
  onAddText: () => void;
  onAddImageSlot: () => void;
  onAddShape: () => void;
  onMoveLayer: (id: string, direction: 'up' | 'down') => void;
  onToggleLayerVisibility: (id: string) => void;
  onToggleLayerLock: (id: string) => void;
  onDuplicateLayer: (id: string) => void;
  onDeleteLayer: (id: string) => void;
  assets: UploadedAsset[];
  onUploadFile: (file: File, role: 'pattern-bg' | 'overlay' | 'layer') => void;
  onImportTemplateJson: (file: File) => void;
  onUseAssetAsLayer: (asset: UploadedAsset) => void;
  onUseAssetAsBackground: (asset: UploadedAsset) => void;
  onReplaceSelectedImage: (src: string) => void;
  onDeleteAsset: (id: string) => void;
  starterTemplates: PatternProject[];
  savedPatterns: PatternProject[];
  onLoadTemplate: (template: PatternProject) => void;
}

export const LeftSidebar: React.FC<LeftSidebarProps> = ({
  activeTab,
  onTabChange,
  project,
  selectedLayerId,
  onSelectLayer,
  onAddText,
  onAddImageSlot,
  onAddShape,
  onMoveLayer,
  onToggleLayerVisibility,
  onToggleLayerLock,
  onDuplicateLayer,
  onDeleteLayer,
  assets,
  onUploadFile,
  onImportTemplateJson,
  onUseAssetAsLayer,
  onUseAssetAsBackground,
  onReplaceSelectedImage,
  onDeleteAsset,
  starterTemplates,
  savedPatterns,
  onLoadTemplate,
}) => {
  const [uploadRole, setUploadRole] = useState<'pattern-bg' | 'overlay' | 'layer'>('pattern-bg');
  const [templateCat, setTemplateCat] = useState<string>('Todos');
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const jsonInputRef = useRef<HTMLInputElement>(null);

  const selectedLayer = project.layers.find((l) => l.id === selectedLayerId);
  const reversedLayers = [...project.layers].reverse();

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    if (file.name.endsWith('.json')) {
      onImportTemplateJson(file);
    } else if (file.type.startsWith('image/')) {
      onUploadFile(file, uploadRole);
    }
  };

  const getLayerIcon = (layer: Layer) => {
    if (layer.type === 'text') return <Type className="w-3.5 h-3.5 text-slate-500 shrink-0" />;
    if (layer.type === 'image') return <ImageIcon className="w-3.5 h-3.5 text-slate-500 shrink-0" />;
    return <Square className="w-3.5 h-3.5 text-slate-500 shrink-0" />;
  };

  return (
    <aside className="w-72 shrink-0 bg-white border-r border-slate-200 flex flex-col min-h-0">
      {/* Tab switcher */}
      <div className="p-3 border-b border-slate-200">
        <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
          <button
            type="button"
            onClick={() => onTabChange('layers')}
            className={`px-2 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'layers' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Capas
          </button>
          <button
            type="button"
            onClick={() => onTabChange('upload')}
            className={`px-2 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'upload' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Subir
          </button>
          <button
            type="button"
            onClick={() => onTabChange('templates')}
            className={`px-2 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'templates' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Patrones
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto studio-scroll min-h-0">
        {activeTab === 'layers' && (
          <div className="p-3 space-y-4">
            {/* Quick add elements */}
            <div>
              <p className="text-xs font-semibold text-slate-500 mb-2">Añadir elemento</p>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={onAddText}
                  className="flex flex-col items-center justify-center gap-1 py-2.5 px-1.5 rounded-lg border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors cursor-pointer"
                >
                  <Type className="w-4 h-4 text-slate-700" />
                  Texto
                </button>
                <button
                  type="button"
                  onClick={onAddImageSlot}
                  className="flex flex-col items-center justify-center gap-1 py-2.5 px-1.5 rounded-lg border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors cursor-pointer"
                >
                  <Frame className="w-4 h-4 text-slate-700" />
                  Imagen
                </button>
                <button
                  type="button"
                  onClick={onAddShape}
                  className="flex flex-col items-center justify-center gap-1 py-2.5 px-1.5 rounded-lg border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors cursor-pointer"
                >
                  <Square className="w-4 h-4 text-slate-700" />
                  Forma
                </button>
              </div>
            </div>

            {/* Layer stack */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-semibold text-slate-500">Orden de capas</p>
                <span className="text-[11px] font-mono tabular-nums text-slate-400">
                  {project.layers.length}
                </span>
              </div>

              {reversedLayers.length === 0 ? (
                <div className="border border-dashed border-slate-200 rounded-lg p-5 text-center">
                  <Layers className="w-5 h-5 text-slate-300 mx-auto mb-2" />
                  <p className="text-xs text-slate-500">
                    Aún no hay elementos. Añade un texto, marco o imagen.
                  </p>
                </div>
              ) : (
                <div className="space-y-1">
                  {reversedLayers.map((layer, idx) => {
                    const isSelected = layer.id === selectedLayerId;
                    const canMoveUp = idx > 0;
                    const canMoveDown = idx < reversedLayers.length - 1;
                    return (
                      <div
                        key={layer.id}
                        onClick={() => onSelectLayer(layer.id)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onSelectLayer(layer.id);
                          }
                        }}
                        className={`group flex items-center gap-2 px-2.5 py-2 rounded-lg text-left transition-colors cursor-pointer border ${
                          isSelected
                            ? 'bg-[#2555E6]/8 border-[#2555E6]/35 text-slate-900'
                            : 'bg-white border-transparent hover:bg-slate-50 text-slate-700'
                        } ${!layer.visible ? 'opacity-55' : ''}`}
                      >
                        {getLayerIcon(layer)}
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium truncate">{layer.name}</p>
                          <p className="text-[11px] text-slate-400 truncate">
                            {layer.type === 'text'
                              ? layer.text.replace(/\n/g, ' ') || 'Texto vacío'
                              : layer.type === 'image'
                                ? layer.src
                                  ? 'Imagen cargada'
                                  : 'Espacio para foto'
                                : 'Elemento gráfico'}
                          </p>
                        </div>

                        <div
                          className="flex items-center gap-0.5 shrink-0 opacity-75 group-hover:opacity-100"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            title="Subir capa"
                            disabled={!canMoveUp}
                            onClick={() => onMoveLayer(layer.id, 'up')}
                            className="p-1 rounded hover:bg-slate-200/70 disabled:opacity-25 cursor-pointer disabled:cursor-default"
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            title="Bajar capa"
                            disabled={!canMoveDown}
                            onClick={() => onMoveLayer(layer.id, 'down')}
                            className="p-1 rounded hover:bg-slate-200/70 disabled:opacity-25 cursor-pointer disabled:cursor-default"
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            title={layer.visible ? 'Ocultar' : 'Mostrar'}
                            onClick={() => onToggleLayerVisibility(layer.id)}
                            className="p-1 rounded hover:bg-slate-200/70 cursor-pointer"
                          >
                            {layer.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                          </button>
                          <button
                            type="button"
                            title={layer.locked ? 'Desbloquear' : 'Bloquear'}
                            onClick={() => onToggleLayerLock(layer.id)}
                            className="p-1 rounded hover:bg-slate-200/70 cursor-pointer"
                          >
                            {layer.locked ? <Lock className="w-3 h-3 text-[#2555E6]" /> : <Unlock className="w-3 h-3" />}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {selectedLayer && (
                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onDuplicateLayer(selectedLayer.id)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Duplicar
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteLayer(selectedLayer.id)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-rose-700 border border-rose-200 rounded-lg hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Eliminar
                  </button>
                </div>
              )}
            </div>

            {/* Background base entry */}
            <div className="pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => onSelectLayer(null)}
                className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg border text-left transition-colors cursor-pointer ${
                  selectedLayerId === null
                    ? 'bg-[#2555E6]/8 border-[#2555E6]/35'
                    : 'border-transparent hover:bg-slate-50'
                }`}
              >
                <div
                  className={`w-6 h-6 rounded border border-slate-200 shrink-0 overflow-hidden ${
                    project.background.type === 'transparent' ? 'transparency-grid' : ''
                  }`}
                  style={
                    project.background.type === 'color'
                      ? { backgroundColor: project.background.color }
                      : undefined
                  }
                >
                  {project.background.type === 'image' && project.background.imageSrc && (
                    <img
                      src={project.background.imageSrc}
                      alt="Fondo actual"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-slate-900">Lienzo / Fondo base</p>
                  <p className="text-[11px] font-mono tabular-nums text-slate-400">
                    {project.width} × {project.height} px
                  </p>
                </div>
              </button>
            </div>
          </div>
        )}

        {activeTab === 'upload' && (
          <div className="p-3 space-y-4">
            <div>
              <p className="text-xs font-semibold text-slate-500 mb-2">Al subir una imagen, usarla como:</p>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'pattern-bg' as const, label: 'Fondo' },
                  { id: 'overlay' as const, label: 'Marco' },
                  { id: 'layer' as const, label: 'Imagen' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setUploadRole(opt.id)}
                    className={`px-2 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                      uploadRole === opt.id
                        ? 'bg-slate-900 border-slate-900 text-white'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragOver(true);
              }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragOver(false);
                handleFiles(e.dataTransfer.files);
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-5 text-center transition-colors cursor-pointer ${
                isDragOver
                  ? 'border-[#2555E6] bg-[#2555E6]/5'
                  : 'border-slate-300 hover:border-slate-400 bg-slate-50/70'
              }`}
            >
              <Upload className="w-6 h-6 text-slate-500 mx-auto mb-2" />
              <p className="text-xs font-semibold text-slate-800">Arrastra o haz clic para subir</p>
              <p className="text-[11px] text-slate-500 mt-1">PNG, JPG, WebP o SVG en alta resolución</p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,.json"
                className="hidden"
                onChange={(e) => {
                  handleFiles(e.target.files);
                  e.target.value = '';
                }}
              />
            </div>

            <button
              type="button"
              onClick={() => jsonInputRef.current?.click()}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              <FileJson className="w-3.5 h-3.5" />
              Importar plantilla (.moldia.json)
              <input
                ref={jsonInputRef}
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onImportTemplateJson(file);
                  e.target.value = '';
                }}
              />
            </button>

            <div className="pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-semibold text-slate-500">Archivos subidos</p>
                <span className="text-[11px] font-mono tabular-nums text-slate-400">{assets.length}</span>
              </div>

              {assets.length === 0 ? (
                <p className="text-xs text-slate-400 leading-relaxed">
                  Tus patrones e imágenes subidos aparecerán aquí para reutilizarlos con un clic.
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  {assets.map((asset) => (
                    <div
                      key={asset.id}
                      className="group relative border border-slate-200 rounded-lg overflow-hidden bg-slate-50"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          if (selectedLayer?.type === 'image') {
                            onReplaceSelectedImage(asset.src);
                          } else {
                            onUseAssetAsLayer(asset);
                          }
                        }}
                        className="block w-full aspect-square cursor-pointer"
                        title={
                          selectedLayer?.type === 'image'
                            ? 'Reemplazar imagen seleccionada'
                            : 'Añadir como capa'
                        }
                      >
                        <img
                          src={asset.src}
                          alt={asset.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </button>
                      <div className="p-1.5 bg-white border-t border-slate-100">
                        <p className="text-[11px] font-medium text-slate-700 truncate">{asset.name}</p>
                        <div className="flex items-center gap-1 mt-1">
                          <button
                            type="button"
                            onClick={() => onUseAssetAsBackground(asset)}
                            className="flex-1 text-[10px] font-medium py-0.5 px-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                          >
                            Usar como fondo
                          </button>
                          <button
                            type="button"
                            title="Eliminar archivo"
                            onClick={() => onDeleteAsset(asset.id)}
                            className="p-0.5 rounded hover:bg-rose-100 text-slate-400 hover:text-rose-600 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'templates' && (
          <div className="p-3 space-y-4">
            {savedPatterns.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-slate-500 mb-2">Mis patrones guardados</p>
                <div className="space-y-2">
                  {savedPatterns.map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => onLoadTemplate(tpl)}
                      className="w-full text-left border border-slate-200 rounded-lg overflow-hidden hover:border-slate-400 transition-colors cursor-pointer bg-white"
                    >
                      <div className="h-24 bg-slate-100 overflow-hidden">
                        {tpl.thumbnail ? (
                          <img
                            src={tpl.thumbnail}
                            alt={tpl.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">
                            Vista previa
                          </div>
                        )}
                      </div>
                      <div className="p-2">
                        <p className="text-xs font-semibold text-slate-900 truncate">{tpl.name}</p>
                        <p className="text-[11px] font-mono tabular-nums text-slate-400 mt-0.5">
                          {tpl.width} × {tpl.height} px
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <p className="text-xs font-semibold text-slate-500 mb-2">Plantillas base</p>
              <div className="flex flex-wrap gap-1 mb-3">
                {PATTERN_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setTemplateCat(cat)}
                    className={`px-2 py-1 text-[10px] font-semibold rounded-md border transition-colors cursor-pointer ${
                      templateCat === cat
                        ? 'bg-slate-900 border-slate-900 text-white'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <div className="space-y-2.5">
                {starterTemplates
                  .filter((t) => templateCat === 'Todos' || t.category === templateCat)
                  .map((tpl) => {
                    const contain =
                      tpl.category === 'Ropa' ||
                      tpl.category === 'Muñeco' ||
                      tpl.category === 'Accesorios' ||
                      tpl.category === 'Hogar' ||
                      (tpl.thumbnail?.startsWith('data:image/svg') ?? false);
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => onLoadTemplate(tpl)}
                        className="w-full text-left border border-slate-200 rounded-lg overflow-hidden hover:border-slate-400 transition-colors cursor-pointer bg-white"
                      >
                        <div className={`h-28 overflow-hidden ${contain ? 'bg-white p-2' : 'bg-slate-100'}`}>
                          {tpl.thumbnail && (
                            <img
                              src={tpl.thumbnail}
                              alt={tpl.name}
                              referrerPolicy="no-referrer"
                              className={`w-full h-full ${contain ? 'object-contain' : 'object-cover'}`}
                            />
                          )}
                        </div>
                        <div className="p-2.5 border-t border-slate-100">
                          <p className="text-xs font-semibold text-slate-900 truncate">{tpl.name}</p>
                          <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                            {tpl.category} · {tpl.unitLabel || `${tpl.width} × ${tpl.height} px`}
                          </p>
                        </div>
                      </button>
                    );
                  })}
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
