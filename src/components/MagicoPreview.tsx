import React, { useEffect, useState } from 'react';
import { ImagePlus } from 'lucide-react';
import { PatternDocument } from '../types/magico';
import { renderAdjustedDataUrl } from '../utils/recolorImage';

interface MagicoPreviewProps {
  doc: PatternDocument;
  onPatchDoc: (patch: Partial<PatternDocument>) => void;
  onUploadHero: (file: File) => void;
  onUploadDiagram: (file: File) => void;
}

const FONT_FAMILIES = {
  editorial: {
    heading: '"Lora", Georgia, serif',
    body: '"Plus Jakarta Sans", sans-serif',
  },
  modern: {
    heading: '"Plus Jakarta Sans", sans-serif',
    body: '"DM Sans", sans-serif',
  },
  craft: {
    heading: '"Cormorant Garamond", Georgia, serif',
    body: '"Lora", Georgia, serif',
  },
};

const TEXT_SCALES = {
  compact: { title: '28px', body: '12px', meta: '11px' },
  normal: { title: '34px', body: '13.5px', meta: '12px' },
  large: { title: '40px', body: '15px', meta: '13px' },
};

export const MagicoPreview: React.FC<MagicoPreviewProps> = ({
  doc,
  onPatchDoc,
  onUploadHero,
  onUploadDiagram,
}) => {
  const [heroUrl, setHeroUrl] = useState(doc.heroImage);
  const [diagramUrl, setDiagramUrl] = useState(doc.diagramImage);

  useEffect(() => {
    let cancelled = false;
    if (!doc.heroImage) {
      setHeroUrl('');
      return;
    }
    const timer = window.setTimeout(() => {
      renderAdjustedDataUrl(doc.heroImage, doc.heroAdjustments, 1000).then((url) => {
        if (!cancelled) setHeroUrl(url);
      });
    }, 60);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [doc.heroImage, doc.heroAdjustments]);

  useEffect(() => {
    let cancelled = false;
    if (!doc.diagramImage) {
      setDiagramUrl('');
      return;
    }
    const timer = window.setTimeout(() => {
      renderAdjustedDataUrl(doc.diagramImage, doc.diagramAdjustments, 1200).then((url) => {
        if (!cancelled) setDiagramUrl(url);
      });
    }, 60);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [doc.diagramImage, doc.diagramAdjustments]);

  const fonts = FONT_FAMILIES[doc.fontStyle];
  const scale = TEXT_SCALES[doc.fontSize];
  const { theme, show } = doc;

  const isPatternFirst = doc.layout === 'pattern-focus';

  const renderDiagramBlock = () => {
    if (!show.diagram) return null;
    return (
      <section className="space-y-3">
        <div
          className="flex items-center justify-between pb-1.5 border-b"
          style={{ borderColor: `${theme.primary}40` }}
        >
          <h2
            className="font-semibold tracking-tight"
            style={{
              fontFamily: fonts.heading,
              color: theme.primary,
              fontSize: '18px',
            }}
          >
            {doc.diagramTitle || 'Patrón y esquema'}
          </h2>
        </div>

        {diagramUrl ? (
          <figure className="space-y-2">
            <div
              className="rounded-xl border overflow-hidden p-3 flex items-center justify-center bg-white"
              style={{ borderColor: `${theme.primary}25` }}
            >
              <img
                src={diagramUrl}
                alt={doc.diagramTitle || 'Patrón subido'}
                referrerPolicy="no-referrer"
                className={`w-full object-contain rounded-lg ${
                  isPatternFirst ? 'max-h-[540px]' : 'max-h-[360px]'
                }`}
              />
            </div>
            {doc.diagramCaption && (
              <figcaption
                className="text-center"
                style={{ color: theme.mutedText, fontSize: scale.meta }}
              >
                {doc.diagramCaption}
              </figcaption>
            )}
          </figure>
        ) : (
          <label
            className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-10 text-center cursor-pointer transition-colors hover:opacity-85"
            style={{ borderColor: `${theme.primary}45`, backgroundColor: theme.surfaceBg }}
          >
            <ImagePlus className="w-7 h-7 mb-2" style={{ color: theme.primary }} />
            <span className="text-sm font-semibold" style={{ color: theme.textColor }}>
              Haz clic para subir tu patrón o esquema
            </span>
            <span className="text-xs mt-1" style={{ color: theme.mutedText }}>
              PNG, JPG, WebP o SVG · Luego podrás cambiar sus colores
            </span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onUploadDiagram(file);
                e.target.value = '';
              }}
            />
          </label>
        )}
      </section>
    );
  };

  return (
    <div className="flex-1 min-w-0 min-h-0 studio-desk overflow-y-auto studio-scroll px-4 sm:px-8 py-8 flex justify-center">
      {/* Printable A4 Pattern Sheet */}
      <article
        className="w-full max-w-[760px] rounded-xl shadow-[0_14px_45px_rgba(44,36,32,0.10)] border overflow-hidden h-fit"
        style={{
          backgroundColor: theme.pageBg,
          borderColor: `${theme.primary}22`,
          color: theme.textColor,
          fontFamily: fonts.body,
        }}
      >
        {/* Top accent band */}
        <div className="h-2.5 w-full" style={{ backgroundColor: theme.primary }} />

        <div className="p-7 sm:p-10 space-y-7">
          {/* Header */}
          <header className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b" style={{ borderColor: `${theme.primary}28` }}>
              <div className="flex-1 min-w-0 space-y-1">
                <p
                  className="text-xs font-medium tracking-wide"
                  style={{ color: theme.primary }}
                >
                  {doc.category} · {doc.author}
                </p>
                <input
                  type="text"
                  value={doc.title}
                  onChange={(e) => onPatchDoc({ title: e.target.value })}
                  aria-label="Título del patrón"
                  className="w-full bg-transparent font-bold tracking-tight outline-none focus:ring-2 rounded px-0.5 -mx-0.5"
                  style={{
                    fontFamily: fonts.heading,
                    fontSize: scale.title,
                    lineHeight: 1.15,
                    color: theme.textColor,
                  }}
                />
                <input
                  type="text"
                  value={doc.subtitle}
                  onChange={(e) => onPatchDoc({ subtitle: e.target.value })}
                  aria-label="Subtítulo del patrón"
                  className="w-full bg-transparent outline-none focus:ring-2 rounded px-0.5 -mx-0.5"
                  style={{
                    color: theme.mutedText,
                    fontSize: scale.body,
                  }}
                />
              </div>
              <div
                className="shrink-0 w-10 h-1 rounded-full self-start sm:mt-3"
                style={{ backgroundColor: theme.secondary }}
              />
            </div>

            {/* Hero + Specs Grid (Classic mode) */}
            {!isPatternFirst && (show.heroImage || show.specs) && (
              <div
                className={`grid gap-6 items-start ${
                  show.heroImage && show.specs ? 'sm:grid-cols-12' : 'grid-cols-1'
                }`}
              >
                {show.heroImage && (
                  <div className={show.specs ? 'sm:col-span-5' : 'w-full'}>
                    {heroUrl ? (
                      <figure className="space-y-1.5">
                        <div
                          className="rounded-xl overflow-hidden border"
                          style={{ borderColor: `${theme.primary}20` }}
                        >
                          <img
                            src={heroUrl}
                            alt={doc.title}
                            referrerPolicy="no-referrer"
                            className="w-full aspect-[3/4] object-cover"
                          />
                        </div>
                        {doc.heroCaption && (
                          <figcaption
                            className="text-center"
                            style={{ color: theme.mutedText, fontSize: scale.meta }}
                          >
                            {doc.heroCaption}
                          </figcaption>
                        )}
                      </figure>
                    ) : (
                      <label
                        className="aspect-[3/4] rounded-xl border-2 border-dashed flex flex-col items-center justify-center p-5 text-center cursor-pointer"
                        style={{ borderColor: `${theme.primary}45`, backgroundColor: theme.surfaceBg }}
                      >
                        <ImagePlus className="w-6 h-6 mb-2" style={{ color: theme.primary }} />
                        <span className="text-xs font-semibold" style={{ color: theme.textColor }}>
                          Subir foto del proyecto
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) onUploadHero(file);
                            e.target.value = '';
                          }}
                        />
                      </label>
                    )}
                  </div>
                )}

                <div className={`space-y-5 ${show.heroImage ? 'sm:col-span-7' : 'w-full'}`}>
                  {show.specs && (
                    <div
                      className="rounded-xl p-4 grid grid-cols-2 gap-4"
                      style={{ backgroundColor: theme.surfaceBg }}
                    >
                      <div>
                        <p className="text-[11px] font-medium" style={{ color: theme.mutedText }}>
                          Tamaño final
                        </p>
                        <p className="text-sm font-semibold mt-0.5 tabular-nums">{doc.specs.size}</p>
                      </div>
                      <div>
                        <p className="text-[11px] font-medium" style={{ color: theme.mutedText }}>
                          Dificultad
                        </p>
                        <p className="text-sm font-semibold mt-0.5">{doc.specs.difficulty}</p>
                      </div>
                      <div>
                        <p className="text-[11px] font-medium" style={{ color: theme.mutedText }}>
                          Tiempo aprox.
                        </p>
                        <p className="text-sm font-semibold mt-0.5 tabular-nums">{doc.specs.duration}</p>
                      </div>
                      <div>
                        <p className="text-[11px] font-medium" style={{ color: theme.mutedText }}>
                          Gancho / Aguja
                        </p>
                        <p className="text-sm font-semibold mt-0.5 tabular-nums">{doc.specs.hook}</p>
                      </div>
                    </div>
                  )}

                  {show.materials && doc.materials.length > 0 && (
                    <div className="space-y-2.5">
                      <h2
                        className="font-semibold pb-1 border-b"
                        style={{
                          fontFamily: fonts.heading,
                          color: theme.primary,
                          borderColor: `${theme.primary}35`,
                          fontSize: '17px',
                        }}
                      >
                        Materiales y colores
                      </h2>
                      <ul className="space-y-2">
                        {doc.materials.map((m) => (
                          <li key={m.id} className="flex items-start gap-2.5" style={{ fontSize: scale.body }}>
                            <span
                              className="w-3.5 h-3.5 rounded-full shrink-0 mt-1 border border-black/15"
                              style={{ backgroundColor: m.color }}
                              aria-hidden="true"
                            />
                            <div className="flex-1 min-w-0 leading-snug">
                              <span className="font-semibold">{m.name}</span>
                              {m.detail && (
                                <span style={{ color: theme.mutedText }}> — {m.detail}</span>
                              )}
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Pattern-first mode specs strip */}
            {isPatternFirst && show.specs && (
              <div
                className="rounded-xl p-4 grid grid-cols-2 sm:grid-cols-4 gap-4"
                style={{ backgroundColor: theme.surfaceBg }}
              >
                <div>
                  <p className="text-[11px]" style={{ color: theme.mutedText }}>Tamaño</p>
                  <p className="text-sm font-semibold mt-0.5 tabular-nums">{doc.specs.size}</p>
                </div>
                <div>
                  <p className="text-[11px]" style={{ color: theme.mutedText }}>Dificultad</p>
                  <p className="text-sm font-semibold mt-0.5">{doc.specs.difficulty}</p>
                </div>
                <div>
                  <p className="text-[11px]" style={{ color: theme.mutedText }}>Tiempo</p>
                  <p className="text-sm font-semibold mt-0.5 tabular-nums">{doc.specs.duration}</p>
                </div>
                <div>
                  <p className="text-[11px]" style={{ color: theme.mutedText }}>Aguja</p>
                  <p className="text-sm font-semibold mt-0.5 tabular-nums">{doc.specs.hook}</p>
                </div>
              </div>
            )}
          </header>

          {/* In pattern-focus mode, show the uploaded pattern right up front */}
          {isPatternFirst && renderDiagramBlock()}

          {isPatternFirst && show.materials && doc.materials.length > 0 && (
            <section className="space-y-2.5">
              <h2
                className="font-semibold pb-1 border-b"
                style={{
                  fontFamily: fonts.heading,
                  color: theme.primary,
                  borderColor: `${theme.primary}35`,
                  fontSize: '18px',
                }}
              >
                Materiales y colores
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {doc.materials.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center gap-2.5 p-2.5 rounded-lg"
                    style={{ backgroundColor: theme.surfaceBg, fontSize: scale.body }}
                  >
                    <span
                      className="w-4 h-4 rounded-full shrink-0 border border-black/15"
                      style={{ backgroundColor: m.color }}
                    />
                    <span className="min-w-0 truncate">
                      <strong className="font-semibold">{m.name}</strong>
                      {m.detail && <span style={{ color: theme.mutedText }}> · {m.detail}</span>}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Abbreviations */}
          {show.abbreviations && doc.abbreviations.length > 0 && (
            <section className="space-y-2.5">
              <h2
                className="font-semibold pb-1 border-b"
                style={{
                  fontFamily: fonts.heading,
                  color: theme.primary,
                  borderColor: `${theme.primary}35`,
                  fontSize: '18px',
                }}
              >
                Abreviaturas
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-1.5" style={{ fontSize: scale.meta }}>
                {doc.abbreviations.map((ab) => (
                  <div key={ab.id} className="flex items-baseline gap-2">
                    <span className="font-mono font-semibold shrink-0" style={{ color: theme.primary }}>
                      {ab.code}:
                    </span>
                    <span style={{ color: theme.mutedText }}>{ab.meaning}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Instruction sections */}
          {show.instructions && doc.sections.length > 0 && (
            <section className="space-y-5">
              {doc.sections.map((section) => (
                <div key={section.id} className="space-y-2">
                  <div
                    className="flex flex-wrap items-baseline justify-between gap-2 pb-1.5 border-b"
                    style={{ borderColor: `${theme.primary}40` }}
                  >
                    <h2
                      className="font-semibold"
                      style={{
                        fontFamily: fonts.heading,
                        color: theme.primary,
                        fontSize: '19px',
                      }}
                    >
                      {section.title}
                    </h2>
                    {section.note && (
                      <span className="italic" style={{ color: theme.mutedText, fontSize: scale.meta }}>
                        {section.note}
                      </span>
                    )}
                  </div>

                  <div className="divide-y" style={{ borderColor: `${theme.primary}15` }}>
                    {section.rows.map((row, rIdx) => (
                      <div
                        key={row.id}
                        className="grid grid-cols-12 gap-3 py-2 px-2.5 items-baseline rounded"
                        style={{
                          backgroundColor: rIdx % 2 === 1 ? theme.surfaceBg : 'transparent',
                          fontSize: scale.body,
                        }}
                      >
                        <div
                          className="col-span-3 sm:col-span-2 font-mono font-semibold text-xs tabular-nums"
                          style={{ color: theme.primary }}
                        >
                          {row.round}
                        </div>
                        <div className="col-span-7 sm:col-span-8 leading-relaxed">
                          {row.instruction}
                        </div>
                        <div
                          className="col-span-2 text-right font-mono tabular-nums text-xs"
                          style={{ color: theme.mutedText }}
                        >
                          {row.stitches}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </section>
          )}

          {/* In classic mode, show uploaded pattern diagram below instructions */}
          {!isPatternFirst && renderDiagramBlock()}

          {/* Notes */}
          {show.notes && doc.notes.trim() && (
            <section
              className="rounded-xl p-4 space-y-1 border"
              style={{
                backgroundColor: theme.surfaceBg,
                borderColor: `${theme.primary}22`,
              }}
            >
              <h3 className="text-xs font-semibold" style={{ color: theme.primary }}>
                Notas y consejos
              </h3>
              <p className="leading-relaxed whitespace-pre-wrap" style={{ fontSize: scale.meta, color: theme.textColor }}>
                {doc.notes}
              </p>
            </section>
          )}

          {/* Footer */}
          {show.footer && (
            <footer
              className="pt-4 border-t text-center"
              style={{
                borderColor: `${theme.primary}22`,
                color: theme.mutedText,
                fontSize: scale.meta,
              }}
            >
              {doc.footerText}
            </footer>
          )}
        </div>
      </article>
    </div>
  );
};
