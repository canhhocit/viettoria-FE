import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Headphones,
  Layers,
  ShieldCheck,
  Compass,
  Camera,
  ArrowRight,
  ZoomIn,
  X,
} from 'lucide-react';
import { VIETTORIA_IMAGES, handleImageFallback } from '../utils/mediaResolver';
import { useLanguage } from '../contexts/LanguageContext';

interface PreviewModalData {
  src: string;
  title: string;
  desc: string;
  tag: string;
  specs: string;
}

export const AboutPage: React.FC = () => {
  const { t } = useLanguage();
  const [previewData, setPreviewData] = useState<PreviewModalData | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPreviewData(null);
      }
    };
    if (previewData) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [previewData]);

  const pillars = [
    {
      num: '01',
      icon: Layers,
      title: t('aboutPage.pillar1Title'),
      desc: t('aboutPage.pillar1Desc'),
    },
    {
      num: '02',
      icon: ShieldCheck,
      title: t('aboutPage.pillar2Title'),
      desc: t('aboutPage.pillar2Desc'),
    },
    {
      num: '03',
      icon: Headphones,
      title: t('aboutPage.pillar3Title'),
      desc: t('aboutPage.pillar3Desc'),
    },
  ];

  const workshopCards: PreviewModalData[] = [
    {
      src: VIETTORIA_IMAGES.curatedChuaMotCot,
      title: t('aboutPage.workshopCard1Title'),
      desc: t('aboutPage.workshopCard1Desc'),
      tag: t('aboutPage.workshopCard1Tag'),
      specs: t(
        'aboutPage.workshopCard1Specs',
        'Gỗ lim nguyên khối & Đá xanh Thanh Hóa · Sơn then thủ công'
      ),
    },
    {
      src: VIETTORIA_IMAGES.curatedKhueVanCac,
      title: t('aboutPage.workshopCard2Title'),
      desc: t('aboutPage.workshopCard2Desc'),
      tag: t('aboutPage.workshopCard2Tag'),
      specs: t(
        'aboutPage.workshopCard2Specs',
        'Ghép mộng không keo · Khung sườn gỗ lim & Mái đao cong'
      ),
    },
    {
      src: VIETTORIA_IMAGES.curatedNgoMon,
      title: t('aboutPage.workshopCard3Title'),
      desc: t('aboutPage.workshopCard3Desc'),
      tag: t('aboutPage.workshopCard3Tag'),
      specs: t(
        'aboutPage.workshopCard3Specs',
        'Hộp mỹ thuật vân dó ép kim · Kèm thẻ chứng thực độc bản & Audio Guide'
      ),
    },
  ];

  return (
    <div className="bg-paper min-h-screen">
      {/* Split-Screen Sticky Atelier Monograph */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 lg:py-20">
        <div className="flex flex-col lg:flex-row gap-10 lg:gap-14 items-start">
          {/* Left Sticky Dark Manifesto Column */}
          <aside className="w-full lg:w-5/12 lg:sticky lg:top-24 bg-forest-dark text-paper border border-brass/35 p-7 sm:p-10 space-y-7">
            <div className="flex items-center gap-2 text-brass-light text-xs font-mono uppercase tracking-[0.22em] font-semibold">
              <Compass className="w-4 h-4" />
              <span>{t('aboutPage.heroEyebrow')}</span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl font-bold tracking-tight text-paper leading-[1.14]">
              <span className="block">{t('aboutPage.heroTitleLine1')}</span>
              <span className="block italic font-normal text-brass-light mt-2">
                {t('aboutPage.heroTitleLine2')}
              </span>
            </h1>

            <div className="border-t border-paper/15 pt-6 space-y-4">
              <span className="text-[11px] font-mono uppercase tracking-[0.22em] text-brass-light font-bold block">
                {t('aboutPage.brandMeaningEyebrow')}
              </span>
              <h2 className="font-serif text-2xl font-bold text-paper">
                {t('aboutPage.brandMeaningTitle')}
              </h2>
              <div className="space-y-2.5 text-sm text-paper/80 leading-relaxed">
                <p>
                  <strong className="text-brass-light font-semibold">
                    {t('aboutPage.vietLabel')}
                  </strong>{' '}
                  {t('aboutPage.vietDesc')}
                </p>
                <p>
                  <strong className="text-brass-light font-semibold">
                    {t('aboutPage.toriaLabel')}
                  </strong>{' '}
                  {t('aboutPage.toriaDesc')}
                </p>
              </div>
            </div>

            <div className="border-t border-brass/30 pt-5 space-y-2">
              <span className="text-[10.5px] font-mono text-brass uppercase tracking-[0.22em] block font-bold">
                {t('aboutPage.commitmentEyebrow')}
              </span>
              <p className="font-serif text-lg font-bold text-paper">
                {t('aboutPage.commitmentTitle')}
              </p>
              <p className="text-xs text-paper/75 leading-relaxed">
                {t('aboutPage.commitmentDesc')}
              </p>
            </div>
          </aside>

          {/* Right Scrolling Editorial Narrative & Numbered Pillars */}
          <div className="w-full lg:w-7/12 space-y-12">
            <div className="space-y-6 border-b border-paper-border pb-10">
              <p className="font-serif text-2xl sm:text-3xl italic text-forest leading-relaxed font-normal border-l-2 border-brass pl-6">
                {t('aboutPage.quote')}
              </p>
              <p className="text-base sm:text-lg text-charcoal/85 font-normal leading-relaxed">
                {t('aboutPage.intro')}
              </p>
            </div>

            <div className="space-y-6">
              <div>
                <span className="text-xs font-mono uppercase tracking-[0.22em] text-brass-dark font-bold block">
                  {t('aboutPage.pillarsEyebrow')}
                </span>
                <h2 className="font-serif text-3xl font-bold text-forest mt-1">
                  {t('aboutPage.pillarsTitle')}
                </h2>
              </div>

              <div className="divide-y divide-paper-border border-t border-b border-paper-border">
                {pillars.map((pillar) => {
                  const Icon = pillar.icon;
                  return (
                    <div
                      key={pillar.num}
                      className="py-7 grid grid-cols-1 sm:grid-cols-12 gap-4 items-start"
                    >
                      <div className="sm:col-span-2 flex items-center gap-3">
                        <span className="font-mono text-sm font-bold text-brass-dark">
                          {pillar.num}
                        </span>
                        <div className="w-9 h-9 bg-forest text-brass-light flex items-center justify-center border border-brass/50">
                          <Icon className="w-4 h-4" />
                        </div>
                      </div>
                      <div className="sm:col-span-10 space-y-2">
                        <h3 className="font-serif text-xl font-bold text-forest">
                          {pillar.title}
                        </h3>
                        <p className="text-sm text-charcoal/80 leading-relaxed">
                          {pillar.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Asymmetric Atelier Workshop Exhibition */}
      <section className="bg-paper-warm border-t border-b border-paper-border py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-paper-border pb-5">
            <div className="space-y-2">
              <span className="text-xs font-mono uppercase tracking-[0.22em] text-brass-dark font-bold flex items-center gap-2">
                <Camera className="w-4 h-4 text-brass" />
                <span>{t('aboutPage.workshopEyebrow')}</span>
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-forest tracking-tight">
                {t('aboutPage.workshopTitle')}
              </h2>
            </div>
            <p className="text-xs font-mono uppercase tracking-wider font-semibold text-charcoal-muted">
              ◇ {t('aboutPage.workshopArchive')}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Featured Large Atelier Plate (7 cols) */}
            {workshopCards[0] && (
              <div
                onClick={() => setPreviewData(workshopCards[0])}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') setPreviewData(workshopCards[0]);
                }}
                className="lg:col-span-7 group cursor-pointer bg-paper border border-paper-border hover:border-brass transition-all overflow-hidden flex flex-col justify-between"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-forest">
                  <img
                    src={workshopCards[0].src}
                    alt={workshopCards[0].title}
                    onError={(e) => handleImageFallback(e)}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-forest/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-forest-dark/90 border border-brass/50 text-xs font-mono uppercase tracking-wider text-paper">
                      <ZoomIn className="w-3.5 h-3.5 text-brass-light" />
                      <span>{t('common.viewDetails', 'Xem chi tiết')}</span>
                    </span>
                  </div>
                </div>
                <div className="p-6 space-y-2">
                  <span className="text-[11px] font-mono uppercase tracking-widest text-brass-dark font-bold block">
                    {workshopCards[0].tag}
                  </span>
                  <h3 className="font-serif text-2xl font-bold text-forest group-hover:text-brass-dark transition-colors">
                    {workshopCards[0].title}
                  </h3>
                  <p className="text-sm text-charcoal/80 leading-relaxed">
                    {workshopCards[0].desc}
                  </p>
                </div>
              </div>
            )}

            {/* Stacked Secondary Plates (5 cols) */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              {workshopCards.slice(1).map((card) => (
                <div
                  key={card.title}
                  onClick={() => setPreviewData(card)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') setPreviewData(card);
                  }}
                  className="group cursor-pointer bg-paper border border-paper-border hover:border-brass transition-all overflow-hidden grid grid-cols-1 sm:grid-cols-12"
                >
                  <div className="sm:col-span-5 relative aspect-[4/3] sm:aspect-auto overflow-hidden bg-forest">
                    <img
                      src={card.src}
                      alt={card.title}
                      onError={(e) => handleImageFallback(e)}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                  <div className="sm:col-span-7 p-5 space-y-2">
                    <span className="text-[10.5px] font-mono uppercase tracking-widest text-brass-dark font-bold block">
                      {card.tag}
                    </span>
                    <h3 className="font-serif text-xl font-bold text-forest group-hover:text-brass-dark transition-colors">
                      {card.title}
                    </h3>
                    <p className="text-xs text-charcoal/80 line-clamp-3 leading-relaxed">
                      {card.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Closing Full-Width Forest Invitation Band */}
      <section className="bg-forest-dark text-paper py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-2xl space-y-4">
            <p className="text-xs font-mono uppercase tracking-[0.22em] text-brass-light">
              {t('aboutPage.ctaEyebrow')}
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-paper">
              {t('aboutPage.ctaTitle')}
            </h2>
            <p className="text-sm sm:text-base text-paper/80 leading-relaxed">
              {t('aboutPage.ctaDesc')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <Link
              to="/collections"
              className="inline-flex items-center gap-2 rounded-full bg-brass px-6 py-3 text-xs font-sans font-bold uppercase tracking-wider text-forest hover:bg-brass-light transition-colors"
            >
              <span>{t('aboutPage.ctaButton')}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/map"
              className="inline-flex items-center gap-2 rounded-full border border-paper/35 px-6 py-3 text-xs font-sans font-semibold uppercase tracking-wider text-paper hover:border-brass-light transition-colors"
            >
              <span>{t('nav.map', 'Bản Đồ Di Sản')}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Museum Exhibition Lightbox Modal */}
      {previewData && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 sm:p-6 backdrop-blur-md animate-fade-in"
          onClick={() => setPreviewData(null)}
          role="dialog"
          aria-modal="true"
          aria-label={previewData.title}
        >
          <div
            className="relative max-w-4xl w-full border border-brass/50 bg-[#121915] p-5 sm:p-7 shadow-2xl rounded-[2px] text-paper flex flex-col space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-brass/30 pb-3">
              <div className="space-y-0.5">
                <span className="font-mono text-[10px] uppercase tracking-widest text-brass block">
                  {previewData.tag}
                </span>
                <h3 className="font-serif text-xl sm:text-2xl font-bold text-paper">
                  {previewData.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewData(null)}
                className="p-1.5 text-paper/70 hover:text-paper hover:bg-white/10 rounded transition-colors cursor-pointer"
                aria-label={t('common.close', 'Đóng xem ảnh')}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative max-h-[62vh] overflow-hidden bg-black/50 border border-white/10 flex items-center justify-center">
              <img
                src={previewData.src}
                alt={previewData.title}
                className="max-h-[60vh] w-auto max-w-full object-contain"
              />
            </div>

            <div className="space-y-2 pt-1 font-sans">
              <p className="text-xs sm:text-sm text-paper/85 leading-relaxed">
                {previewData.desc}
              </p>
              <div className="text-[11px] font-mono text-brass-light/80 border-t border-white/10 pt-2 flex items-center justify-between">
                <span>
                  {t('aboutPage.researchSpec', 'Khảo cứu')}: {previewData.specs}
                </span>
                <span className="text-brass">VIETTORIA ATELIER</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AboutPage;
