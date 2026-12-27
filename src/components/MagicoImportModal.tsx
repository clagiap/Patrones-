import React, { useRef, useState } from 'react';
import { FileText, Folder, Image as ImageIcon, Loader2, Upload, X } from 'lucide-react';
import { readImageFile } from '../utils/files';
import { extractPdfData } from '../utils/parsePatternText';

interface MagicoImportModalProps {
  open: boolean;
  folders: string[];
  initialFolder: string;
  onClose: () => void;
  onImportTextPattern: (payload: {
    rawText: string;
    title: string;
    folder: string;
    heroImage?: string;
    diagramImage?: string;
  }) => void;
  onImportJsonFile: (file: File) => void;
}

export const MagicoImportModal: React.FC<MagicoImportModalProps> = ({
  open,
  folders,
  initialFolder,
  onClose,
  onImportTextPattern,
  onImportJsonFile,
}) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const photoRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState('');
  const [folder, setFolder] = useState(initialFolder || folders[0] || 'Amigurumi');
  const [rawText, setRawText] = useState('');
  const [photoSrc, setPhotoSrc] = useState('');
  const [diagramSrc, setDiagramSrc] = useState('');
  const [attachPdfPreview, setAttachPdfPreview] = useState(false);
  const [pdfPreviewSrc, setPdfPreviewSrc] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(false);

  React.useEffect(() => {
    if (open) {
      setFolder(initialFolder !== 'all' ? initialFolder : folders[0] || 'Amigurumi');
    }
  }, [open, initialFolder, folders]);

  if (!open) return null;

  const resetAndClose = () => {
    setTitle('');
    setRawText('');
    setPhotoSrc('');
    setDiagramSrc('');
    setPdfPreviewSrc('');
    setAttachPdfPreview(false);
    setStatusMsg(null);
    setLoading(false);
    onClose();
  };

  const handleFile = async (file: File) => {
    const lower = file.name.toLowerCase();
    const baseName = file.name.replace(/\.[^.]+$/, '');
    setStatusMsg(null);

    if (lower.endsWith('.json')) {
      onImportJsonFile(file);
      resetAndClose();
      return;
    }

    if (file.type.startsWith('image/')) {
      try {
        const res = await readImageFile(file);
        setDiagramSrc(res.src);
        if (!title) setTitle(res.name);
        setStatusMsg('Imagen cargada. Ahora puedes pegar o escribir el texto del patrón abajo.');
      } catch (err) {
        setStatusMsg(err instanceof Error ? err.message : 'No se pudo leer la imagen.');
      }
      return;
    }

    if (lower.endsWith('.pdf') || file.type === 'application/pdf') {
      setLoading(true);
      try {
        const extracted = await extractPdfData(file);
        if (!title) setTitle(baseName);
        if (extracted.text.trim()) {
          setRawText(extracted.text);
          setStatusMsg(
            `Se extrajo el texto de ${extracted.pageCount} página${extracted.pageCount === 1 ? '' : 's'}. Revísalo y pulsa «Cargar y modificar».`
          );
        } else {
          setStatusMsg(
            'Este PDF parece ser una imagen escaneada sin texto seleccionable. Adjuntamos la primera página como lámina para que edites sus colores y textos.'
          );
          if (extracted.previewImage) {
            setDiagramSrc(extracted.previewImage);
          }
        }
        if (extracted.previewImage) {
          setPdfPreviewSrc(extracted.previewImage);
        }
      } catch {
        setStatusMsg('No se pudo leer el PDF. Prueba a copiar y pegar el texto abajo.');
      } finally {
        setLoading(false);
      }
      return;
    }

    if (lower.endsWith('.txt') || lower.endsWith('.md') || file.type.startsWith('text/')) {
      try {
        const text = await file.text();
        setRawText(text);
        if (!title) setTitle(baseName);
        setStatusMsg('Archivo de texto cargado. Revísalo si quieres y pulsa «Cargar y modificar».');
      } catch {
        setStatusMsg('No se pudo abrir el archivo de texto.');
      }
      return;
    }

    setStatusMsg('Formato no compatible. Usa PDF, TXT, MD, imagen o JSON.');
  };

  const handlePhotoPick = async (file: File) => {
    try {
      const res = await readImageFile(file);
      setPhotoSrc(res.src);
    } catch {
      setStatusMsg('No se pudo cargar la foto.');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rawText.trim() && !diagramSrc && !photoSrc) {
      setStatusMsg('Sube un archivo (PDF, texto o imagen) o pega el texto de tu patrón.');
      return;
    }
    const finalDiagram = diagramSrc || (attachPdfPreview ? pdfPreviewSrc : '');
    onImportTextPattern({
      rawText,
      title: title.trim(),
      folder,
      heroImage: photoSrc || undefined,
      diagramImage: finalDiagram || undefined,
    });
    resetAndClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#2C2420]/45 backdrop-blur-xs flex items-center justify-center p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Subir patrón y sus textos"
        className="w-full max-w-2xl bg-white rounded-2xl border border-[#E8E1D7] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="px-6 py-4 border-b border-[#E8E1D7] flex items-center justify-between">
          <div>
            <h2
              className="text-xl font-bold text-[#2C2420]"
              style={{ fontFamily: '"Lora", Georgia, serif' }}
            >
              Subir patrón y textos
            </h2>
            <p className="text-xs text-[#6E5F55] mt-0.5">
              Sube un PDF, archivo de texto o imagen, o pega el patrón para modificarlo fácilmente.
            </p>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Cerrar"
            className="p-2 text-[#7D6E63] hover:text-[#2C2420] hover:bg-[#FAF7F2] rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto studio-scroll p-6 space-y-4">
          {/* Drop zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              const f = e.dataTransfer.files?.[0];
              if (f) handleFile(f);
            }}
            className={`rounded-xl border-2 border-dashed p-5 text-center transition-colors ${
              dragging ? 'border-[#527360] bg-[#F4F7F4]' : 'border-[#DDD4C8] bg-[#FAF7F2]'
            }`}
          >
            <input
              ref={fileRef}
              type="file"
              accept=".pdf,.txt,.md,.json,image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFile(f);
                e.target.value = '';
              }}
            />
            {loading ? (
              <div className="flex items-center justify-center gap-2 py-2 text-xs font-medium text-[#527360]">
                <Loader2 className="w-4 h-4 animate-spin" />
                Leyendo texto del PDF…
              </div>
            ) : (
              <div className="space-y-2">
                <Upload className="w-5 h-5 mx-auto text-[#7D6E63]" />
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="px-3.5 py-2 text-xs font-semibold text-white bg-[#2C2420] hover:bg-[#3D322D] rounded-lg cursor-pointer"
                  >
                    Elegir archivo
                  </button>
                  <span className="text-xs text-[#7D6E63]">
                    o arrastra aquí un PDF, TXT, imagen o .json
                  </span>
                </div>
              </div>
            )}
          </div>

          {statusMsg && (
            <div className="px-3.5 py-2.5 rounded-lg bg-[#F4F7F4] border border-[#D4E0D8] text-xs text-[#314A3B]">
              {statusMsg}
            </div>
          )}

          {pdfPreviewSrc && !diagramSrc && (
            <label className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-[#FAF7F2] border border-[#E8E1D7] text-xs text-[#4A3F38] cursor-pointer">
              <input
                type="checkbox"
                checked={attachPdfPreview}
                onChange={(e) => setAttachPdfPreview(e.target.checked)}
                className="w-3.5 h-3.5 accent-[#527360]"
              />
              Incluir también la primera página del PDF como imagen de referencia
            </label>
          )}

          {/* Title & folder */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#5C4F46]">Nombre del patrón</span>
              <input
                type="text"
                placeholder="Se detecta del texto si lo dejas vacío"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[#FAF7F2] border border-[#E8E1D7] rounded-lg focus:outline-none focus:bg-white focus:border-[#527360]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#5C4F46] inline-flex items-center gap-1.5">
                <Folder className="w-3.5 h-3.5 text-[#8A7B70]" />
                Guardar en carpeta
              </span>
              <select
                value={folder}
                onChange={(e) => setFolder(e.target.value)}
                className="w-full px-3 py-2 text-xs font-medium text-[#2C2420] bg-[#FAF7F2] border border-[#E8E1D7] rounded-lg focus:outline-none focus:bg-white focus:border-[#527360] cursor-pointer"
              >
                {folders.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* Textarea to paste or edit extracted text */}
          <label className="block space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#5C4F46] inline-flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-[#8A7B70]" />
                Texto del patrón (materiales, abreviaturas y vueltas)
              </span>
              {rawText && (
                <button
                  type="button"
                  onClick={() => setRawText('')}
                  className="text-[11px] text-[#7D6E63] hover:text-[#2C2420] cursor-pointer"
                >
                  Limpiar
                </button>
              )}
            </div>
            <textarea
              rows={9}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder={`Ejemplo:\nBolso de rafia\n\nMateriales\n- Rafia beige 200 g\n- Ganchillo 4 mm\n\nAbreviaturas\npb: punto bajo\naum: aumento\n\nBase\nVta 1: 6 pb en un am (6)\nVta 2: 6 aum (12)\n\nNotas\nTejer apretado para que mantenga forma.`}
              className="w-full px-3.5 py-2.5 text-xs leading-relaxed bg-[#FAF7F2] border border-[#E8E1D7] rounded-xl focus:outline-none focus:bg-white focus:border-[#527360] font-mono"
            />
          </label>

          {/* Optional photo attachment */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => photoRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#4A3F38] bg-white border border-[#E8E1D7] rounded-lg hover:bg-[#FAF7F2] cursor-pointer"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                {photoSrc ? 'Cambiar foto' : 'Añadir foto (opcional)'}
              </button>
              {photoSrc && (
                <button
                  type="button"
                  onClick={() => setPhotoSrc('')}
                  className="text-xs text-[#A45050] hover:underline cursor-pointer"
                >
                  Quitar foto
                </button>
              )}
              {diagramSrc && (
                <span className="text-[11px] text-[#527360] font-medium">
                  Lámina adjunta
                </span>
              )}
            </div>
            <input
              ref={photoRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handlePhotoPick(f);
                e.target.value = '';
              }}
            />

            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={resetAndClose}
                className="px-4 py-2 text-xs font-medium text-[#6E5F55] border border-[#E8E1D7] rounded-lg hover:bg-[#FAF7F2] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2 text-xs font-semibold text-white bg-[#527360] hover:opacity-90 disabled:opacity-50 rounded-lg cursor-pointer"
              >
                Cargar y modificar
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
