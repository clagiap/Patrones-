import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Grid3x3,
  Maximize2,
  Minus,
  Plus,
  Redo2,
  Save,
  Undo2,
  Upload,
} from 'lucide-react';
import {
  ActiveView,
  CanvasBackground,
  DEFAULT_FILTERS,
  ImageLayer,
  Layer,
  LeftTab,
  PatternProject,
  RightMode,
  ShapeLayer,
  TextLayer,
  UploadedAsset,
} from './types/pattern';
import { cloneProject, createId, createStarterTemplates } from './data/presets';
import {
  deleteAssetFromDB,
  deletePatternFromDB,
  getAllAssets,
  getAllSavedPatterns,
  saveAssetToDB,
  savePatternToDB,
} from './utils/storage';
import { generateThumbnail } from './utils/exportCanvas';
import { readImageFile, readJsonPatternFile } from './utils/files';
import { TopBar } from './components/TopBar';
import { LeftSidebar } from './components/LeftSidebar';
import { CanvasStage } from './components/CanvasStage';
import { RightInspector } from './components/RightInspector';
import { LibraryView } from './components/LibraryView';
import { ExportModal } from './components/ExportModal';

export default function App() {
  const starterTemplates = useMemo(() => createStarterTemplates(), []);
  const [project, setProject] = useState<PatternProject>(() => cloneProject(starterTemplates[0]));
  const [history, setHistory] = useState<{ past: PatternProject[]; future: PatternProject[] }>({
    past: [],
    future: [],
  });
  const [savedPatterns, setSavedPatterns] = useState<PatternProject[]>([]);
  const [assets, setAssets] = useState<UploadedAsset[]>([]);
  const [activeView, setActiveView] = useState<ActiveView>('editor');
  const [leftTab, setLeftTab] = useState<LeftTab>('layers');
  const [rightMode, setRightMode] = useState<RightMode>('inspector');
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(0.45);
  const [showGrid, setShowGrid] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const lastCommittedRef = useRef<PatternProject>(project);
  const quickUploadRef = useRef<HTMLInputElement>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  useEffect(() => {
    getAllSavedPatterns().then(setSavedPatterns);
    getAllAssets().then(setAssets);
  }, []);

  const commitProject = useCallback((next: PatternProject) => {
    const prevSnapshot = cloneProject(lastCommittedRef.current);
    lastCommittedRef.current = cloneProject(next);
    setHistory((h) => ({
      past: [...h.past.slice(-29), prevSnapshot],
      future: [],
    }));
  }, []);

  const handleUndo = useCallback(() => {
    setHistory((h) => {
      if (h.past.length === 0) return h;
      const previous = h.past[h.past.length - 1];
      const currentSnapshot = cloneProject(lastCommittedRef.current);
      lastCommittedRef.current = cloneProject(previous);
      setProject(previous);
      return {
        past: h.past.slice(0, -1),
        future: [currentSnapshot, ...h.future.slice(0, 29)],
      };
    });
  }, []);

  const handleRedo = useCallback(() => {
    setHistory((h) => {
      if (h.future.length === 0) return h;
      const next = h.future[0];
      const currentSnapshot = cloneProject(lastCommittedRef.current);
      lastCommittedRef.current = cloneProject(next);
      setProject(next);
      return {
        past: [...h.past, currentSnapshot],
        future: h.future.slice(1),
      };
    });
  }, []);

  const updateProject = useCallback(
    (patch: Partial<PatternProject>, commit = true) => {
      setProject((prev) => {
        const next = { ...prev, ...patch, updatedAt: Date.now() };
        if (commit) commitProject(next);
        return next;
      });
    },
    [commitProject]
  );

  const updateBackground = useCallback(
    (patch: Partial<CanvasBackground>, commit = true) => {
      setProject((prev) => {
        const next = {
          ...prev,
          updatedAt: Date.now(),
          background: { ...prev.background, ...patch },
        };
        if (commit) commitProject(next);
        return next;
      });
    },
    [commitProject]
  );

  const updateLayer = useCallback(
    (id: string, patch: Partial<Layer>, commit = true) => {
      setProject((prev) => {
        const next = {
          ...prev,
          updatedAt: Date.now(),
          layers: prev.layers.map((layer) =>
            layer.id === id ? ({ ...layer, ...patch } as Layer) : layer
          ),
        };
        if (commit) commitProject(next);
        return next;
      });
    },
    [commitProject]
  );

  const selectedLayer = useMemo(
    () => project.layers.find((l) => l.id === selectedLayerId) || null,
    [project.layers, selectedLayerId]
  );

  const handleAddText = useCallback(() => {
    const newLayer: TextLayer = {
      id: createId('txt'),
      name: `Texto ${project.layers.filter((l) => l.type === 'text').length + 1}`,
      type: 'text',
      x: Math.round(project.width * 0.2),
      y: Math.round(project.height * 0.42),
      width: Math.round(project.width * 0.6),
      height: 110,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      quickEditable: true,
      text: 'Tu texto aquí',
      fontFamily: '"Playfair Display", Georgia, serif',
      fontSize: 64,
      fontWeight: 600,
      fontStyle: 'normal',
      color: '#111827',
      align: 'center',
      lineHeight: 1.15,
      letterSpacing: 0,
      textTransform: 'none',
      strokeColor: '#FFFFFF',
      strokeWidth: 0,
      shadowEnabled: false,
      shadowColor: 'rgba(0,0,0,0.2)',
      shadowBlur: 8,
      shadowOffsetX: 0,
      shadowOffsetY: 3,
      backgroundEnabled: false,
      backgroundColor: '#FFFFFF',
      backgroundPadding: 14,
      backgroundRadius: 8,
    };
    const next = { ...project, layers: [...project.layers, newLayer], updatedAt: Date.now() };
    setProject(next);
    commitProject(next);
    setSelectedLayerId(newLayer.id);
    setRightMode('inspector');
  }, [project, commitProject]);

  const handleAddImageSlot = useCallback(() => {
    const size = Math.round(Math.min(project.width, project.height) * 0.45);
    const newLayer: ImageLayer = {
      id: createId('img'),
      name: `Imagen ${project.layers.filter((l) => l.type === 'image').length + 1}`,
      type: 'image',
      x: Math.round((project.width - size) / 2),
      y: Math.round((project.height - size) / 2),
      width: size,
      height: size,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      quickEditable: true,
      src: '',
      fit: 'cover',
      maskShape: 'rounded',
      borderRadius: 16,
      borderWidth: 0,
      borderColor: '#FFFFFF',
      shadowEnabled: false,
      shadowColor: 'rgba(0,0,0,0.16)',
      shadowBlur: 20,
      shadowOffsetY: 8,
      cropZoom: 1,
      cropOffsetX: 0,
      cropOffsetY: 0,
      flipX: false,
      flipY: false,
      filters: { ...DEFAULT_FILTERS },
      placeholderLabel: 'Sube o arrastra una imagen',
    };
    const next = { ...project, layers: [...project.layers, newLayer], updatedAt: Date.now() };
    setProject(next);
    commitProject(next);
    setSelectedLayerId(newLayer.id);
    setRightMode('inspector');
  }, [project, commitProject]);

  const handleAddShape = useCallback(() => {
    const w = Math.round(project.width * 0.35);
    const h = Math.round(project.height * 0.2);
    const newLayer: ShapeLayer = {
      id: createId('shp'),
      name: `Forma ${project.layers.filter((l) => l.type === 'shape').length + 1}`,
      type: 'shape',
      x: Math.round((project.width - w) / 2),
      y: Math.round((project.height - h) / 2),
      width: w,
      height: h,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      shape: 'rect',
      fill: '#FFFFFF',
      fillOpacity: 0.9,
      stroke: '#111827',
      strokeWidth: 3,
      strokeStyle: 'solid',
      borderRadius: 12,
    };
    const next = { ...project, layers: [...project.layers, newLayer], updatedAt: Date.now() };
    setProject(next);
    commitProject(next);
    setSelectedLayerId(newLayer.id);
    setRightMode('inspector');
  }, [project, commitProject]);

  const registerAsset = useCallback(
    async (file: File, kind: 'pattern' | 'image') => {
      const info = await readImageFile(file);
      const asset: UploadedAsset = {
        id: createId('asset'),
        name: info.name,
        src: info.src,
        width: info.width,
        height: info.height,
        createdAt: Date.now(),
        kind,
      };
      await saveAssetToDB(asset).catch(() => {});
      setAssets((prev) => [asset, ...prev]);
      return asset;
    },
    []
  );

  const handleUploadFile = useCallback(
    async (file: File, role: 'pattern-bg' | 'overlay' | 'layer') => {
      try {
        const asset = await registerAsset(file, role === 'layer' ? 'image' : 'pattern');

        if (role === 'pattern-bg') {
          const maxSide = 1800;
          const aspect = asset.width / Math.max(1, asset.height);
          const nextW = aspect >= 1 ? maxSide : Math.round(maxSide * aspect);
          const nextH = aspect >= 1 ? Math.round(maxSide / aspect) : maxSide;

          const next: PatternProject = {
            ...project,
            width: Math.max(400, nextW),
            height: Math.max(400, nextH),
            background: {
              ...project.background,
              type: 'image',
              imageSrc: asset.src,
              mode: 'cover',
              scale: 1,
              offsetX: 0,
              offsetY: 0,
              rotation: 0,
              opacity: 1,
            },
            updatedAt: Date.now(),
          };
          setProject(next);
          commitProject(next);
          setSelectedLayerId(null);
          showToast('Patrón cargado en el lienzo');
        } else if (role === 'overlay') {
          const overlay: ImageLayer = {
            id: createId('ovr'),
            name: asset.name || 'Marco superior',
            type: 'image',
            x: 0,
            y: 0,
            width: project.width,
            height: project.height,
            rotation: 0,
            opacity: 1,
            visible: true,
            locked: true,
            src: asset.src,
            fit: 'cover',
            maskShape: 'rect',
            borderRadius: 0,
            borderWidth: 0,
            borderColor: '#FFFFFF',
            shadowEnabled: false,
            shadowColor: 'rgba(0,0,0,0.1)',
            shadowBlur: 0,
            shadowOffsetY: 0,
            cropZoom: 1,
            cropOffsetX: 0,
            cropOffsetY: 0,
            flipX: false,
            flipY: false,
            filters: { ...DEFAULT_FILTERS },
          };
          const next = { ...project, layers: [...project.layers, overlay], updatedAt: Date.now() };
          setProject(next);
          commitProject(next);
          showToast('Marco añadido sobre las capas (bloqueado)');
        } else {
          const maxLayerW = Math.round(project.width * 0.55);
          const ratio = asset.width / Math.max(1, asset.height);
          const lw = Math.min(maxLayerW, asset.width);
          const lh = Math.round(lw / ratio);
          const newLayer: ImageLayer = {
            id: createId('img'),
            name: asset.name || 'Imagen',
            type: 'image',
            x: Math.round((project.width - lw) / 2),
            y: Math.round((project.height - lh) / 2),
            width: lw,
            height: lh,
            rotation: 0,
            opacity: 1,
            visible: true,
            locked: false,
            quickEditable: true,
            src: asset.src,
            fit: 'cover',
            maskShape: 'rect',
            borderRadius: 0,
            borderWidth: 0,
            borderColor: '#FFFFFF',
            shadowEnabled: false,
            shadowColor: 'rgba(0,0,0,0.16)',
            shadowBlur: 18,
            shadowOffsetY: 8,
            cropZoom: 1,
            cropOffsetX: 0,
            cropOffsetY: 0,
            flipX: false,
            flipY: false,
            filters: { ...DEFAULT_FILTERS },
          };
          const next = { ...project, layers: [...project.layers, newLayer], updatedAt: Date.now() };
          setProject(next);
          commitProject(next);
          setSelectedLayerId(newLayer.id);
          showToast('Imagen añadida al patrón');
        }
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Error al subir la imagen');
      }
    },
    [project, registerAsset, commitProject, showToast]
  );

  const handleReplaceImageFile = useCallback(
    async (layerId: string, file: File) => {
      try {
        const asset = await registerAsset(file, 'image');
        updateLayer(layerId, { src: asset.src, cropOffsetX: 0, cropOffsetY: 0, cropZoom: 1 }, true);
        showToast('Imagen reemplazada');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Error al reemplazar la imagen');
      }
    },
    [registerAsset, updateLayer, showToast]
  );

  const handleUploadBgFile = useCallback(
    async (file: File) => {
      try {
        const asset = await registerAsset(file, 'pattern');
        updateBackground({ type: 'image', imageSrc: asset.src }, true);
        showToast('Patrón de fondo actualizado');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Error al cargar el fondo');
      }
    },
    [registerAsset, updateBackground, showToast]
  );

  const handleDropImageOnCanvas = useCallback(
    async (file: File) => {
      if (selectedLayer?.type === 'image' && !selectedLayer.locked) {
        await handleReplaceImageFile(selectedLayer.id, file);
      } else {
        await handleUploadFile(file, 'layer');
      }
    },
    [selectedLayer, handleReplaceImageFile, handleUploadFile]
  );

  const handleUploadNewPatternFromLibrary = useCallback(
    async (file: File) => {
      try {
        const asset = await registerAsset(file, 'pattern');
        const maxSide = 1600;
        const aspect = asset.width / Math.max(1, asset.height);
        const w = aspect >= 1 ? maxSide : Math.round(maxSide * aspect);
        const h = aspect >= 1 ? Math.round(maxSide / aspect) : maxSide;
        const fresh: PatternProject = {
          id: createId('pat'),
          name: asset.name || 'Patrón subido',
          category: 'Personalizados',
          width: Math.max(400, w),
          height: Math.max(400, h),
          updatedAt: Date.now(),
          isCustom: true,
          background: {
            type: 'image',
            color: '#FFFFFF',
            imageSrc: asset.src,
            mode: 'cover',
            scale: 1,
            offsetX: 0,
            offsetY: 0,
            rotation: 0,
            opacity: 1,
            filters: { ...DEFAULT_FILTERS },
          },
          layers: [
            {
              id: createId('txt'),
              name: 'Texto principal',
              type: 'text',
              x: Math.round(w * 0.15),
              y: Math.round(h * 0.44),
              width: Math.round(w * 0.7),
              height: 110,
              rotation: 0,
              opacity: 1,
              visible: true,
              locked: false,
              quickEditable: true,
              text: 'Tu texto aquí',
              fontFamily: '"Playfair Display", Georgia, serif',
              fontSize: 68,
              fontWeight: 600,
              fontStyle: 'normal',
              color: '#111827',
              align: 'center',
              lineHeight: 1.1,
              letterSpacing: 0,
              textTransform: 'none',
              strokeColor: '#FFFFFF',
              strokeWidth: 0,
              shadowEnabled: false,
              shadowColor: 'rgba(0,0,0,0.2)',
              shadowBlur: 6,
              shadowOffsetX: 0,
              shadowOffsetY: 3,
              backgroundEnabled: true,
              backgroundColor: 'rgba(255,255,255,0.88)',
              backgroundPadding: 20,
              backgroundRadius: 12,
            },
          ],
        };
        setProject(fresh);
        lastCommittedRef.current = cloneProject(fresh);
        setHistory({ past: [], future: [] });
        setSelectedLayerId(fresh.layers[0].id);
        setActiveView('editor');
        showToast('Patrón listo para personalizar');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'No se pudo abrir el patrón');
      }
    },
    [registerAsset, showToast]
  );

  const handleImportTemplateJson = useCallback(
    async (file: File) => {
      try {
        const parsed = await readJsonPatternFile(file);
        const imported = cloneProject(parsed, { id: createId('pat'), updatedAt: Date.now(), isCustom: true });
        setProject(imported);
        lastCommittedRef.current = cloneProject(imported);
        setHistory({ past: [], future: [] });
        setSelectedLayerId(null);
        setActiveView('editor');
        showToast(`Plantilla "${imported.name}" importada`);
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Error al importar plantilla');
      }
    },
    [showToast]
  );

  const handleSavePattern = useCallback(async () => {
    try {
      const thumbnail = await generateThumbnail(project, 440);
      const toSave: PatternProject = {
        ...cloneProject(project),
        id: project.isCustom ? project.id : createId('pat'),
        isCustom: true,
        updatedAt: Date.now(),
        thumbnail,
      };
      await savePatternToDB(toSave);
      setProject(toSave);
      lastCommittedRef.current = cloneProject(toSave);
      setSavedPatterns((prev) => {
        const filtered = prev.filter((p) => p.id !== toSave.id);
        return [toSave, ...filtered];
      });
      showToast('Patrón guardado en tu biblioteca');
    } catch {
      showToast('No se pudo guardar el patrón localmente');
    }
  }, [project, showToast]);

  const handleMoveLayer = useCallback(
    (id: string, direction: 'up' | 'down') => {
      const idx = project.layers.findIndex((l) => l.id === id);
      if (idx === -1) return;
      const targetIdx = direction === 'up' ? idx + 1 : idx - 1;
      if (targetIdx < 0 || targetIdx >= project.layers.length) return;
      const copy = [...project.layers];
      const [item] = copy.splice(idx, 1);
      copy.splice(targetIdx, 0, item);
      const next = { ...project, layers: copy, updatedAt: Date.now() };
      setProject(next);
      commitProject(next);
    },
    [project, commitProject]
  );

  const handleDuplicateLayer = useCallback(
    (id: string) => {
      const target = project.layers.find((l) => l.id === id);
      if (!target) return;
      const copy: Layer = {
        ...JSON.parse(JSON.stringify(target)),
        id: createId(target.type === 'text' ? 'txt' : target.type === 'image' ? 'img' : 'shp'),
        name: `${target.name} (copia)`,
        x: target.x + 28,
        y: target.y + 28,
      };
      const next = { ...project, layers: [...project.layers, copy], updatedAt: Date.now() };
      setProject(next);
      commitProject(next);
      setSelectedLayerId(copy.id);
    },
    [project, commitProject]
  );

  const handleDeleteLayer = useCallback(
    (id: string) => {
      const next = {
        ...project,
        layers: project.layers.filter((l) => l.id !== id),
        updatedAt: Date.now(),
      };
      setProject(next);
      commitProject(next);
      if (selectedLayerId === id) setSelectedLayerId(null);
    },
    [project, selectedLayerId, commitProject]
  );

  const handleAlignLayer = useCallback(
    (id: string, edge: 'left' | 'center-h' | 'right' | 'top' | 'center-v' | 'bottom') => {
      const layer = project.layers.find((l) => l.id === id);
      if (!layer) return;
      const patch: Partial<Layer> = {};
      if (edge === 'left') patch.x = 0;
      else if (edge === 'center-h') patch.x = Math.round((project.width - layer.width) / 2);
      else if (edge === 'right') patch.x = project.width - layer.width;
      else if (edge === 'top') patch.y = 0;
      else if (edge === 'center-v') patch.y = Math.round((project.height - layer.height) / 2);
      else if (edge === 'bottom') patch.y = project.height - layer.height;
      updateLayer(id, patch, true);
    },
    [project, updateLayer]
  );

  const handleLoadTemplate = useCallback((tpl: PatternProject) => {
    const cloned = cloneProject(tpl);
    setProject(cloned);
    lastCommittedRef.current = cloneProject(cloned);
    setHistory({ past: [], future: [] });
    setSelectedLayerId(null);
    setActiveView('editor');
  }, []);

  const handleCreateBlank = useCallback(() => {
    const blank: PatternProject = {
      id: createId('pat'),
      name: 'Nuevo patrón',
      category: 'Personalizados',
      width: 1200,
      height: 1500,
      updatedAt: Date.now(),
      isCustom: true,
      background: {
        type: 'color',
        color: '#FFFFFF',
        imageSrc: '',
        mode: 'cover',
        scale: 1,
        offsetX: 0,
        offsetY: 0,
        rotation: 0,
        opacity: 1,
        filters: { ...DEFAULT_FILTERS },
      },
      layers: [],
    };
    handleLoadTemplate(blank);
  }, [handleLoadTemplate]);

  const handleFitZoom = useCallback(
    (containerW: number, containerH: number) => {
      const pad = 88;
      const z = Math.min((containerW - pad) / project.width, (containerH - pad) / project.height, 1);
      setZoom(Math.max(0.12, Math.round(z * 100) / 100));
    },
    [project.width, project.height]
  );

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT');
      if (isInput || activeView !== 'editor') return;

      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if (mod && e.key.toLowerCase() === 'd' && selectedLayerId) {
        e.preventDefault();
        handleDuplicateLayer(selectedLayerId);
      } else if (mod && e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleSavePattern();
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && selectedLayerId) {
        const layer = project.layers.find((l) => l.id === selectedLayerId);
        if (layer && !layer.locked) {
          e.preventDefault();
          handleDeleteLayer(selectedLayerId);
        }
      } else if (selectedLayerId && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        const layer = project.layers.find((l) => l.id === selectedLayerId);
        if (!layer || layer.locked) return;
        e.preventDefault();
        const step = e.shiftKey ? 10 : 1;
        const patch: Partial<Layer> = {};
        if (e.key === 'ArrowLeft') patch.x = layer.x - step;
        if (e.key === 'ArrowRight') patch.x = layer.x + step;
        if (e.key === 'ArrowUp') patch.y = layer.y - step;
        if (e.key === 'ArrowDown') patch.y = layer.y + step;
        updateLayer(layer.id, patch, true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeView, selectedLayerId, project.layers, handleUndo, handleRedo, handleDuplicateLayer, handleDeleteLayer, handleSavePattern, updateLayer]);

  return (
    <div className="h-screen flex flex-col bg-[#F4F5F7] overflow-hidden">
      <TopBar
        activeView={activeView}
        rightMode={rightMode}
        onSelectView={(v) => {
          setActiveView(v);
          if (v === 'editor' && rightMode === 'quick') setRightMode('inspector');
        }}
        onSelectQuickFill={() => {
          setActiveView('editor');
          setRightMode('quick');
        }}
        onOpenExport={() => setExportOpen(true)}
      />

      {activeView === 'library' ? (
        <LibraryView
          savedPatterns={savedPatterns}
          starterTemplates={starterTemplates}
          onOpenPattern={handleLoadTemplate}
          onDuplicatePattern={async (p) => {
            const dup = cloneProject(p, {
              id: createId('pat'),
              name: `${p.name} (copia)`,
              isCustom: true,
              updatedAt: Date.now(),
            });
            await savePatternToDB(dup).catch(() => {});
            setSavedPatterns((prev) => [dup, ...prev]);
            showToast('Patrón duplicado');
          }}
          onDeleteSavedPattern={async (id) => {
            await deletePatternFromDB(id).catch(() => {});
            setSavedPatterns((prev) => prev.filter((p) => p.id !== id));
            showToast('Patrón eliminado');
          }}
          onCreateBlank={handleCreateBlank}
          onUploadNewPatternImage={handleUploadNewPatternFromLibrary}
          onImportJson={handleImportTemplateJson}
        />
      ) : (
        <div className="flex-1 flex flex-col min-h-0">
          {/* Compact contextual studio toolbar */}
          <div className="h-11 shrink-0 bg-white border-b border-slate-200 px-4 flex items-center justify-between gap-4 overflow-x-auto">
            <div className="flex items-center gap-3 min-w-0 shrink-0">
              <span className="text-xs font-semibold text-slate-800 truncate max-w-[180px]">
                {project.name}
              </span>
              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">/</span>
              <span className="text-[11px] font-mono tabular-nums text-slate-500 hidden sm:inline whitespace-nowrap">
                {project.width} × {project.height} px
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                title="Deshacer (Ctrl+Z)"
                disabled={history.past.length === 0}
                onClick={handleUndo}
                className="p-1.5 rounded-md text-slate-600 hover:bg-slate-100 disabled:opacity-30 cursor-pointer disabled:cursor-default"
              >
                <Undo2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                title="Rehacer (Ctrl+Shift+Z)"
                disabled={history.future.length === 0}
                onClick={handleRedo}
                className="p-1.5 rounded-md text-slate-600 hover:bg-slate-100 disabled:opacity-30 cursor-pointer disabled:cursor-default"
              >
                <Redo2 className="w-3.5 h-3.5" />
              </button>
              <div className="w-px h-4 bg-slate-200 mx-1" />
              <button
                type="button"
                title="Mostrar u ocultar cuadrícula de guía"
                onClick={() => setShowGrid((g) => !g)}
                className={`p-1.5 rounded-md cursor-pointer ${
                  showGrid ? 'bg-[#2555E6]/10 text-[#2555E6]' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Grid3x3 className="w-3.5 h-3.5" />
              </button>
              <div className="flex items-center gap-0.5 ml-1">
                <button
                  type="button"
                  title="Alejar"
                  onClick={() => setZoom((z) => Math.max(0.12, Math.round((z - 0.1) * 100) / 100))}
                  className="p-1.5 rounded-md text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="text-[11px] font-mono tabular-nums text-slate-700 w-11 text-center">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  title="Acercar"
                  onClick={() => setZoom((z) => Math.min(2.2, Math.round((z + 0.1) * 100) / 100))}
                  className="p-1.5 rounded-md text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  title="Ajustar al espacio"
                  onClick={() => {
                    const container = document.querySelector('.studio-canvas-bg');
                    if (container) handleFitZoom(container.clientWidth, container.clientHeight);
                  }}
                  className="p-1.5 rounded-md text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => quickUploadRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 border border-slate-200 rounded-md cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5" />
                Subir patrón
              </button>
              <button
                type="button"
                onClick={handleSavePattern}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 border border-slate-200 rounded-md cursor-pointer whitespace-nowrap"
              >
                <Save className="w-3.5 h-3.5" />
                Guardar
              </button>
              <input
                ref={quickUploadRef}
                type="file"
                accept="image/*,.json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    if (file.name.endsWith('.json')) handleImportTemplateJson(file);
                    else handleUploadFile(file, 'pattern-bg');
                  }
                  e.target.value = '';
                }}
              />
            </div>
          </div>

          {/* 3-pane studio workspace */}
          <div className="flex-1 flex min-h-0 overflow-hidden">
            <LeftSidebar
              activeTab={leftTab}
              onTabChange={setLeftTab}
              project={project}
              selectedLayerId={selectedLayerId}
              onSelectLayer={(id) => setSelectedLayerId(id)}
              onAddText={handleAddText}
              onAddImageSlot={handleAddImageSlot}
              onAddShape={handleAddShape}
              onMoveLayer={handleMoveLayer}
              onToggleLayerVisibility={(id) => {
                const l = project.layers.find((item) => item.id === id);
                if (l) updateLayer(id, { visible: !l.visible }, true);
              }}
              onToggleLayerLock={(id) => {
                const l = project.layers.find((item) => item.id === id);
                if (l) updateLayer(id, { locked: !l.locked }, true);
              }}
              onDuplicateLayer={handleDuplicateLayer}
              onDeleteLayer={handleDeleteLayer}
              assets={assets}
              onUploadFile={handleUploadFile}
              onImportTemplateJson={handleImportTemplateJson}
              onUseAssetAsLayer={(asset) => {
                const maxW = Math.round(project.width * 0.5);
                const r = asset.width / Math.max(1, asset.height);
                const w = Math.min(maxW, asset.width);
                const h = Math.round(w / r);
                const newLayer: ImageLayer = {
                  id: createId('img'),
                  name: asset.name,
                  type: 'image',
                  x: Math.round((project.width - w) / 2),
                  y: Math.round((project.height - h) / 2),
                  width: w,
                  height: h,
                  rotation: 0,
                  opacity: 1,
                  visible: true,
                  locked: false,
                  quickEditable: true,
                  src: asset.src,
                  fit: 'cover',
                  maskShape: 'rect',
                  borderRadius: 0,
                  borderWidth: 0,
                  borderColor: '#FFFFFF',
                  shadowEnabled: false,
                  shadowColor: 'rgba(0,0,0,0.16)',
                  shadowBlur: 18,
                  shadowOffsetY: 8,
                  cropZoom: 1,
                  cropOffsetX: 0,
                  cropOffsetY: 0,
                  flipX: false,
                  flipY: false,
                  filters: { ...DEFAULT_FILTERS },
                };
                const next = { ...project, layers: [...project.layers, newLayer], updatedAt: Date.now() };
                setProject(next);
                commitProject(next);
                setSelectedLayerId(newLayer.id);
              }}
              onUseAssetAsBackground={(asset) => {
                updateBackground(
                  { type: 'image', imageSrc: asset.src, mode: 'cover', scale: 1 },
                  true
                );
                showToast('Fondo actualizado');
              }}
              onReplaceSelectedImage={(src) => {
                if (selectedLayer?.type === 'image') {
                  updateLayer(selectedLayer.id, { src, cropZoom: 1, cropOffsetX: 0, cropOffsetY: 0 }, true);
                  showToast('Imagen reemplazada');
                }
              }}
              onDeleteAsset={async (id) => {
                await deleteAssetFromDB(id).catch(() => {});
                setAssets((prev) => prev.filter((a) => a.id !== id));
              }}
              starterTemplates={starterTemplates}
              savedPatterns={savedPatterns}
              onLoadTemplate={handleLoadTemplate}
            />

            <CanvasStage
              project={project}
              zoom={zoom}
              selectedLayerId={selectedLayerId}
              onSelectLayer={(id) => {
                setSelectedLayerId(id);
                if (id && rightMode === 'quick') setRightMode('inspector');
              }}
              onUpdateLayer={updateLayer}
              onDropImageOnSlot={handleReplaceImageFile}
              onDropImageOnCanvas={handleDropImageOnCanvas}
              onFitZoom={handleFitZoom}
              showGrid={showGrid}
            />

            <RightInspector
              mode={rightMode}
              onModeChange={setRightMode}
              project={project}
              selectedLayer={selectedLayer}
              onSelectLayer={setSelectedLayerId}
              onUpdateProject={updateProject}
              onUpdateBackground={updateBackground}
              onUpdateLayer={updateLayer}
              onReplaceImageFile={handleReplaceImageFile}
              onUploadBgFile={handleUploadBgFile}
              onAlignLayer={handleAlignLayer}
            />
          </div>
        </div>
      )}

      <ExportModal
        open={exportOpen}
        project={project}
        onClose={() => setExportOpen(false)}
        onExportSuccess={showToast}
      />

      {toast && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-lg bg-slate-900 text-white text-xs font-medium shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
