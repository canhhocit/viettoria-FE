import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Layers, ArrowRight, Clock } from 'lucide-react';
import { publicApi } from '../services/api';
import type { Collection } from '../types';
import { PageLoadingHeritage } from '../components/common/HeritageSkeleton';
import { HeritageTimeline } from '../components/common/HeritageTimeline';
import { resolveImageUrl, handleImageFallback } from '../utils/mediaResolver';
import { useLanguage } from '../contexts/LanguageContext';

const ROMAN_NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI'];

export const CollectionsPage: React.FC = () => {
  const { language, t, localizeCollection } = useLanguage();
  const [collections, setCollections] = useState<Collection[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    publicApi.getCollections(language).then((data) => {
      if (!active) return;
      setCollections(data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [language]);

  if (loading) {
    return (
      <PageLoadingHeritage
        message={t('collectionsPage.loading', 'Đang tải các bộ sưu tập di sản kiến trúc...')}
      />
    );
  }

  const safeIdx = activeIdx < collections.length ? activeIdx : 0;
  const activeCol = collections[safeIdx] ? localizeCollection(collections[safeIdx]) : null;
  const roman = ROMAN_NUMERALS[safeIdx] || String(safeIdx + 1);

  return (
    <div className="bg-paper min-h-screen">
      {/* FULL-BLEED DARK CINEMA INTERACTIVE EXHIBITION STAGE */}
      <section className="relative min-h-[calc(100dvh-64px)] bg-[#07110D] text-paper overflow-hidden flex items-center">
        {/* Cross-fading full-bleed backdrop */}
        {collections.map((rawCol, idx) => {
          const col = localizeCollection(rawCol);
          return (
            <img
              key={col.id}
              src={resolveImageUrl(col.heroImage)}
              alt=""
              aria-hidden="true"
              onError={(e) => handleImageFallback(e)}
              className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-out ${
                idx === safeIdx ? 'opacity-35 scale-105' : 'opacity-0 scale-100'
              }`}
            />
          );
        })}

        {/* Cinematic Gradient Scrim */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(7,17,13,0.96) 0%, rgba(7,17,13,0.82) 45%, rgba(7,17,13,0.58) 100%), linear-gradient(0deg, rgba(7,17,13,0.9) 0%, transparent 45%)',
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Left: Exhibition Header & Interactive Chapter Rail */}
            <div className="lg:col-span-5 space-y-8">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 text-brass-light text-xs font-mono uppercase tracking-[0.24em] font-semibold">
                  <Layers className="w-4 h-4" />
                  <span>{t('collectionsPage.eyebrow', 'Phân Loại Niên Đại & Kiến Trúc')}</span>
                </div>
                <h1 className="font-serif text-3xl sm:text-5xl font-bold text-paper leading-tight">
                  {t('collectionsPage.title', 'Các Tuyển Tập Di Sản')}
                </h1>
              </div>

              {/* Interactive Chapter Rail */}
              <div className="border-t border-paper/15 divide-y divide-paper/15">
                {collections.map((rawCol, idx) => {
                  const col = localizeCollection(rawCol);
                  const isCurrent = idx === safeIdx;
                  return (
                    <button
                      key={col.id}
                      type="button"
                      onMouseEnter={() => setActiveIdx(idx)}
                      onClick={() => setActiveIdx(idx)}
                      className={`w-full text-left py-4 px-3 -mx-3 rounded transition-all flex items-center justify-between gap-4 ${
                        isCurrent
                          ? 'bg-paper/10 text-paper'
                          : 'text-paper/55 hover:text-paper/90'
                      }`}
                    >
                      <div className="flex items-baseline gap-4 min-w-0">
                        <span
                          className={`font-mono text-xs font-bold tracking-widest shrink-0 ${
                            isCurrent ? 'text-brass-light' : 'text-paper/40'
                          }`}
                        >
                          {ROMAN_NUMERALS[idx] || idx + 1}
                        </span>
                        <span className="font-serif text-lg sm:text-xl font-bold truncate">
                          {col.name}
                        </span>
                      </div>
                      <ArrowRight
                        className={`w-4 h-4 shrink-0 transition-transform ${
                          isCurrent ? 'text-brass-light translate-x-1' : 'opacity-0'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right: Active Chapter Spotlight Card */}
            {activeCol && (
              <div className="lg:col-span-7">
                <div className="relative border border-brass/35 bg-[#0D1C16]/85 backdrop-blur-md p-6 sm:p-10 space-y-6 shadow-2xl">
                  <div className="flex items-center justify-between border-b border-paper/15 pb-4">
                    <span className="font-mono text-xs uppercase tracking-[0.24em] text-brass-light font-bold">
                      {t('collectionsPage.collectionTag', 'Chương')} {roman} · {activeCol.code}
                    </span>
                    <span className="font-mono text-xs text-paper/70 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-brass-light" />
                      {activeCol.productsCount || 1} {t('collectionsPage.monumentResearch', 'công trình')}
                    </span>
                  </div>

                  <div className="aspect-[16/9] overflow-hidden border border-brass/25 bg-forest-dark">
                    <img
                      src={resolveImageUrl(activeCol.heroImage)}
                      alt={activeCol.name}
                      onError={(e) => handleImageFallback(e)}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="space-y-3">
                    <h2 className="font-serif text-2xl sm:text-4xl font-bold text-paper">
                      {activeCol.name}
                    </h2>
                    <p className="text-sm sm:text-base text-paper/80 leading-relaxed">
                      {activeCol.description}
                    </p>
                  </div>

                  <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                    <Link
                      to={`/collections/${activeCol.slug}`}
                      className="inline-flex items-center gap-2 rounded-full bg-brass px-6 py-3 text-xs font-sans font-bold uppercase tracking-wider text-forest hover:bg-brass-light transition-colors"
                    >
                      <span>{t('collectionsPage.exploreAction', 'Bước vào triển lãm')}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-paper/45">
                      1049 — 1863
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Chronological Heritage Timeline Below */}
      <section
        className="bg-paper py-14 sm:py-20"
        aria-label={t('collectionsPage.chronicleSectionLabel', 'Biên niên sử di sản kiến trúc')}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <HeritageTimeline />
        </div>
      </section>
    </div>
  );
};

export default CollectionsPage;
