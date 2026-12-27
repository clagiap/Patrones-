import React from 'react';
import { Download } from 'lucide-react';
import { ActiveView, RightMode } from '../types/pattern';

interface TopBarProps {
  activeView: ActiveView;
  rightMode: RightMode;
  onSelectView: (view: ActiveView) => void;
  onSelectQuickFill: () => void;
  onOpenExport: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeView,
  rightMode,
  onSelectView,
  onSelectQuickFill,
  onOpenExport,
}) => {
  return (
    <header className="h-14 shrink-0 bg-white border-b border-slate-200 px-5 flex items-center justify-between gap-8 z-30">
      {/* Zone 1: Brand wordmark */}
      <button
        type="button"
        onClick={() => onSelectView('editor')}
        className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2555E6] rounded"
      >
        Moldia
      </button>

      {/* Zone 2: Concise single-line navigation links */}
      <nav className="flex items-center gap-6 text-sm font-medium text-slate-600" aria-label="Navegación principal">
        <button
          type="button"
          onClick={() => onSelectView('editor')}
          className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
            activeView === 'editor' && rightMode !== 'quick'
              ? 'border-slate-900 text-slate-900'
              : 'border-transparent hover:text-slate-900'
          }`}
        >
          Editor
        </button>
        <button
          type="button"
          onClick={onSelectQuickFill}
          className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
            activeView === 'editor' && rightMode === 'quick'
              ? 'border-[#2555E6] text-[#2555E6]'
              : 'border-transparent hover:text-slate-900'
          }`}
        >
          Relleno rápido
        </button>
        <button
          type="button"
          onClick={() => onSelectView('library')}
          className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
            activeView === 'library'
              ? 'border-slate-900 text-slate-900'
              : 'border-transparent hover:text-slate-900'
          }`}
        >
          Biblioteca
        </button>
      </nav>

      {/* Zone 3: Primary action */}
      <div className="flex items-center shrink-0">
        <button
          type="button"
          onClick={onOpenExport}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 active:bg-slate-950 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#2555E6]"
        >
          <Download className="w-3.5 h-3.5" />
          Exportar HD
        </button>
      </div>
    </header>
  );
};
