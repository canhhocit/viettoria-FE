import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Layers, ArrowRight, Landmark, Clock, Award } from 'lucide-react';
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
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    publicApi.getCollections(language).then((data) => {
      setCollections(data);
      setLoading(false);
    });
  }, [language]);

  if (loading) {
    return (
      <PageLoadingHeritage
        message={t('collectionsPage.loading', 'Đang tải các bộ sưu tập di sản kiến trúc...')}
      />
    );
  }

  return (
    <div className="bg-paper min-h-screen">
      {/* Full-Bleed Dark Museum Exhibition Cover */}
      <section className="bg-forest-dark text-paper border-b border-brass/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
            <div className="lg:col-span-8 space-y-4">
              <div className="inline-flex items-center gap-2 text-brass-light text-xs font-mono uppercase tracking-[0.22em] font-semibold">
                <Layers className="w-4 h-4" />
                <span>{t('collectionsPage.eyebrow', 'Phân Loại Niên Đại & Kiến Trúc')}</span>
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-paper leading-[1.08] tracking-tight">
                {t('collectionsPage.title', 'Các Tuyển Tập Di Sản')}
              </h1>

              <p className="text-sm sm:text-lg text-paper/75 font-normal leading-relaxed max-w-2xl pt-1">
                {t(
                  'collectionsPage.pageSubtitle',
                  'Mỗi bộ sưu tập đại diện cho một thời kỳ hoàng kim của kiến trúc Việt Nam. Chúng tôi tái hiện từng cấu kiện với lòng thành kính và tiêu chuẩn kỹ thuật số bảo tàng học.'
                )}
              </p>
            </div>

            <div className="lg:col-span-4 border border-brass/40 bg-forest/70 p-5 sm:p-6 space-y-3">
              <div className="flex items-center justify-between text-[11px] font-mono text-brass-light uppercase font-bold tracking-widest border-b border-paper/15 pb-2.5">
                <span className="flex items-center gap-1.5">
                  <Landmark className="w-3.5 h-3.5" />
                  <span>Viettoria Atelier</span>
                </span>
                <span className="text-paper/55">VN-ARC-2026</span>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-1 text-xs">
                <div>
                  <span className="text-[10px] font-mono uppercase text-paper/55 tracking-wider block">
                    {t('collectionsPage.researchScope', 'Quy Mô Khảo Cứu')}
                  </span>
                  <span className="font-serif text-base font-bold text-paper">
                    {t('collectionsPage.goldenEras', '5 Mốc Hoàng Kim')}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase text-paper/55 tracking-wider block">
                    {t('collectionsPage.timelineAxis', 'Trục Niên Biểu')}
                  </span>
                  <span className="font-serif text-base font-bold text-brass-light">
                    1049 — 1863
                  </span>
                </div>
              </div>

              <p className="text-[11px] text-paper/70 leading-normal pt-2 border-t border-paper/15 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-brass-light shrink-0" />
                <span>
                  {t('collectionsPage.precisionStandard', 'Tiêu chuẩn số hóa phục chế 3D độ chính xác cao')}
                </span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Chronological Heritage Timeline (1049 - 1863) */}
      <section
        className="bg-paper border-b border-paper-border py-12 sm:py-16"
        aria-label={t('collectionsPage.chronicleSectionLabel', 'Biên niên sử di sản kiến trúc')}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <HeritageTimeline />
        </div>
      </section>

      {/* Alternating Full-Width Exhibition Chapter Spreads */}
      <section aria-label={t('collectionsPage.gridTitle', 'Danh Mục Bộ Sưu Tập Theo Thời Kỳ')}>
        {collections.map((rawCol, idx) => {
          const col = localizeCollection(rawCol);
          const isDark = idx % 2 === 1;
          const roman = ROMAN_NUMERALS[idx] || String(idx + 1);

          return (
            <div
              key={col.id}
              className={`border-b ${
                isDark
                  ? 'bg-forest-dark text-paper border-brass/25'
                  : 'bg-paper text-ink border-paper-border'
              }`}
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
                  {/* Image Spread */}
                  <div
                    className={`lg:col-span-7 ${
                      isDark ? 'lg:order-2' : 'lg:order-1'
                    }`}
                  >
                    <Link
                      to={`/collections/${col.slug}`}
                      className="group block relative aspect-[16/10] overflow-hidden border border-brass/35 bg-forest"
                    >
                      <img
                        src={resolveImageUrl(col.heroImage)}
                        alt={col.name}
                        onError={(e) => handleImageFallback(e)}
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-forest-dark/65 via-transparent to-transparent pointer-events-none" />
                      {col.code && (
                        <span className="absolute top-3 left-3 bg-forest-dark/85 border border-brass/40 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-brass-light">
                          {col.code}
                        </span>
                      )}
                    </Link>
                  </div>

                  {/* Editorial Chapter Narrative */}
                  <div
                    className={`lg:col-span-5 space-y-5 ${
                      isDark ? 'lg:order-1' : 'lg:order-2'
                    }`}
                  >
                    <div className="flex items-baseline justify-between border-b border-brass/30 pb-3">
                      <span className="font-mono text-xs uppercase tracking-[0.25em] text-brass font-bold">
                        {t('collectionsPage.collectionTag', 'Chương')} {roman}
                      </span>
                      <span
                        className={`font-mono text-xs flex items-center gap-1.5 ${
                          isDark ? 'text-paper/65' : 'text-charcoal-muted'
                        }`}
                      >
                        <Clock className="w-3.5 h-3.5 text-brass" />
                        <span>
                          {col.productsCount || 1}{' '}
                          {t('collectionsPage.monumentResearch', 'công trình')}
                        </span>
                      </span>
                    </div>

                    <h2
                      className={`font-serif text-3xl sm:text-4xl font-bold leading-tight ${
                        isDark ? 'text-paper' : 'text-forest'
                      }`}
                    >
                      {col.name}
                    </h2>

                    <p
                      className={`text-sm sm:text-base leading-relaxed ${
                        isDark ? 'text-paper/80' : 'text-charcoal/85'
                      }`}
                    >
                      {col.description}
                    </p>

                    <div className="pt-2">
                      <Link
                        to={`/collections/${col.slug}`}
                        className={`inline-flex items-center gap-2 border-b pb-1.5 font-mono text-xs uppercase tracking-[0.22em] font-bold transition-colors ${
                          isDark
                            ? 'border-brass-light text-brass-light hover:text-paper hover:border-paper'
                            : 'border-forest text-forest hover:text-brass-dark hover:border-brass-dark'
                        }`}
                      >
                        <span>{t('collectionsPage.exploreAction', 'Khám phá chương triển lãm')}</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
};

export default CollectionsPage;
