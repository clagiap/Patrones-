import React, { useEffect, useState } from 'react';
import { Check, Download, FileJson, Loader2, X } from 'lucide-react';
import { ExportFormat, PatternProject } from '../types/pattern';
import { exportEditableTemplateJson, exportPattern, generateThumbnail } from '../utils/exportCanvas';

interface ExportModalProps {
  open: boolean;
  project: PatternProject;
  onClose: () => void;
  onExportSuccess: (message: string) => void;
}

const FORMAT_INFO: { id: ExportFormat; label: string; desc: string }[] = [
  { id: 'png', label: 'PNG', desc: 'Sin pérdida · Admite fondo transparente' },
  { id: 'jpg', label: 'JPG', desc: 'Ligero · Ideal para compartir y web' },
  { id: 'webp', label: 'WebP', desc: 'Alta nitidez con peso optimizado' },
  { id: 'pdf', label: 'PDF', desc: 'Listo para imprenta a 300 DPI' },
];

export const ExportModal: React.FC<ExportModalProps> = ({
  open,
  project,
  onClose,
  onExportSuccess,
}) => {
  const [fileName, setFileName] = useState(project.name);
  const [format, setFormat] = useState<ExportFormat>('png');
  const [scale, setScale] = useState<number>(2);
  const [quality, setQuality] = useState<number>(0.94);
  const [transparentBg, setTransparentBg] = useState(project.background.type === 'transparent');
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [isExporting, setIsExporting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setFileName(project.name);
    setTransparentBg(project.background.type === 'transparent');
    setError(null);
    setDone(false);
    let cancelled = false;
    generateThumbnail(project, 640)
      .then((url) => {
        if (!cancelled) setPreviewUrl(url);
      })
      .catch(() => {
        if (!cancelled) setPreviewUrl('');
      });
    return () => {
      cancelled = true;
    };
  }, [open, project]);

  if (!open) return null;

  const rawW = Math.round(project.width * scale);
  const rawH = Math.round(project.height * scale);
  const maxSide = Math.max(rawW, rawH);
  const willClamp = maxSide > 8192;
  const effectiveScale = willClamp ? 8192 / Math.max(project.width, project.height) : scale;
  const outW = Math.round(project.width * effectiveScale);
  const outH = Math.round(project.height * effectiveScale);
  const printCmW = ((outW / 300) * 2.54).toFixed(1);
  const printCmH = ((outH / 300) * 2.54).toFixed(1);

  const handleDownload = async () => {
    setIsExporting(true);
    setError(null);
    setDone(false);
    try {
      const result = await exportPattern(project, {
        format,
        scale,
        quality,
        transparentBg: format === 'jpg' ? false : transparentBg,
        fileName,
      });
      setDone(true);
      onExportSuccess(
        `Exportado en ${format.toUpperCase()} (${result.width} × ${result.height} px)`
      );
      setTimeout(() => {
        setDone(false);
      }, 2200);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo exportar el archivo.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-3xl overflow-hidden grid grid-cols-1 md:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Exportar patrón en alta resolución"
      >
        {/* Left preview */}
        <div className="md:col-span-5 studio-canvas-bg p-6 flex flex-col items-center justify-between gap-4 border-b md:border-b-0 md:border-r border-slate-200">
          <div className="w-full flex items-center justify-between text-xs text-slate-500">
            <span className="font-medium">Vista previa</span>
            <span className="font-mono tabular-nums">
              {outW} × {outH} px
            </span>
          </div>

          <div className="flex-1 flex items-center justify-center w-full min-h-[220px]">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Vista previa de exportación"
                className="max-h-64 max-w-full rounded shadow-md ring-1 ring-slate-900/10 bg-white"
              />
            ) : (
              <div className="w-40 h-52 rounded bg-white border border-slate-200 flex items-center justify-center">
                <Loader2 className="w-5 h-5 text-slate-400 animate-spin" />
              </div>
            )}
          </div>

          <div className="w-full text-center text-[11px] text-slate-500 tabular-nums">
            Tamaño de impresión aprox. a 300 DPI: <strong className="text-slate-700">{printCmW} × {printCmH} cm</strong>
          </div>
        </div>

        {/* Right controls */}
        <div className="md:col-span-7 p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Exportar en alta resolución</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Elige el formato y la escala final antes de descargar.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label htmlFor="export-name" className="text-xs font-semibold text-slate-600 block mb-1.5">
                Nombre del archivo
              </label>
              <input
                id="export-name"
                type="text"
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-[#2555E6]"
              />
            </div>

            <div>
              <span className="text-xs font-semibold text-slate-600 block mb-1.5">Formato</span>
              <div className="grid grid-cols-4 gap-1.5">
                {FORMAT_INFO.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFormat(f.id)}
                    className={`py-2 px-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                      format === f.id
                        ? 'bg-slate-900 border-slate-900 text-white'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-slate-500 mt-1.5">
                {FORMAT_INFO.find((f) => f.id === format)?.desc}
              </p>
            </div>

            <div>
              <span className="text-xs font-semibold text-slate-600 block mb-1.5">
                Resolución de salida
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { val: 1, label: '1×', sub: 'Estándar' },
                  { val: 2, label: '2×', sub: 'Alta HD' },
                  { val: 3, label: '3×', sub: 'Ultra HD' },
                  { val: 4, label: '4×', sub: 'Imprenta' },
                ].map((opt) => (
                  <button
                    key={opt.val}
                    type="button"
                    onClick={() => setScale(opt.val)}
                    className={`py-2 px-2 rounded-lg border transition-colors cursor-pointer text-center ${
                      scale === opt.val
                        ? 'bg-[#2555E6]/10 border-[#2555E6] text-[#1D44B8]'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="block text-xs font-bold font-mono tabular-nums">{opt.label}</span>
                    <span className="block text-[10px] opacity-80">{opt.sub}</span>
                  </button>
                ))}
              </div>
              {willClamp && (
                <p className="text-[11px] text-amber-700 mt-1.5">
                  Ajustado automáticamente al máximo seguro del navegador ({outW} × {outH} px).
                </p>
              )}
            </div>

            {(format === 'jpg' || format === 'webp' || format === 'pdf') && (
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-semibold text-slate-600">Calidad de compresión</span>
                  <span className="font-mono tabular-nums text-slate-500">
                    {Math.round(quality * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.65}
                  max={1}
                  step={0.01}
                  value={quality}
                  onChange={(e) => setQuality(parseFloat(e.target.value))}
                  className="w-full h-1.5 cursor-pointer"
                />
              </div>
            )}

            {format !== 'jpg' && (
              <label className="flex items-center justify-between text-xs text-slate-700 cursor-pointer pt-1">
                <span>Exportar con fondo transparente</span>
                <input
                  type="checkbox"
                  checked={transparentBg}
                  onChange={(e) => setTransparentBg(e.target.checked)}
                  className="w-4 h-4 accent-[#2555E6] rounded"
                />
              </label>
            )}

            {error && (
              <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                {error}
              </p>
            )}
          </div>

          <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <button
              type="button"
              onClick={() => {
                exportEditableTemplateJson(project);
                onExportSuccess('Plantilla editable descargada (.moldia.json)');
              }}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer whitespace-nowrap"
            >
              <FileJson className="w-3.5 h-3.5" />
              Guardar .json
            </button>
            <button
              type="button"
              disabled={isExporting}
              onClick={handleDownload}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
            >
              {isExporting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Renderizando en alta resolución...
                </>
              ) : done ? (
                <>
                  <Check className="w-4 h-4" />
                  Descarga lista
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  Descargar {format.toUpperCase()} ({outW} × {outH})
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
