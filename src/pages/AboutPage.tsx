import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Headphones,
  Layers,
  ShieldCheck,
  X,
  ZoomIn,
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
  const [activeTab, setActiveTab] = useState(0);
  const [previewData, setPreviewData] = useState<PreviewModalData | null>(null);
  const [loupe, setLoupe] = useState<{ x: number; y: number; active: boolean }>({
    x: 50,
    y: 50,
    active: false,
  });

  const chapters = useMemo(
    () => [
      {
        num: '01',
        tabLabel: t('aboutPage.brandMeaningEyebrow', 'Khởi Nguyên'),
        eyebrow: 'DOSSIER 01 · VIET + TORIA',
        title: t('aboutPage.heroTitleLine1'),
        subtitle: t('aboutPage.heroTitleLine2'),
        quote: t('aboutPage.quote'),
        body: t('aboutPage.intro'),
        highlights: [
          {
            label: t('aboutPage.vietLabel', 'VIET'),
            text: t('aboutPage.vietDesc'),
          },
          {
            label: t('aboutPage.toriaLabel', 'TORIA'),
            text: t('aboutPage.toriaDesc'),
          },
        ],
        image: {
          src: VIETTORIA_IMAGES.curatedChuaMotCot,
          title: t('aboutPage.workshopCard1Title'),
          desc: t('aboutPage.workshopCard1Desc'),
          tag: t('aboutPage.workshopCard1Tag'),
          specs: t(
            'aboutPage.workshopCard1Specs',
            'Gỗ lim nguyên khối & Đá xanh Thanh Hóa · Sơn then thủ công'
          ),
        },
        coords: '21.0358° N · 105.8336° E',
      },
      {
        num: '02',
        tabLabel: t('aboutPage.pillarsEyebrow', 'Nghệ Thuật Chế Tác'),
        eyebrow: 'DOSSIER 02 · JOINERY & BIOPETG',
        title: t('aboutPage.pillarsTitle'),
        subtitle: t('aboutPage.brandMeaningTitle'),
        quote: t('aboutPage.pillar1Title'),
        body: t('aboutPage.pillar1Desc'),
        highlights: [
          {
            label: t('aboutPage.pillar2Title'),
            text: t('aboutPage.pillar2Desc'),
            icon: ShieldCheck,
          },
          {
            label: t('aboutPage.pillar1Title'),
            text: t('aboutPage.pillar1Desc'),
            icon: Layers,
          },
        ],
        image: {
          src: VIETTORIA_IMAGES.curatedKhueVanCac,
          title: t('aboutPage.workshopCard2Title'),
          desc: t('aboutPage.workshopCard2Desc'),
          tag: t('aboutPage.workshopCard2Tag'),
          specs: t(
            'aboutPage.workshopCard2Specs',
            'Ghép mộng không keo · Khung sườn gỗ lim & Mái đao cong'
          ),
        },
        coords: '21.0286° N · 105.8355° E',
      },
      {
        num: '03',
        tabLabel: t('aboutPage.commitmentEyebrow', 'Bảo Tàng Số'),
        eyebrow: 'DOSSIER 03 · 3D & 6 NGÔN NGỮ',
        title: t('aboutPage.commitmentTitle'),
        subtitle: t('aboutPage.ctaTitle'),
        quote: t('aboutPage.pillar3Title'),
        body: t('aboutPage.commitmentDesc'),
        highlights: [
          {
            label: t('aboutPage.pillar3Title'),
            text: t('aboutPage.pillar3Desc'),
            icon: Headphones,
          },
          {
            label: t('aboutPage.ctaEyebrow'),
            text: t('aboutPage.ctaDesc'),
            icon: Compass,
          },
        ],
        image: {
          src: VIETTORIA_IMAGES.curatedNgoMon,
          title: t('aboutPage.workshopCard3Title'),
          desc: t('aboutPage.workshopCard3Desc'),
          tag: t('aboutPage.workshopCard3Tag'),
          specs: t(
            'aboutPage.workshopCard3Specs',
            'Hộp mỹ thuật vân dó ép kim · Kèm thẻ chứng thực độc bản & Audio Guide'
          ),
        },
        coords: '16.4676° N · 107.5791° E',
      },
    ],
    [t]
  );

  const current = chapters[activeTab] || chapters[0];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && previewData) {
        setPreviewData(null);
        return;
      }
      if (previewData) return;
      if (e.key === 'ArrowRight') {
        setActiveTab((prev) => Math.min(chapters.length - 1, prev + 1));
      } else if (e.key === 'ArrowLeft') {
        setActiveTab((prev) => Math.max(0, prev - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [chapters.length, previewData]);

  return (
    <div className="min-h-[calc(100dvh-64px)] bg-[#0D1C16] text-paper py-8 sm:py-12 px-4 sm:px-6 lg:px-8 flex flex-col justify-center">
      <div className="max-w-6xl mx-auto w-full space-y-6">
        {/* Top Clean Chapter Switcher */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-paper/15 pb-4">
          <div className="flex items-center gap-2.5 text-brass-light font-mono text-xs uppercase tracking-[0.22em]">
            <Compass className="w-4 h-4" />
            <span>{t('aboutPage.heroEyebrow', 'Sổ Khảo Cứu Viettoria')}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {chapters.map((ch, idx) => (
              <button
                key={ch.num}
                type="button"
                onClick={() => setActiveTab(idx)}
                className={`rounded-full px-4 py-1.5 font-mono text-xs transition-all ${
                  activeTab === idx
                    ? 'bg-brass text-forest font-bold shadow-sm'
                    : 'border border-paper/20 text-paper/75 hover:border-brass/60 hover:text-paper'
                }`}
              >
                {ch.num} · {ch.tabLabel}
              </button>
            ))}
          </div>
        </div>

        {/* Crisp Open Two-Page Archival Book (Zero Text Distortion) */}
        <div className="relative grid grid-cols-1 lg:grid-cols-2 rounded-xl overflow-hidden shadow-[0_28px_80px_rgba(0,0,0,0.6)] border border-brass/35 bg-[#FAF7F0] text-[#1B1E1B]">
          {/* Subtle Center Spine Shadow on Desktop */}
          <div
            className="hidden lg:block pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-10 z-10"
            style={{
              background:
                'linear-gradient(90deg, rgba(58,38,24,0) 0%, rgba(58,38,24,0.14) 50%, rgba(58,38,24,0) 100%)',
            }}
          />

          {/* LEFT PAGE: Clean Editorial Narrative */}
          <div className="p-7 sm:p-10 lg:p-12 flex flex-col justify-between bg-[#FAF7F0] border-b lg:border-b-0 lg:border-r border-[#D8CCB8] space-y-6">
            <div className="space-y-5">
              <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.2em] text-[#8F6E4A] font-semibold">
                <span>{current.eyebrow}</span>
                <span>{current.num} / 03</span>
              </div>

              <div>
                <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#142820] leading-tight">
                  {current.title}
                </h1>
                <p className="font-serif italic text-lg text-[#8F6E4A] mt-1">
                  {current.subtitle}
                </p>
              </div>

              <blockquote className="border-l-2 border-[#B88A38] pl-4 font-serif italic text-base sm:text-lg text-[#3B2B1D] leading-relaxed">
                {current.quote}
              </blockquote>

              <p className="text-sm sm:text-[15px] text-[#3B2B1D]/85 leading-relaxed">
                {current.body}
              </p>

              {/* Structured Highlights */}
              <div className="pt-2 space-y-3 border-t border-[#D8CCB8]">
                {current.highlights.map((item) => (
                  <div key={item.label} className="space-y-1">
                    <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-[#142820]">
                      {item.label}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#3B2B1D]/80 leading-relaxed">
                      {item.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Book Page Navigation Footer */}
            <div className="pt-4 border-t border-[#D8CCB8] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={activeTab === 0}
                  onClick={() => setActiveTab((p) => Math.max(0, p - 1))}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#142820]/25 px-3.5 py-1.5 font-mono text-xs font-semibold text-[#142820] hover:border-[#B88A38] disabled:opacity-35 disabled:cursor-default transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Trước</span>
                </button>
                <button
                  type="button"
                  disabled={activeTab === chapters.length - 1}
                  onClick={() => setActiveTab((p) => Math.min(chapters.length - 1, p + 1))}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#142820] px-3.5 py-1.5 font-mono text-xs font-semibold text-[#FAF7F0] hover:bg-[#1B382D] disabled:opacity-35 disabled:cursor-default transition-colors"
                >
                  <span>Tiếp</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <Link
                to="/collections"
                className="font-mono text-xs font-bold uppercase tracking-wider text-[#8F6E4A] hover:text-[#142820] border-b border-[#8F6E4A] pb-0.5 transition-colors"
              >
                {t('aboutPage.ctaButton', 'Xem bộ sưu tập')} →
              </Link>
            </div>
          </div>

          {/* RIGHT PAGE: Curated Atelier Plate + Interactive Hover Loupe */}
          <div className="p-7 sm:p-10 lg:p-12 flex flex-col justify-between bg-[#F3EBDD] space-y-5">
            <div className="flex items-center justify-between font-mono text-[10.5px] uppercase tracking-[0.2em] text-[#745C42]">
              <span>{current.image.tag}</span>
              <span>{current.coords}</span>
            </div>

            {/* Interactive Magnifier Photo Frame */}
            <div
              className="relative aspect-[4/3] overflow-hidden rounded-lg border border-[#B88A38]/40 bg-[#142820] shadow-md cursor-crosshair group"
              onMouseMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                const x = ((e.clientX - r.left) / r.width) * 100;
                const y = ((e.clientY - r.top) / r.height) * 100;
                setLoupe({ x, y, active: true });
              }}
              onMouseLeave={() => setLoupe((l) => ({ ...l, active: false }))}
              onClick={() => setPreviewData(current.image)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') setPreviewData(current.image);
              }}
            >
              <img
                src={current.image.src}
                alt={current.image.title}
                onError={(e) => handleImageFallback(e)}
                className="w-full h-full object-cover"
              />

              {/* Hover 2x Optical Loupe (Desktop) */}
              {loupe.active && (
                <div
                  className="hidden sm:block pointer-events-none absolute w-32 h-32 rounded-full border-4 border-[#D4AF37] shadow-2xl overflow-hidden"
                  style={{
                    left: `calc(${loupe.x}% - 64px)`,
                    top: `calc(${loupe.y}% - 64px)`,
                    backgroundImage: `url("${current.image.src}")`,
                    backgroundSize: '220%',
                    backgroundPosition: `${loupe.x}% ${loupe.y}%`,
                    backgroundRepeat: 'no-repeat',
                  }}
                />
              )}

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setPreviewData(current.image);
                }}
                className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-[#0D1C16]/85 border border-[#B88A38]/50 px-3 py-1.5 font-mono text-[10.5px] uppercase tracking-wider text-[#FAF7F0] hover:bg-[#B88A38] hover:text-[#0D1C16] transition-colors"
              >
                <ZoomIn className="w-3.5 h-3.5" />
                <span>{t('common.viewDetails', 'Phóng to')}</span>
              </button>
            </div>

            <div className="space-y-2 border-t border-[#D8CCB8] pt-4">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#142820]">
                  {current.image.title}
                </h3>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#8F6E4A] shrink-0">
                  1:120
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#3B2B1D]/80 leading-relaxed">
                {current.image.desc}
              </p>
              <p className="font-mono text-[11px] text-[#745C42] pt-1">
                ◇ {current.image.specs}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Museum Exhibition Lightbox Modal */}
      {previewData && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 sm:p-6 backdrop-blur-md"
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
