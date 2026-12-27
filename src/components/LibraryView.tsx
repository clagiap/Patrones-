import React, { useRef, useState } from 'react';
import { Copy, FileJson, Plus, Search, Trash2, Upload } from 'lucide-react';
import { PatternProject } from '../types/pattern';
import { PATTERN_CATEGORIES } from '../data/presets';

interface LibraryViewProps {
  savedPatterns: PatternProject[];
  starterTemplates: PatternProject[];
  onOpenPattern: (pattern: PatternProject) => void;
  onDuplicatePattern: (pattern: PatternProject) => void;
  onDeleteSavedPattern: (id: string) => void;
  onCreateBlank: () => void;
  onUploadNewPatternImage: (file: File) => void;
  onImportJson: (file: File) => void;
}

function shouldContainThumb(tpl: PatternProject): boolean {
  return (
    tpl.category === 'Ropa' ||
    tpl.category === 'Muñeco' ||
    tpl.category === 'Accesorios' ||
    tpl.category === 'Hogar' ||
    (tpl.thumbnail?.startsWith('data:image/svg') ?? false)
  );
}

export const LibraryView: React.FC<LibraryViewProps> = ({
  savedPatterns,
  starterTemplates,
  onOpenPattern,
  onDuplicatePattern,
  onDeleteSavedPattern,
  onCreateBlank,
  onUploadNewPatternImage,
  onImportJson,
}) => {
  const [query, setQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'saved' | 'starter'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('Todos');
  const imgRef = useRef<HTMLInputElement>(null);
  const jsonRef = useRef<HTMLInputElement>(null);

  const normalizedQuery = query.trim().toLowerCase();

  const matches = (p: PatternProject) => {
    const matchesQuery =
      !normalizedQuery ||
      p.name.toLowerCase().includes(normalizedQuery) ||
      p.category.toLowerCase().includes(normalizedQuery);
    const matchesCategory = categoryFilter === 'Todos' || p.category === categoryFilter;
    return matchesQuery && matchesCategory;
  };

  const visibleSaved = sourceFilter === 'starter' ? [] : savedPatterns.filter(matches);
  const visibleStarter = sourceFilter === 'saved' ? [] : starterTemplates.filter(matches);

  return (
    <main className="flex-1 overflow-y-auto studio-scroll bg-[#F4F5F7]">
      <div className="max-w-6xl mx-auto px-6 py-8 space-y-6">
        {/* Heading row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Biblioteca de patrones</h1>
            <p className="text-sm text-slate-600 mt-1">
              Patrones de muñeco, ropa, accesorios, hogar y papelería listos para personalizar y exportar en HD.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => imgRef.current?.click()}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Subir patrón
            </button>
            <button
              type="button"
              onClick={() => jsonRef.current?.click()}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <FileJson className="w-3.5 h-3.5" />
              Importar .json
            </button>
            <button
              type="button"
              onClick={onCreateBlank}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Lienzo en blanco
            </button>
          </div>

          <input
            ref={imgRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onUploadNewPatternImage(file);
              e.target.value = '';
            }}
          />
          <input
            ref={jsonRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onImportJson(file);
              e.target.value = '';
            }}
          />
        </div>

        {/* Source + Search + Category Filter bar */}
        <div className="space-y-3 pb-4 border-b border-slate-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start">
              {[
                { id: 'all' as const, label: 'Todos' },
                { id: 'saved' as const, label: `Guardados (${savedPatterns.length})` },
                { id: 'starter' as const, label: `Plantillas (${starterTemplates.length})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSourceFilter(tab.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    sourceFilter === tab.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar osito, camiseta, tela..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#2555E6]"
              />
            </div>
          </div>

          {/* Interactive category filter buttons */}
          <div className="flex flex-wrap items-center gap-1.5">
            {PATTERN_CATEGORIES.map((cat) => {
              const count =
                cat === 'Todos'
                  ? starterTemplates.length
                  : starterTemplates.filter((t) => t.category === cat).length;
              const active = categoryFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-slate-900 border-slate-900 text-white'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {cat}
                  <span className={`ml-1.5 font-mono tabular-nums text-[11px] ${active ? 'text-slate-300' : 'text-slate-400'}`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Saved patterns section */}
        {visibleSaved.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-sm font-semibold text-slate-900">Mis patrones guardados</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {visibleSaved.map((pattern) => (
                <article
                  key={pattern.id}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col hover:border-slate-300 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onOpenPattern(pattern)}
                    className="h-52 bg-slate-50 overflow-hidden cursor-pointer relative block"
                  >
                    {pattern.thumbnail ? (
                      <img
                        src={pattern.thumbnail}
                        alt={pattern.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain p-3"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">
                        Sin vista previa
                      </div>
                    )}
                  </button>
                  <div className="p-4 flex-1 flex flex-col justify-between gap-3 border-t border-slate-100">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900 truncate">{pattern.name}</h3>
                      <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                        {pattern.category} · {pattern.width} × {pattern.height} px
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenPattern(pattern)}
                        className="flex-1 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
                      >
                        Personalizar
                      </button>
                      <button
                        type="button"
                        title="Duplicar"
                        onClick={() => onDuplicatePattern(pattern)}
                        className="p-2 text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        title="Eliminar"
                        onClick={() => onDeleteSavedPattern(pattern.id)}
                        className="p-2 text-rose-600 border border-slate-200 rounded-lg hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {sourceFilter === 'saved' && visibleSaved.length === 0 && (
          <div className="bg-white border border-dashed border-slate-300 rounded-xl p-12 text-center">
            <p className="text-sm font-semibold text-slate-800">No tienes patrones guardados todavía</p>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              Personaliza una plantilla o sube tu propio diseño y pulsa Guardar en el editor.
            </p>
            <button
              type="button"
              onClick={() => imgRef.current?.click()}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Subir mi primer patrón
            </button>
          </div>
        )}

        {/* Starter templates section */}
        {visibleStarter.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-sm font-semibold text-slate-900">
              {categoryFilter === 'Todos'
                ? 'Plantillas listas para personalizar'
                : `Patrones de ${categoryFilter.toLowerCase()}`}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {visibleStarter.map((tpl) => {
                const contain = shouldContainThumb(tpl);
                return (
                  <article
                    key={tpl.id}
                    className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col hover:border-slate-300 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenPattern(tpl)}
                      className={`h-60 overflow-hidden cursor-pointer block ${
                        contain ? 'bg-white p-3' : 'bg-slate-100'
                      }`}
                    >
                      {tpl.thumbnail && (
                        <img
                          src={tpl.thumbnail}
                          alt={tpl.name}
                          referrerPolicy="no-referrer"
                          className={`w-full h-full ${contain ? 'object-contain' : 'object-cover'}`}
                        />
                      )}
                    </button>
                    <div className="p-4 flex-1 flex flex-col justify-between gap-3 border-t border-slate-100">
                      <div>
                        <h3 className="text-sm font-semibold text-slate-900 truncate">{tpl.name}</h3>
                        <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                          {tpl.category} · {tpl.unitLabel || `${tpl.width} × ${tpl.height} px`}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenPattern(tpl)}
                        className="w-full py-2 text-xs font-semibold text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                      >
                        Usar plantilla
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {visibleSaved.length === 0 && visibleStarter.length === 0 && sourceFilter === 'all' && (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
            <p className="text-sm text-slate-600">
              No se encontraron patrones para tu búsqueda actual.
            </p>
          </div>
        )}
      </div>
    </main>
  );
};
