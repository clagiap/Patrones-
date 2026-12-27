import React, { useEffect, useRef, useState } from 'react';
import { ImagePlus, RotateCw } from 'lucide-react';
import {
  CanvasBackground,
  ImageLayer,
  Layer,
  PatternProject,
  ShapeLayer,
  TextLayer,
} from '../types/pattern';
import { buildFilterString, getMaskClipPath } from '../utils/files';

interface CanvasStageProps {
  project: PatternProject;
  zoom: number;
  selectedLayerId: string | null;
  onSelectLayer: (id: string | null) => void;
  onUpdateLayer: (id: string, patch: Partial<Layer>, commit?: boolean) => void;
  onDropImageOnSlot: (layerId: string, file: File) => void;
  onDropImageOnCanvas: (file: File) => void;
  onFitZoom: (containerW: number, containerH: number) => void;
  showGrid: boolean;
}

type HandleDir = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w';

interface DragState {
  kind: 'move' | 'resize' | 'rotate';
  layerId: string;
  handle?: HandleDir;
  startX: number;
  startY: number;
  origX: number;
  origY: number;
  origW: number;
  origH: number;
  origRot: number;
  centerX: number;
  centerY: number;
}

export const CanvasStage: React.FC<CanvasStageProps> = ({
  project,
  zoom,
  selectedLayerId,
  onSelectLayer,
  onUpdateLayer,
  onDropImageOnSlot,
  onDropImageOnCanvas,
  onFitZoom,
  showGrid,
}) => {
  const viewportRef = useRef<HTMLDivElement>(null);
  const artboardRef = useRef<HTMLDivElement>(null);
  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const [guides, setGuides] = useState<{ v: number | null; h: number | null }>({ v: null, h: null });
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const dragRef = useRef<DragState | null>(null);
  const latestProjectRef = useRef(project);
  latestProjectRef.current = project;

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const fit = () => onFitZoom(el.clientWidth, el.clientHeight);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project.width, project.height]);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const d = dragRef.current;
      if (!d) return;
      const dx = (e.clientX - d.startX) / zoom;
      const dy = (e.clientY - d.startY) / zoom;
      const proj = latestProjectRef.current;

      if (d.kind === 'move') {
        let nextX = d.origX + dx;
        let nextY = d.origY + dy;
        const snapThresh = 8 / zoom;
        let guideV: number | null = null;
        let guideH: number | null = null;

        const cx = nextX + d.origW / 2;
        const cy = nextY + d.origH / 2;
        if (Math.abs(cx - proj.width / 2) < snapThresh) {
          nextX = proj.width / 2 - d.origW / 2;
          guideV = proj.width / 2;
        } else if (Math.abs(nextX) < snapThresh) {
          nextX = 0;
          guideV = 0;
        } else if (Math.abs(nextX + d.origW - proj.width) < snapThresh) {
          nextX = proj.width - d.origW;
          guideV = proj.width;
        }

        if (Math.abs(cy - proj.height / 2) < snapThresh) {
          nextY = proj.height / 2 - d.origH / 2;
          guideH = proj.height / 2;
        } else if (Math.abs(nextY) < snapThresh) {
          nextY = 0;
          guideH = 0;
        } else if (Math.abs(nextY + d.origH - proj.height) < snapThresh) {
          nextY = proj.height - d.origH;
          guideH = proj.height;
        }

        setGuides({ v: guideV, h: guideH });
        onUpdateLayer(d.layerId, { x: Math.round(nextX), y: Math.round(nextY) }, false);
      } else if (d.kind === 'resize' && d.handle) {
        const minSize = 24;
        let x = d.origX;
        let y = d.origY;
        let w = d.origW;
        let h = d.origH;

        const keepRatio =
          e.shiftKey ||
          (proj.layers.find((l) => l.id === d.layerId)?.type === 'image' &&
            (d.handle === 'nw' || d.handle === 'ne' || d.handle === 'se' || d.handle === 'sw'));
        const aspect = d.origW / Math.max(1, d.origH);

        if (d.handle.includes('e')) w = Math.max(minSize, d.origW + dx);
        if (d.handle.includes('s')) h = Math.max(minSize, d.origH + dy);
        if (d.handle.includes('w')) {
          const nw = Math.max(minSize, d.origW - dx);
          x = d.origX + (d.origW - nw);
          w = nw;
        }
        if (d.handle.includes('n')) {
          const nh = Math.max(minSize, d.origH - dy);
          y = d.origY + (d.origH - nh);
          h = nh;
        }

        if (keepRatio) {
          const targetH = Math.max(minSize, w / aspect);
          if (d.handle.includes('n')) {
            y = d.origY + (d.origH - targetH);
          }
          h = targetH;
        }

        onUpdateLayer(
          d.layerId,
          { x: Math.round(x), y: Math.round(y), width: Math.round(w), height: Math.round(h) },
          false
        );
      } else if (d.kind === 'rotate') {
        const angleRad = Math.atan2(e.clientY - d.centerY, e.clientX - d.centerX);
        let deg = Math.round((angleRad * 180) / Math.PI + 90);
        if (e.shiftKey) deg = Math.round(deg / 15) * 15;
        onUpdateLayer(d.layerId, { rotation: deg }, false);
      }
    };

    const onPointerUp = () => {
      const d = dragRef.current;
      if (!d) return;
      dragRef.current = null;
      setGuides({ v: null, h: null });
      const current = latestProjectRef.current.layers.find((l) => l.id === d.layerId);
      if (current) {
        onUpdateLayer(
          d.layerId,
          {
            x: current.x,
            y: current.y,
            width: current.width,
            height: current.height,
            rotation: current.rotation,
          },
          true
        );
      }
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [zoom, onUpdateLayer]);

  const startMove = (e: React.PointerEvent, layer: Layer) => {
    if (layer.locked || editingTextId === layer.id) return;
    e.stopPropagation();
    onSelectLayer(layer.id);
    dragRef.current = {
      kind: 'move',
      layerId: layer.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: layer.x,
      origY: layer.y,
      origW: layer.width,
      origH: layer.height,
      origRot: layer.rotation,
      centerX: 0,
      centerY: 0,
    };
  };

  const startResize = (e: React.PointerEvent, layer: Layer, handle: HandleDir) => {
    e.stopPropagation();
    dragRef.current = {
      kind: 'resize',
      layerId: layer.id,
      handle,
      startX: e.clientX,
      startY: e.clientY,
      origX: layer.x,
      origY: layer.y,
      origW: layer.width,
      origH: layer.height,
      origRot: layer.rotation,
      centerX: 0,
      centerY: 0,
    };
  };

  const startRotate = (e: React.PointerEvent, layer: Layer) => {
    e.stopPropagation();
    const board = artboardRef.current?.getBoundingClientRect();
    if (!board) return;
    dragRef.current = {
      kind: 'rotate',
      layerId: layer.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: layer.x,
      origY: layer.y,
      origW: layer.width,
      origH: layer.height,
      origRot: layer.rotation,
      centerX: board.left + (layer.x + layer.width / 2) * zoom,
      centerY: board.top + (layer.y + layer.height / 2) * zoom,
    };
  };

  const renderBackground = (bg: CanvasBackground) => {
    if (bg.type === 'transparent') {
      return <div className="absolute inset-0 transparency-grid pointer-events-none" />;
    }

    const filter = buildFilterString(bg.filters);

    return (
      <div
        className="absolute inset-0 overflow-hidden pointer-events-none"
        style={{ backgroundColor: bg.color || '#FFFFFF' }}
      >
        {bg.type === 'image' && bg.imageSrc && (
          <img
            src={bg.imageSrc}
            alt="Patrón de fondo"
            referrerPolicy="no-referrer"
            className="w-full h-full select-none"
            style={{
              objectFit: bg.mode === 'stretch' ? 'fill' : bg.mode === 'contain' ? 'contain' : 'cover',
              opacity: bg.opacity,
              filter,
              transform: `translate(${bg.offsetX}%, ${bg.offsetY}%) scale(${bg.scale || 1}) rotate(${bg.rotation}deg)`,
            }}
          />
        )}
      </div>
    );
  };

  const renderImageLayerContent = (layer: ImageLayer) => {
    const clipPath = getMaskClipPath(layer.maskShape, layer.borderRadius);
    const filter = buildFilterString(layer.filters);

    return (
      <div
        className="w-full h-full relative"
        style={{
          filter: layer.shadowEnabled
            ? `drop-shadow(0px ${layer.shadowOffsetY}px ${layer.shadowBlur}px ${layer.shadowColor})`
            : undefined,
        }}
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          const file = e.dataTransfer.files?.[0];
          if (file && file.type.startsWith('image/')) {
            onDropImageOnSlot(layer.id, file);
          }
        }}
      >
        <div
          className="w-full h-full overflow-hidden relative bg-slate-100"
          style={{
            clipPath,
            borderRadius:
              layer.maskShape === 'circle'
                ? '9999px'
                : layer.maskShape === 'arch'
                  ? '9999px 9999px 0 0'
                  : layer.maskShape === 'rounded'
                    ? `${layer.borderRadius}px`
                    : undefined,
          }}
        >
          {layer.src ? (
            <img
              src={layer.src}
              alt={layer.name}
              referrerPolicy="no-referrer"
              draggable={false}
              className="w-full h-full select-none pointer-events-none"
              style={{
                objectFit: layer.fit,
                filter,
                transform: `translate(${layer.cropOffsetX / 2}%, ${layer.cropOffsetY / 2}%) scale(${
                  (layer.cropZoom || 1) * (layer.flipX ? -1 : 1)
                }, ${(layer.cropZoom || 1) * (layer.flipY ? -1 : 1)})`,
              }}
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-slate-100 border-2 border-dashed border-slate-300 text-slate-500 p-4 text-center">
              <ImagePlus className="w-10 h-10 mb-2 text-slate-400" />
              <span className="text-lg font-medium leading-tight">
                {layer.placeholderLabel || 'Arrastra o sube una imagen'}
              </span>
            </div>
          )}

          {layer.borderWidth > 0 && (
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                border: `${layer.borderWidth}px solid ${layer.borderColor}`,
                borderRadius:
                  layer.maskShape === 'circle'
                    ? '9999px'
                    : layer.maskShape === 'arch'
                      ? '9999px 9999px 0 0'
                      : layer.maskShape === 'rounded'
                        ? `${layer.borderRadius}px`
                        : undefined,
              }}
            />
          )}
        </div>
      </div>
    );
  };

  const renderShapeLayerContent = (layer: ShapeLayer) => {
    if (layer.shape === 'line') {
      return (
        <div className="w-full h-full flex items-center pointer-events-none">
          <div
            className="w-full"
            style={{
              borderTopWidth: `${Math.max(1, layer.strokeWidth || layer.height)}px`,
              borderTopStyle: layer.strokeStyle,
              borderTopColor: layer.stroke || layer.fill,
            }}
          />
        </div>
      );
    }

    const radius =
      layer.shape === 'circle'
        ? '9999px'
        : layer.shape === 'arch'
          ? '9999px 9999px 0 0'
          : `${layer.borderRadius}px`;

    return (
      <div
        className="w-full h-full pointer-events-none"
        style={{
          backgroundColor: layer.fill === 'transparent' ? 'transparent' : layer.fill,
          opacity: layer.fill === 'transparent' ? 1 : layer.fillOpacity,
          borderRadius: radius,
          border:
            layer.strokeWidth > 0
              ? `${layer.strokeWidth}px ${layer.strokeStyle} ${layer.stroke}`
              : undefined,
        }}
      />
    );
  };

  const renderTextLayerContent = (layer: TextLayer) => {
    const isEditing = editingTextId === layer.id;

    const textStyle: React.CSSProperties = {
      fontFamily: layer.fontFamily,
      fontSize: `${layer.fontSize}px`,
      fontWeight: layer.fontWeight,
      fontStyle: layer.fontStyle,
      color: layer.color,
      textAlign: layer.align,
      lineHeight: layer.lineHeight,
      letterSpacing: `${layer.letterSpacing}px`,
      textTransform: layer.textTransform,
      WebkitTextStroke:
        layer.strokeWidth > 0 ? `${layer.strokeWidth}px ${layer.strokeColor}` : undefined,
      paintOrder: 'stroke fill',
      textShadow: layer.shadowEnabled
        ? `${layer.shadowOffsetX}px ${layer.shadowOffsetY}px ${layer.shadowBlur}px ${layer.shadowColor}`
        : undefined,
      backgroundColor: layer.backgroundEnabled ? layer.backgroundColor : 'transparent',
      padding: layer.backgroundEnabled ? `${layer.backgroundPadding}px` : undefined,
      borderRadius: layer.backgroundEnabled ? `${layer.backgroundRadius}px` : undefined,
    };

    if (isEditing) {
      return (
        <textarea
          autoFocus
          value={layer.text}
          onChange={(e) => onUpdateLayer(layer.id, { text: e.target.value }, false)}
          onBlur={() => {
            setEditingTextId(null);
            onUpdateLayer(layer.id, { text: layer.text }, true);
          }}
          onPointerDown={(e) => e.stopPropagation()}
          className="w-full h-full resize-none bg-transparent outline-none overflow-hidden"
          style={textStyle}
        />
      );
    }

    return (
      <div
        className="w-full h-full flex items-center whitespace-pre-wrap break-words select-none"
        style={{
          ...textStyle,
          justifyContent:
            layer.align === 'center' ? 'center' : layer.align === 'right' ? 'flex-end' : 'flex-start',
        }}
      >
        <span className="w-full">{layer.text || 'Doble clic para editar'}</span>
      </div>
    );
  };

  const selectedLayer = project.layers.find((l) => l.id === selectedLayerId);
  const handlePositions: { dir: HandleDir; className: string; cursor: string }[] = [
    { dir: 'nw', className: '-top-1.5 -left-1.5', cursor: 'nwse-resize' },
    { dir: 'n', className: '-top-1.5 left-1/2 -translate-x-1/2', cursor: 'ns-resize' },
    { dir: 'ne', className: '-top-1.5 -right-1.5', cursor: 'nesw-resize' },
    { dir: 'e', className: 'top-1/2 -right-1.5 -translate-y-1/2', cursor: 'ew-resize' },
    { dir: 'se', className: '-bottom-1.5 -right-1.5', cursor: 'nwse-resize' },
    { dir: 's', className: '-bottom-1.5 left-1/2 -translate-x-1/2', cursor: 'ns-resize' },
    { dir: 'sw', className: '-bottom-1.5 -left-1.5', cursor: 'nesw-resize' },
    { dir: 'w', className: 'top-1/2 -left-1.5 -translate-y-1/2', cursor: 'ew-resize' },
  ];

  return (
    <div
      ref={viewportRef}
      className="flex-1 min-w-0 min-h-0 studio-canvas-bg overflow-auto relative flex items-center justify-center p-10 studio-scroll"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) {
          onSelectLayer(null);
          setEditingTextId(null);
        }
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDraggingFile(true);
      }}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target) setIsDraggingFile(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setIsDraggingFile(false);
        const file = e.dataTransfer.files?.[0];
        if (file && file.type.startsWith('image/')) {
          onDropImageOnCanvas(file);
        }
      }}
    >
      {isDraggingFile && (
        <div className="pointer-events-none absolute inset-4 border-2 border-dashed border-[#2555E6] bg-[#2555E6]/5 rounded-xl z-40 flex items-center justify-center">
          <div className="bg-white border border-[#2555E6]/30 rounded-lg px-5 py-3 shadow-sm">
            <p className="text-sm font-semibold text-[#2555E6]">
              Suelta la imagen para añadirla o reemplazar un marco
            </p>
          </div>
        </div>
      )}

      {/* Sized outer wrapper for proper scrollbars when zoomed in */}
      <div
        className="relative shrink-0"
        style={{
          width: `${Math.round(project.width * zoom)}px`,
          height: `${Math.round(project.height * zoom)}px`,
        }}
      >
        <div
          ref={artboardRef}
          onPointerDown={() => {
            onSelectLayer(null);
            setEditingTextId(null);
          }}
          className="relative origin-top-left shadow-[0_18px_50px_rgba(15,23,42,0.12)] ring-1 ring-slate-900/8 overflow-hidden"
          style={{
            width: `${project.width}px`,
            height: `${project.height}px`,
            transform: `scale(${zoom})`,
          }}
        >
          {renderBackground(project.background)}

          {/* Optional alignment grid */}
          {showGrid && (
            <div
              className="absolute inset-0 pointer-events-none z-10"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(37,85,230,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(37,85,230,0.14) 1px, transparent 1px)',
                backgroundSize: `${Math.round(project.width / 8)}px ${Math.round(project.height / 8)}px`,
              }}
            />
          )}

          {/* Layers */}
          {project.layers.map((layer) => {
            if (!layer.visible) return null;
            return (
              <div
                key={layer.id}
                onPointerDown={(e) => startMove(e, layer)}
                onDoubleClick={(e) => {
                  if (layer.type === 'text' && !layer.locked) {
                    e.stopPropagation();
                    onSelectLayer(layer.id);
                    setEditingTextId(layer.id);
                  }
                }}
                className="absolute"
                style={{
                  left: `${layer.x}px`,
                  top: `${layer.y}px`,
                  width: `${layer.width}px`,
                  height: `${layer.height}px`,
                  opacity: layer.opacity,
                  transform: `rotate(${layer.rotation}deg)`,
                  cursor: layer.locked ? 'default' : editingTextId === layer.id ? 'text' : 'move',
                }}
              >
                {layer.type === 'text' && renderTextLayerContent(layer)}
                {layer.type === 'image' && renderImageLayerContent(layer)}
                {layer.type === 'shape' && renderShapeLayerContent(layer)}
              </div>
            );
          })}

          {/* Alignment snap guides */}
          {guides.v !== null && (
            <div
              className="absolute top-0 bottom-0 w-px bg-[#2555E6] pointer-events-none z-40"
              style={{ left: `${guides.v}px`, transform: `scaleX(${1 / zoom})` }}
            />
          )}
          {guides.h !== null && (
            <div
              className="absolute left-0 right-0 h-px bg-[#2555E6] pointer-events-none z-40"
              style={{ top: `${guides.h}px`, transform: `scaleY(${1 / zoom})` }}
            />
          )}
        </div>

        {/* Crisp screen-space selection box & handles so handles never bloat/shrink with zoom */}
        {selectedLayer && selectedLayer.visible && editingTextId !== selectedLayer.id && (
          <div
            className="absolute pointer-events-none z-30"
            style={{
              left: `${selectedLayer.x * zoom}px`,
              top: `${selectedLayer.y * zoom}px`,
              width: `${selectedLayer.width * zoom}px`,
              height: `${selectedLayer.height * zoom}px`,
              transform: `rotate(${selectedLayer.rotation}deg)`,
            }}
          >
            <div
              className={`w-full h-full border-[1.5px] ${
                selectedLayer.locked ? 'border-amber-500 border-dashed' : 'border-[#2555E6]'
              }`}
            />

            {!selectedLayer.locked && (
              <>
                {handlePositions.map(({ dir, className, cursor }) => (
                  <button
                    key={dir}
                    type="button"
                    aria-label={`Redimensionar ${dir}`}
                    onPointerDown={(e) => startResize(e, selectedLayer, dir)}
                    className={`pointer-events-auto absolute ${className} w-3 h-3 rounded-full bg-white border-2 border-[#2555E6] shadow-xs`}
                    style={{ cursor }}
                  />
                ))}

                <div className="absolute -top-7 left-1/2 -translate-x-1/2 flex flex-col items-center">
                  <button
                    type="button"
                    aria-label="Rotar elemento"
                    onPointerDown={(e) => startRotate(e, selectedLayer)}
                    className="pointer-events-auto w-5 h-5 rounded-full bg-white border border-[#2555E6] text-[#2555E6] flex items-center justify-center shadow-xs cursor-grab active:cursor-grabbing"
                  >
                    <RotateCw className="w-2.5 h-2.5" />
                  </button>
                  <div className="w-px h-2 bg-[#2555E6]" />
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
