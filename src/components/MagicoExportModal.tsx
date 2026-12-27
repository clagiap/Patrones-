import React, { useState } from 'react';
import { Check, Download, FileJson, Loader2, X } from 'lucide-react';
import { PatternDocument } from '../types/magico';
import { exportMagicoDocument, exportMagicoJson } from '../utils/exportMagico';

interface MagicoExportModalProps {
  open: boolean;
  doc: PatternDocument;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

export const MagicoExportModal: React.FC<MagicoExportModalProps> = ({
  open,
  doc,
  onClose,
  onSuccess,
}) => {
  const [format, setFormat] = useState<'pdf' | 'png' | 'jpg'>('pdf');
  const [scale, setScale] = useState<1 | 1.5 | 2>(1.5);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const pxW = Math.round(1240 * scale);
  const pxH = Math.round(1754 * scale);

  const handleExport = async () => {
    setLoading(true);
    setError(null);
    setDone(false);
    try {
      const res = await exportMagicoDocument(doc, format, scale);
      setDone(true);
      onSuccess(
        format === 'pdf'
          ? `PDF A4 descargado (${res.pages} ${res.pages === 1 ? 'página' : 'páginas'})`
          : `${format.toUpperCase()} de alta resolución descargado (${res.width} × ${res.height} px)`
      );
      setTimeout(() => setDone(false), 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo generar el archivo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#2C2420]/40 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white rounded-2xl border border-[#E8E1D7] shadow-2xl p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Descargar patrón"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              className="text-xl font-bold text-[#2C2420]"
              style={{ fontFamily: '"Lora", Georgia, serif' }}
            >
              Descargar patrón
            </h2>
            <p className="text-xs text-[#7D6E63] mt-0.5">
              Listo para imprimir en tamaño A4 o compartir en alta resolución.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="p-1.5 rounded-lg text-[#7D6E63] hover:bg-[#FAF7F2] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold text-[#5C4F46]">Formato</p>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'pdf' as const, label: 'PDF A4', sub: 'Imprimir' },
              { id: 'png' as const, label: 'PNG', sub: 'Máx. nitidez' },
              { id: 'jpg' as const, label: 'JPG', sub: 'Ligero' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFormat(f.id)}
                className={`py-2.5 px-2 rounded-xl border text-center cursor-pointer transition-colors ${
                  format === f.id
                    ? 'bg-[#2C2420] border-[#2C2420] text-white'
                    : 'bg-white border-[#E8E1D7] text-[#2C2420] hover:bg-[#FAF7F2]'
                }`}
              >
                <span className="block text-xs font-bold">{f.label}</span>
                <span className={`block text-[10px] ${format === f.id ? 'text-white/75' : 'text-[#8A7B70]'}`}>
                  {f.sub}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[#5C4F46]">Resolución</span>
            <span className="font-mono tabular-nums text-[#7D6E63]">
              {pxW} × {pxH} px
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[
              { val: 1 as const, label: 'Normal', sub: 'Rápida' },
              { val: 1.5 as const, label: 'Alta HD', sub: 'Recomendada' },
              { val: 2 as const, label: '300 DPI', sub: 'Imprenta' },
            ].map((s) => (
              <button
                key={s.val}
                type="button"
                onClick={() => setScale(s.val)}
                className={`py-2 px-2 rounded-xl border text-center cursor-pointer transition-colors ${
                  scale === s.val
                    ? 'bg-[#F4F7F4] border-[#527360] text-[#2C4236]'
                    : 'bg-white border-[#E8E1D7] text-[#4A3F38] hover:bg-[#FAF7F2]'
                }`}
              >
                <span className="block text-xs font-semibold">{s.label}</span>
                <span className="block text-[10px] opacity-75">{s.sub}</span>
              </button>
            ))}
          </div>
        </div>

        {error && (
          <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <div className="pt-3 border-t border-[#EEE8DF] flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              exportMagicoJson(doc);
              onSuccess('Copia editable guardada (.patron.json)');
            }}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-[#4A3F38] border border-[#E8E1D7] rounded-lg hover:bg-[#FAF7F2] cursor-pointer whitespace-nowrap"
          >
            <FileJson className="w-3.5 h-3.5" />
            Guardar .json
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={handleExport}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white rounded-lg cursor-pointer disabled:opacity-60 transition-opacity hover:opacity-90"
            style={{ backgroundColor: doc.theme.primary }}
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Generando...
              </>
            ) : done ? (
              <>
                <Check className="w-4 h-4" />
                ¡Descargado!
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                Descargar {format.toUpperCase()}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
