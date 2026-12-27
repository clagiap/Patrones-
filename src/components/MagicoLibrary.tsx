import React, { useRef, useState } from 'react';
import {
  Copy,
  FileJson,
  Folder,
  FolderOpen,
  FolderPlus,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { PatternDocument, PatternFolder } from '../types/magico';

interface MagicoLibraryProps {
  starterDocs: PatternDocument[];
  savedDocs: PatternDocument[];
  defaultFolders: readonly string[];
  customFolders: PatternFolder[];
  allFolders: string[];
  selectedFolder: string;
  onSelectFolder: (folder: string) => void;
  onCreateFolder: (name: string) => void;
  onDeleteFolder: (folder: PatternFolder) => void;
  onMoveDocToFolder: (docId: string, folderName: string) => void;
  onOpen: (doc: PatternDocument) => void;
  onDuplicate: (doc: PatternDocument) => void;
  onDelete: (id: string) => void;
  onUploadPatternImage: (file: File) => void;
  onOpenImport: () => void;
  onImportJson: (file: File) => void;
  onCreateBlank: () => void;
}

export const MagicoLibrary: React.FC<MagicoLibraryProps> = ({
  starterDocs,
  savedDocs,
  defaultFolders,
  customFolders,
  allFolders,
  selectedFolder,
  onSelectFolder,
  onCreateFolder,
  onDeleteFolder,
  onMoveDocToFolder,
  onOpen,
  onDuplicate,
  onDelete,
  onUploadPatternImage,
  onOpenImport,
  onImportJson,
  onCreateBlank,
}) => {
  const imgRef = useRef<HTMLInputElement>(null);
  const jsonRef = useRef<HTMLInputElement>(null);
  const [addingFolder, setAddingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  const handleSubmitFolder = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newFolderName.trim();
    if (!trimmed) return;
    onCreateFolder(trimmed);
    setNewFolderName('');
    setAddingFolder(false);
  };

  const countInFolder = (folderName: string) =>
    savedDocs.filter((d) => (d.category || 'Amigurumi') === folderName).length;

  const filteredSaved =
    selectedFolder === 'all'
      ? savedDocs
      : savedDocs.filter((d) => (d.category || 'Amigurumi') === selectedFolder);

  const filteredStarters =
    selectedFolder === 'all'
      ? starterDocs
      : starterDocs.filter((d) => d.category === selectedFolder);

  const renderCard = (doc: PatternDocument, isSaved: boolean) => {
    const thumb =
      doc.layout === 'pattern-focus'
        ? doc.diagramImage || doc.heroImage
        : doc.heroImage || doc.diagramImage;
    const isDiagram = thumb === doc.diagramImage && Boolean(doc.diagramImage);
    const currentFolder = doc.category || 'Amigurumi';
    const folderChoices = allFolders.includes(currentFolder)
      ? allFolders
      : [currentFolder, ...allFolders];

    return (
      <article
        key={doc.id}
        className="bg-white rounded-2xl border border-[#E8E1D7] overflow-hidden flex flex-col hover:border-[#C8BDB0] transition-colors"
      >
        <div className="h-2 w-full" style={{ backgroundColor: doc.theme.primary }} />
        <button
          type="button"
          onClick={() => onOpen(doc)}
          className={`h-52 overflow-hidden cursor-pointer block ${
            isDiagram ? 'bg-white p-4' : 'bg-[#FAF7F2]'
          }`}
        >
          {thumb ? (
            <img
              src={thumb}
              alt={doc.title}
              referrerPolicy="no-referrer"
              className={`w-full h-full ${isDiagram ? 'object-contain' : 'object-cover'}`}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-xs text-[#8A7B70]">
              Ficha lista para tu imagen
            </div>
          )}
        </button>
        <div className="p-4 border-t border-[#F0EAE2] flex-1 flex flex-col justify-between gap-3">
          <div>
            <p className="text-[11px] font-medium" style={{ color: doc.theme.primary }}>
              {currentFolder} · {doc.specs.size}
            </p>
            <h3
              className="text-base font-bold text-[#2C2420] mt-0.5 truncate"
              style={{ fontFamily: '"Lora", Georgia, serif' }}
            >
              {doc.title}
            </h3>
            <p className="text-xs text-[#7D6E63] mt-0.5 line-clamp-1">{doc.subtitle}</p>
          </div>

          {isSaved && (
            <label className="flex items-center gap-2 text-[11px] text-[#6E5F55]">
              <Folder className="w-3.5 h-3.5 shrink-0 text-[#8A7B70]" />
              <select
                aria-label="Carpeta del patrón"
                value={currentFolder}
                onChange={(e) => onMoveDocToFolder(doc.id, e.target.value)}
                className="flex-1 min-w-0 px-2 py-1 text-[11px] font-medium text-[#2C2420] bg-[#FAF7F2] border border-[#E8E1D7] rounded-md focus:outline-none focus:border-[#527360] cursor-pointer"
              >
                {folderChoices.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </label>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onOpen(doc)}
              className="flex-1 py-2 text-xs font-semibold text-white rounded-lg cursor-pointer transition-opacity hover:opacity-90"
              style={{ backgroundColor: doc.theme.primary }}
            >
              Abrir y adaptar
            </button>
            <button
              type="button"
              title="Duplicar"
              onClick={() => onDuplicate(doc)}
              className="p-2 text-[#5C4F46] border border-[#E8E1D7] rounded-lg hover:bg-[#FAF7F2] cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>
            {isSaved && (
              <button
                type="button"
                title="Eliminar"
                onClick={() => onDelete(doc.id)}
                className="p-2 text-[#A45050] border border-[#E8E1D7] rounded-lg hover:bg-rose-50 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </article>
    );
  };

  return (
    <main className="flex-1 overflow-y-auto studio-scroll bg-[#FAF7F2]">
      <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col md:flex-row gap-8">
        {/* Folders sidebar */}
        <aside className="w-full md:w-56 shrink-0 space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-xs font-semibold text-[#5C4F46]">Carpetas</h2>
            <button
              type="button"
              onClick={() => setAddingFolder((v) => !v)}
              title="Crear nueva carpeta"
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#527360] hover:underline cursor-pointer"
            >
              <FolderPlus className="w-3.5 h-3.5" />
              Nueva
            </button>
          </div>

          {addingFolder && (
            <form onSubmit={handleSubmitFolder} className="space-y-2 p-2.5 bg-white rounded-xl border border-[#E8E1D7]">
              <input
                type="text"
                autoFocus
                placeholder="Ej: Gorros, Bebé..."
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setAddingFolder(false);
                    setNewFolderName('');
                  }
                }}
                className="w-full px-2.5 py-1.5 text-xs bg-[#FAF7F2] border border-[#E8E1D7] rounded-lg focus:outline-none focus:bg-white focus:border-[#527360]"
              />
              <div className="flex items-center gap-1.5">
                <button
                  type="submit"
                  className="flex-1 py-1.5 text-[11px] font-semibold text-white bg-[#2C2420] hover:bg-[#3D322D] rounded-md cursor-pointer"
                >
                  Crear
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAddingFolder(false);
                    setNewFolderName('');
                  }}
                  className="px-2.5 py-1.5 text-[11px] font-medium text-[#6E5F55] border border-[#E8E1D7] rounded-md hover:bg-[#FAF7F2] cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            </form>
          )}

          <nav className="flex md:flex-col gap-1 overflow-x-auto md:overflow-visible pb-1 md:pb-0" aria-label="Carpetas de patrones">
            <button
              type="button"
              onClick={() => onSelectFolder('all')}
              className={`w-auto md:w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer shrink-0 ${
                selectedFolder === 'all'
                  ? 'bg-[#2C2420] text-white'
                  : 'text-[#4A3F38] hover:bg-white border border-transparent hover:border-[#E8E1D7]'
              }`}
            >
              <span className="inline-flex items-center gap-2 truncate">
                {selectedFolder === 'all' ? (
                  <FolderOpen className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <Folder className="w-3.5 h-3.5 shrink-0 text-[#8A7B70]" />
                )}
                Todos
              </span>
              <span className={`tabular-nums text-[11px] ${selectedFolder === 'all' ? 'text-white/75' : 'text-[#8A7B70]'}`}>
                {savedDocs.length}
              </span>
            </button>

            {defaultFolders.map((folderName) => {
              const active = selectedFolder === folderName;
              const count = countInFolder(folderName);
              return (
                <button
                  key={folderName}
                  type="button"
                  onClick={() => onSelectFolder(folderName)}
                  className={`w-auto md:w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer shrink-0 ${
                    active
                      ? 'bg-[#2C2420] text-white'
                      : 'text-[#4A3F38] hover:bg-white border border-transparent hover:border-[#E8E1D7]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2 truncate">
                    {active ? (
                      <FolderOpen className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <Folder className="w-3.5 h-3.5 shrink-0 text-[#8A7B70]" />
                    )}
                    {folderName}
                  </span>
                  <span className={`tabular-nums text-[11px] ${active ? 'text-white/75' : 'text-[#8A7B70]'}`}>
                    {count}
                  </span>
                </button>
              );
            })}

            {customFolders.length > 0 && (
              <div className="hidden md:block pt-2 mt-2 border-t border-[#E8E1D7]" />
            )}

            {customFolders.map((folder) => {
              const active = selectedFolder === folder.name;
              const count = countInFolder(folder.name);
              return (
                <div key={folder.id} className="group flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onSelectFolder(folder.name)}
                    className={`flex-1 min-w-0 flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#2C2420] text-white'
                        : 'text-[#4A3F38] hover:bg-white border border-transparent hover:border-[#E8E1D7]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 truncate">
                      {active ? (
                        <FolderOpen className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <Folder className="w-3.5 h-3.5 shrink-0 text-[#8A7B70]" />
                      )}
                      <span className="truncate">{folder.name}</span>
                    </span>
                    <span className={`tabular-nums text-[11px] ${active ? 'text-white/75' : 'text-[#8A7B70]'}`}>
                      {count}
                    </span>
                  </button>
                  <button
                    type="button"
                    title={`Eliminar carpeta ${folder.name}`}
                    onClick={() => onDeleteFolder(folder)}
                    className="p-1.5 text-[#8A7B70] hover:text-[#A45050] hover:bg-rose-50 rounded-md opacity-70 md:opacity-0 md:group-hover:opacity-100 transition-opacity cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </nav>
        </aside>

        {/* Main content */}
        <div className="flex-1 min-w-0 space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <h1
                className="text-3xl font-bold tracking-tight text-[#2C2420]"
                style={{ fontFamily: '"Lora", Georgia, serif' }}
              >
                {selectedFolder === 'all' ? 'Mis patrones' : selectedFolder}
              </h1>
              <p className="text-sm text-[#6E5F55] mt-1">
                {selectedFolder === 'all'
                  ? 'Organiza tus patrones en carpetas como Ropa, Bolsos o Amigurumi y edítalos cuando quieras.'
                  : `Patrones guardados en la carpeta «${selectedFolder}».`}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onOpenImport}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#2C2420] hover:bg-[#3D322D] rounded-lg cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5" />
                {selectedFolder === 'all' ? 'Subir patrón / texto' : `Subir en ${selectedFolder}`}
              </button>
              <button
                type="button"
                onClick={() => jsonRef.current?.click()}
                className="inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-semibold text-[#4A3F38] bg-white border border-[#E8E1D7] hover:bg-[#F5F0E8] rounded-lg cursor-pointer whitespace-nowrap"
              >
                <FileJson className="w-3.5 h-3.5" />
                Importar .json
              </button>
              <button
                type="button"
                onClick={onCreateBlank}
                className="inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-semibold text-[#4A3F38] bg-white border border-[#E8E1D7] hover:bg-[#F5F0E8] rounded-lg cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                Nueva ficha
              </button>
            </div>

            <input
              ref={imgRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) onUploadPatternImage(f);
                e.target.value = '';
              }}
            />
            <input
              ref={jsonRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) onImportJson(f);
                e.target.value = '';
              }}
            />
          </div>

          {filteredSaved.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-sm font-semibold text-[#5C4F46]">
                Guardados en este dispositivo
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {filteredSaved.map((d) => renderCard(d, true))}
              </div>
            </section>
          )}

          {filteredSaved.length === 0 && filteredStarters.length === 0 && (
            <section className="bg-white rounded-2xl border border-[#E8E1D7] p-8 text-center space-y-3">
              <Folder className="w-8 h-8 mx-auto text-[#B8AAA0]" />
              <h2
                className="text-lg font-bold text-[#2C2420]"
                style={{ fontFamily: '"Lora", Georgia, serif' }}
              >
                Aún no tienes patrones en «{selectedFolder}»
              </h2>
              <p className="text-xs text-[#6E5F55] max-w-sm mx-auto">
                Sube una foto o lámina aquí mismo, o mueve cualquier patrón guardado desde otra carpeta.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={onOpenImport}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#2C2420] hover:bg-[#3D322D] rounded-lg cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Subir patrón aquí
                </button>
                <button
                  type="button"
                  onClick={onCreateBlank}
                  className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#4A3F38] border border-[#E8E1D7] hover:bg-[#FAF7F2] rounded-lg cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Nueva ficha
                </button>
              </div>
            </section>
          )}

          {filteredStarters.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-sm font-semibold text-[#5C4F46]">Plantillas de ejemplo</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {filteredStarters.map((d) => renderCard(d, false))}
              </div>
            </section>
          )}
        </div>
      </div>
    </main>
  );
};
