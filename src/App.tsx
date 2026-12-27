import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download, Folder, Save, Upload } from 'lucide-react';
import {
  AppView,
  DEFAULT_FOLDERS,
  DEFAULT_IMAGE_ADJUSTMENTS,
  EditorTab,
  PatternDocument,
  PatternFolder,
} from './types/magico';
import { cloneDoc, createStarterDocuments, THEME_PALETTES, uid } from './data/magicoTemplates';
import {
  deleteDocFromDB,
  deleteFolderFromDB,
  getAllFolders,
  getAllSavedDocs,
  saveDocToDB,
  saveFolderToDB,
} from './utils/magicoStorage';
import { readImageFile } from './utils/files';
import { buildDocumentFromParsedText } from './utils/parsePatternText';
import { MagicoSidebar } from './components/MagicoSidebar';
import { MagicoPreview } from './components/MagicoPreview';
import { MagicoLibrary } from './components/MagicoLibrary';
import { MagicoExportModal } from './components/MagicoExportModal';
import { MagicoImportModal } from './components/MagicoImportModal';

export default function App() {
  const starterDocs = useMemo(() => createStarterDocuments(), []);
  const [doc, setDoc] = useState<PatternDocument>(() => cloneDoc(starterDocs[0]));
  const [savedDocs, setSavedDocs] = useState<PatternDocument[]>([]);
  const [customFolders, setCustomFolders] = useState<PatternFolder[]>([]);
  const [selectedFolder, setSelectedFolder] = useState<string>('all');
  const [view, setView] = useState<AppView>('editor');
  const [activeTab, setActiveTab] = useState<EditorTab>('colors');
  const [exportOpen, setExportOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastRef = useRef<number | null>(null);

  const allFolders = useMemo(() => {
    const names = new Set<string>(DEFAULT_FOLDERS);
    customFolders.forEach((f) => {
      if (f.name.trim()) names.add(f.name.trim());
    });
    return Array.from(names);
  }, [customFolders]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastRef.current) window.clearTimeout(toastRef.current);
    toastRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  useEffect(() => {
    getAllSavedDocs().then(setSavedDocs);
    getAllFolders().then(setCustomFolders);
  }, []);

  const patchDoc = useCallback((patch: Partial<PatternDocument>) => {
    setDoc((prev) => ({ ...prev, ...patch, updatedAt: Date.now() }));
  }, []);

  const handleUploadHero = useCallback(
    async (file: File) => {
      try {
        const res = await readImageFile(file);
        patchDoc({
          heroImage: res.src,
          show: { ...doc.show, heroImage: true },
        });
        showToast('Foto principal actualizada');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'No se pudo cargar la foto');
      }
    },
    [doc.show, patchDoc, showToast]
  );

  const handleUploadDiagram = useCallback(
    async (file: File) => {
      try {
        const res = await readImageFile(file);
        patchDoc({
          diagramImage: res.src,
          show: { ...doc.show, diagram: true },
        });
        setActiveTab('images');
        showToast('Patrón cargado. Ya puedes ajustar sus colores y textos.');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'No se pudo cargar el patrón');
      }
    },
    [doc.show, patchDoc, showToast]
  );

  const handleUploadNewPattern = useCallback(
    async (file: File) => {
      try {
        const res = await readImageFile(file);
        const targetFolder = selectedFolder !== 'all' ? selectedFolder : 'Amigurumi';
        const fresh: PatternDocument = {
          id: uid('doc'),
          title: res.name || 'Mi patrón subido',
          subtitle: 'Colores y textos adaptados a tu gusto',
          author: 'Tu Taller',
          category: targetFolder,
          specs: { size: 'A medida', difficulty: 'Fácil', duration: '—', hook: '—' },
          theme: { ...THEME_PALETTES[0] },
          fontStyle: 'editorial',
          fontSize: 'normal',
          layout: 'pattern-focus',
          show: {
            heroImage: false,
            specs: true,
            materials: true,
            abbreviations: false,
            instructions: true,
            diagram: true,
            notes: true,
            footer: true,
          },
          heroImage: '',
          heroCaption: '',
          heroAdjustments: { ...DEFAULT_IMAGE_ADJUSTMENTS },
          diagramImage: res.src,
          diagramTitle: 'Patrón principal',
          diagramCaption: 'Usa «Imágenes» para cambiar cualquier color o tono de esta lámina.',
          diagramAdjustments: { ...DEFAULT_IMAGE_ADJUSTMENTS },
          materials: [
            { id: uid('m'), name: 'Color principal', detail: 'Cantidad', color: '#527360' },
            { id: uid('m'), name: 'Color secundario', detail: 'Detalles', color: '#C8A97E' },
          ],
          abbreviations: [],
          sections: [
            {
              id: uid('s'),
              title: 'Indicaciones',
              note: 'Adapta cada línea libremente',
              rows: [
                { id: uid('r'), round: 'Paso 1', instruction: 'Añade aquí tus cambios o instrucciones.', stitches: '—' },
              ],
            },
          ],
          notes: 'Puedes modificar los colores de la ficha y del patrón subido en tiempo real.',
          footerText: 'Adaptado con Moldia',
          updatedAt: Date.now(),
          isCustom: true,
        };
        setDoc(fresh);
        setView('editor');
        setActiveTab('images');
        showToast('Patrón subido listo para editar colores y textos');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'No se pudo abrir la imagen');
      }
    },
    [selectedFolder, showToast]
  );

  const handleImportJson = useCallback(
    async (file: File) => {
      try {
        const text = await file.text();
        const parsed = JSON.parse(text) as PatternDocument;
        if (!parsed || !parsed.title || !parsed.theme) {
          throw new Error('El archivo no es un patrón válido.');
        }
        const imported = cloneDoc(parsed, { id: uid('doc'), isCustom: true, updatedAt: Date.now() });
        setDoc(imported);
        setView('editor');
        showToast(`Patrón "${imported.title}" importado`);
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'No se pudo importar el archivo .json');
      }
    },
    [showToast]
  );

  const handleImportTextPattern = useCallback(
    (payload: {
      rawText: string;
      title: string;
      folder: string;
      heroImage?: string;
      diagramImage?: string;
    }) => {
      const next = buildDocumentFromParsedText(payload.rawText, {
        folder: payload.folder || 'Amigurumi',
        titleOverride: payload.title,
        heroImage: payload.heroImage,
        diagramImage: payload.diagramImage,
      });
      setDoc(next);
      setView('editor');
      setActiveTab('texts');
      showToast(`Patrón «${next.title}» cargado. Ya puedes modificar todos sus textos.`);
    },
    [showToast]
  );

  const handleSave = useCallback(async () => {
    try {
      const folder = doc.category?.trim() || 'Amigurumi';
      const toSave: PatternDocument = {
        ...cloneDoc(doc),
        id: doc.isCustom ? doc.id : uid('doc'),
        category: folder,
        isCustom: true,
        updatedAt: Date.now(),
      };
      await saveDocToDB(toSave);
      setDoc(toSave);
      setSavedDocs((prev) => [toSave, ...prev.filter((d) => d.id !== toSave.id)]);
      showToast(`Guardado en la carpeta «${folder}»`);
    } catch {
      showToast('No se pudo guardar localmente');
    }
  }, [doc, showToast]);

  const handleCreateFolder = useCallback(
    async (rawName: string) => {
      const name = rawName.trim();
      if (!name) return;
      const existing = allFolders.find((f) => f.toLowerCase() === name.toLowerCase());
      if (existing) {
        setSelectedFolder(existing);
        showToast(`La carpeta «${existing}» ya existe`);
        return;
      }
      const folder: PatternFolder = {
        id: uid('folder'),
        name,
        createdAt: Date.now(),
      };
      try {
        await saveFolderToDB(folder);
        setCustomFolders((prev) => [...prev, folder]);
        setSelectedFolder(name);
        showToast(`Carpeta «${name}» creada`);
      } catch {
        showToast('No se pudo crear la carpeta');
      }
    },
    [allFolders, showToast]
  );

  const handleDeleteFolder = useCallback(
    async (folder: PatternFolder) => {
      try {
        await deleteFolderFromDB(folder.id);
        setCustomFolders((prev) => prev.filter((f) => f.id !== folder.id));
        const affected = savedDocs.filter((d) => d.category === folder.name);
        if (affected.length > 0) {
          const updated = affected.map((d) => ({
            ...d,
            category: 'Amigurumi',
            updatedAt: Date.now(),
          }));
          await Promise.all(updated.map((d) => saveDocToDB(d)));
          setSavedDocs((prev) =>
            prev.map((d) => (d.category === folder.name ? { ...d, category: 'Amigurumi' } : d))
          );
        }
        if (doc.category === folder.name) {
          setDoc((prev) => ({ ...prev, category: 'Amigurumi' }));
        }
        if (selectedFolder === folder.name) {
          setSelectedFolder('all');
        }
        showToast(`Carpeta «${folder.name}» eliminada`);
      } catch {
        showToast('No se pudo eliminar la carpeta');
      }
    },
    [doc.category, savedDocs, selectedFolder, showToast]
  );

  const handleMoveDocToFolder = useCallback(
    async (docId: string, folderName: string) => {
      const target = savedDocs.find((d) => d.id === docId);
      if (!target || target.category === folderName) return;
      const updated: PatternDocument = { ...target, category: folderName, updatedAt: Date.now() };
      try {
        await saveDocToDB(updated);
        setSavedDocs((prev) => prev.map((d) => (d.id === docId ? updated : d)));
        if (doc.id === docId) {
          setDoc((prev) => ({ ...prev, category: folderName }));
        }
        showToast(`Movido a «${folderName}»`);
      } catch {
        showToast('No se pudo mover el patrón');
      }
    },
    [doc.id, savedDocs, showToast]
  );

  const handleCreateBlank = useCallback(() => {
    const targetFolder = selectedFolder !== 'all' ? selectedFolder : 'Amigurumi';
    const template = starterDocs.find((d) => d.id === 'tpl-subir-patron') || starterDocs[0];
    const base = cloneDoc(template, {
      id: uid('doc'),
      title: 'Nuevo patrón',
      category: targetFolder,
      diagramImage: '',
      isCustom: true,
      updatedAt: Date.now(),
    });
    setDoc(base);
    setView('editor');
    setActiveTab('images');
  }, [selectedFolder, starterDocs]);

  return (
    <div className="h-screen flex flex-col bg-[#FAF7F2] text-[#2C2420] overflow-hidden">
      {/* Clean 3-zone top bar */}
      <header className="h-15 shrink-0 bg-white border-b border-[#E8E1D7] px-5 flex items-center justify-between gap-8 z-30">
        {/* Zone 1: Brand wordmark */}
        <button
          type="button"
          onClick={() => setView('editor')}
          className="text-xl font-bold tracking-tight text-[#2C2420] whitespace-nowrap shrink-0 cursor-pointer"
          style={{ fontFamily: '"Lora", Georgia, serif' }}
        >
          Moldia
        </button>

        {/* Zone 2: Minimal single-line nav links */}
        <nav className="flex items-center gap-6 text-sm font-medium text-[#7D6E63]" aria-label="Navegación principal">
          <button
            type="button"
            onClick={() => setView('editor')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              view === 'editor'
                ? 'border-[#2C2420] text-[#2C2420]'
                : 'border-transparent hover:text-[#2C2420]'
            }`}
          >
            Editor
          </button>
          <button
            type="button"
            onClick={() => setView('library')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              view === 'library'
                ? 'border-[#2C2420] text-[#2C2420]'
                : 'border-transparent hover:text-[#2C2420]'
            }`}
          >
            Mis patrones
          </button>
          <button
            type="button"
            onClick={() => setImportOpen(true)}
            className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:text-[#2C2420] transition-colors cursor-pointer"
          >
            Subir patrón
          </button>
        </nav>

        {/* Zone 3: Primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => setExportOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white rounded-lg transition-opacity hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer"
            style={{ backgroundColor: doc.theme.primary }}
          >
            <Download className="w-3.5 h-3.5" />
            Descargar PDF
          </button>
        </div>
      </header>

      {view === 'library' ? (
        <MagicoLibrary
          starterDocs={starterDocs}
          savedDocs={savedDocs}
          defaultFolders={DEFAULT_FOLDERS}
          customFolders={customFolders}
          allFolders={allFolders}
          selectedFolder={selectedFolder}
          onSelectFolder={setSelectedFolder}
          onCreateFolder={handleCreateFolder}
          onDeleteFolder={handleDeleteFolder}
          onMoveDocToFolder={handleMoveDocToFolder}
          onOpen={(selected) => {
            setDoc(cloneDoc(selected));
            setView('editor');
          }}
          onDuplicate={async (item) => {
            const dup = cloneDoc(item, {
              id: uid('doc'),
              title: `${item.title} (copia)`,
              isCustom: true,
              updatedAt: Date.now(),
            });
            await saveDocToDB(dup).catch(() => {});
            setSavedDocs((prev) => [dup, ...prev]);
            showToast(`Patrón duplicado en «${dup.category}»`);
          }}
          onDelete={async (id) => {
            await deleteDocFromDB(id).catch(() => {});
            setSavedDocs((prev) => prev.filter((d) => d.id !== id));
            showToast('Patrón eliminado');
          }}
          onUploadPatternImage={handleUploadNewPattern}
          onOpenImport={() => setImportOpen(true)}
          onImportJson={handleImportJson}
          onCreateBlank={handleCreateBlank}
        />
      ) : (
        <div className="flex-1 flex flex-col min-h-0">
          {/* Calm compact action bar above workspace */}
          <div className="h-11 shrink-0 bg-[#FAF7F2] border-b border-[#E8E1D7] px-5 flex items-center justify-between gap-4">
            <p className="text-xs text-[#6E5F55] truncate">
              <strong className="text-[#2C2420] font-semibold">{doc.title}</strong>
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <label className="hidden sm:inline-flex items-center gap-1.5 px-2 py-1 text-xs text-[#5C4F46] bg-white border border-[#E8E1D7] rounded-md">
                <Folder className="w-3.5 h-3.5 text-[#8A7B70]" />
                <select
                  aria-label="Carpeta para guardar"
                  value={doc.category || 'Amigurumi'}
                  onChange={(e) => patchDoc({ category: e.target.value })}
                  className="text-xs font-medium text-[#2C2420] bg-transparent focus:outline-none cursor-pointer pr-1"
                >
                  {(allFolders.includes(doc.category)
                    ? allFolders
                    : [doc.category || 'Amigurumi', ...allFolders]
                  ).map((folder) => (
                    <option key={folder} value={folder}>
                      {folder}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                onClick={() => setImportOpen(true)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-[#4A3F38] bg-white border border-[#E8E1D7] rounded-md hover:bg-[#F5F0E8] cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5" />
                Subir patrón
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-[#4A3F38] bg-white border border-[#E8E1D7] rounded-md hover:bg-[#F5F0E8] cursor-pointer whitespace-nowrap"
              >
                <Save className="w-3.5 h-3.5" />
                Guardar
              </button>
            </div>
          </div>

          {/* Focused 2-column Patrón Mágico studio */}
          <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
            <MagicoSidebar
              activeTab={activeTab}
              onTabChange={setActiveTab}
              doc={doc}
              folders={allFolders}
              onPatchDoc={patchDoc}
              onUploadHero={handleUploadHero}
              onUploadDiagram={handleUploadDiagram}
              onOpenImport={() => setImportOpen(true)}
            />
            <MagicoPreview
              doc={doc}
              onPatchDoc={patchDoc}
              onUploadHero={handleUploadHero}
              onUploadDiagram={handleUploadDiagram}
            />
          </div>
        </div>
      )}

      <MagicoExportModal
        open={exportOpen}
        doc={doc}
        onClose={() => setExportOpen(false)}
        onSuccess={showToast}
      />

      <MagicoImportModal
        open={importOpen}
        folders={allFolders}
        initialFolder={selectedFolder !== 'all' ? selectedFolder : doc.category || 'Amigurumi'}
        onClose={() => setImportOpen(false)}
        onImportTextPattern={handleImportTextPattern}
        onImportJsonFile={handleImportJson}
      />

      {toast && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-lg bg-[#2C2420] text-white text-xs font-medium shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
