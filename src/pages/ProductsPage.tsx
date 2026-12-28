import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Box, MapPin, ArrowRight, Rotate3d } from 'lucide-react';
import { publicApi } from '../services/api';
import type { Product, Collection } from '../types';
import {
  resolve3DModelUrl,
  resolve3DPreview,
  resolveImageUrl,
  handleImageFallback,
} from '../utils/mediaResolver';
import { useLanguage } from '../contexts/LanguageContext';

export const ProductsPage: React.FC = () => {
  const { language, t, localizeProduct, localizeCollection } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [selectedCollectionId, setSelectedCollectionId] = useState<string>(
    searchParams.get('collection') || 'all'
  );
  const [searchQuery, setSearchQuery] = useState<string>(searchParams.get('q') || '');
  const [spotlightSlug, setSpotlightSlug] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const showroomRef = useRef<HTMLElement>(null);

  useEffect(() => {
    publicApi.getCollections(language).then(setCollections);
  }, [language]);

  useEffect(() => {
    let active = true;
    publicApi
      .getProducts(
        {
          collectionId: selectedCollectionId === 'all' ? undefined : selectedCollectionId,
          search: searchQuery.trim() || undefined,
        },
        language
      )
      .then((data) => {
        if (!active) return;
        setProducts(data);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedCollectionId, searchQuery, language]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setLoading(true);
    setSearchQuery(val);
    if (val) {
      searchParams.set('q', val);
    } else {
      searchParams.delete('q');
    }
    setSearchParams(searchParams);
  };

  const handleCollectionSelect = (id: string) => {
    setLoading(true);
    setSelectedCollectionId(id);
    if (id !== 'all') {
      searchParams.set('collection', id);
    } else {
      searchParams.delete('collection');
    }
    setSearchParams(searchParams);
  };

  const localizedProducts = products.map((p) => localizeProduct(p));
  const activeProduct =
    localizedProducts.find((p) => p.slug === spotlightSlug) || localizedProducts[0] || null;

  const inspectInShowroom = (slug: string) => {
    setSpotlightSlug(slug);
    showroomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="bg-paper min-h-screen">
      {/* LIVE INTERACTIVE 3D SPECIMEN SHOWROOM */}
      <section
        ref={showroomRef}
        className="bg-[#0B1611] text-paper border-b border-brass/30 relative overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-paper/15 pb-4 mb-8">
            <div className="inline-flex items-center gap-2 text-brass-light text-xs font-mono uppercase tracking-[0.22em] font-semibold">
              <Box className="w-4 h-4" />
              <span>{t('productsPage.eyebrow')}</span>
            </div>
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-paper/60">
              LIVE 3D SHOWROOM · SCALE 1:120
            </span>
          </div>

          {activeProduct ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Left 7 Cols: Interactive 3D Pedestal */}
              <div className="lg:col-span-7 space-y-4">
                <div className="relative aspect-[16/10] sm:aspect-[16/9] rounded-xl border border-brass/30 bg-[radial-gradient(circle_at_50%_45%,rgba(184,138,56,0.14),rgba(7,17,13,0.96))] overflow-hidden">
                  <model-viewer
                    key={`showroom-${activeProduct.slug}`}
                    src={resolve3DModelUrl(activeProduct.slug)}
                    poster={resolve3DPreview(activeProduct.slug)?.poster}
                    alt={activeProduct.name}
                    camera-controls
                    auto-rotate=""
                    rotation-per-second="12deg"
                    shadow-intensity="1.3"
                    exposure="1.08"
                    interaction-prompt="none"
                    style={{ width: '100%', height: '100%', backgroundColor: 'transparent' }}
                  />
                  <div className="pointer-events-none absolute left-4 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-forest-dark/80 border border-paper/15 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-paper/75">
                    <Rotate3d className="w-3.5 h-3.5 text-brass-light" />
                    <span>Kéo để xoay 360°</span>
                  </div>
                </div>

                {/* Quick Monument Switcher Pills */}
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                  {localizedProducts.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSpotlightSlug(p.slug)}
                      className={`whitespace-nowrap rounded-full px-3.5 py-1.5 font-mono text-[11px] font-semibold transition-all shrink-0 ${
                        p.slug === activeProduct.slug
                          ? 'bg-brass text-forest'
                          : 'border border-paper/15 text-paper/70 hover:border-brass/60 hover:text-paper'
                      }`}
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Right 5 Cols: Active Specimen Dossier */}
              <div className="lg:col-span-5 space-y-5">
                <div className="space-y-2">
                  <p className="font-mono text-xs uppercase tracking-[0.22em] text-brass-light">
                    {activeProduct.code} · {activeProduct.epoch}
                  </p>
                  <h1 className="font-serif text-3xl sm:text-5xl font-bold text-paper leading-tight">
                    {activeProduct.name}
                  </h1>
                  <p className="font-serif italic text-base text-paper/70">
                    {activeProduct.subName}
                  </p>
                </div>

                <p className="text-sm text-paper/80 leading-relaxed">
                  {activeProduct.shortDescription}
                </p>

                <div className="grid grid-cols-3 gap-3 border-y border-paper/15 py-4 font-mono">
                  <div>
                    <span className="block text-[10px] uppercase text-paper/50">
                      {t('product.specScale', 'Tỷ lệ')}
                    </span>
                    <span className="text-lg font-bold text-brass-light">
                      {activeProduct.modelSpecs.scale}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] uppercase text-paper/50">
                      {t('product.specParts', 'Cấu kiện')}
                    </span>
                    <span className="text-lg font-bold text-paper">
                      {activeProduct.modelSpecs.partsCount}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] uppercase text-paper/50">
                      {t('product.height', 'Cao')}
                    </span>
                    <span className="text-lg font-bold text-paper">
                      {activeProduct.modelSpecs.heightCm}cm
                    </span>
                  </div>
                </div>

                <div className="pt-1 flex flex-wrap items-center gap-3">
                  <Link
                    to={`/products/${activeProduct.slug}`}
                    className="inline-flex items-center gap-2 rounded-full bg-brass px-6 py-3 text-xs font-sans font-bold uppercase tracking-wider text-forest hover:bg-brass-light transition-colors"
                  >
                    <span>{t('common.learnMore', 'Mở hồ sơ & Lắp ráp 3D')}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <div className="py-12 text-center text-paper/70 font-serif text-xl">
              {t('productsPage.title')}
            </div>
          )}
        </div>
      </section>

      {/* HORIZONTAL SPECIMEN CATALOG & FILTER */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
        <div className="flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center border-b border-forest/15 pb-5">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 select-none">
            <button
              onClick={() => handleCollectionSelect('all')}
              className={`whitespace-nowrap px-3.5 py-1.5 text-xs font-mono tracking-wider transition-colors border rounded-full shrink-0 ${
                selectedCollectionId === 'all'
                  ? 'bg-forest text-paper border-forest font-semibold'
                  : 'bg-paper-warm text-charcoal border-paper-border hover:border-brass'
              }`}
            >
              {t('common.all', 'Tất Cả')} ({localizedProducts.length})
            </button>
            {collections.map((rawCol) => {
              const col = localizeCollection(rawCol);
              return (
                <button
                  key={col.id}
                  onClick={() => handleCollectionSelect(col.id)}
                  className={`whitespace-nowrap px-3.5 py-1.5 text-xs font-mono tracking-wider transition-colors border rounded-full shrink-0 ${
                    selectedCollectionId === col.id
                      ? 'bg-forest text-paper border-forest font-semibold'
                      : 'bg-paper-warm text-charcoal border-paper-border hover:border-brass'
                  }`}
                >
                  {col.name}
                </button>
              );
            })}
          </div>

          <div className="relative sm:min-w-[280px]">
            <Search className="w-4 h-4 text-charcoal-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder={t('common.search', 'Tìm kiếm tác phẩm, di tích...')}
              className="w-full pl-10 pr-8 py-2 bg-paper-warm border border-paper-border rounded-full focus:border-brass text-xs font-sans focus:outline-none transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setLoading(true);
                  setSearchQuery('');
                  searchParams.delete('q');
                  setSearchParams(searchParams);
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal-muted hover:text-forest p-1 text-xs"
                aria-label="Xóa tìm kiếm"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-32 heritage-shimmer border border-paper-border" />
            ))}
          </div>
        ) : localizedProducts.length === 0 ? (
          <div className="py-16 text-center space-y-3 bg-paper-warm border border-paper-border p-8">
            <p className="font-serif text-lg font-bold text-forest">{t('productsPage.notFoundTitle')}</p>
            <p className="text-xs text-charcoal-muted">{t('productsPage.notFoundDesc')}</p>
            <button
              onClick={() => {
                setLoading(true);
                setSelectedCollectionId('all');
                setSearchQuery('');
              }}
              className="px-4 py-2 bg-forest text-paper text-xs font-mono uppercase tracking-wider"
            >
              {t('productsPage.viewAllBtn')}
            </button>
          </div>
        ) : (
          <div className="divide-y divide-forest/15 border-t border-b border-forest/15">
            {localizedProducts.map((product, idx) => (
              <article
                key={product.id}
                className="group py-6 sm:py-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center hover:bg-paper-warm/70 px-3 -mx-3 transition-colors"
              >
                <div className="lg:col-span-1 font-mono text-xl font-bold text-brass">
                  {String(idx + 1).padStart(2, '0')}
                </div>

                <div className="lg:col-span-3">
                  <Link
                    to={`/products/${product.slug}`}
                    className="block aspect-[16/10] overflow-hidden border border-brass/30 bg-forest"
                  >
                    <img
                      src={resolveImageUrl(product.heroImage)}
                      alt={product.name}
                      onError={(e) => handleImageFallback(e)}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </Link>
                </div>

                <div className="lg:col-span-5 space-y-2">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-charcoal-muted">
                    <span className="text-brass-dark font-bold">{product.code}</span>
                    <span>·</span>
                    <span>{product.epoch}</span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-brass" />
                      {product.location}
                    </span>
                  </div>
                  <h2 className="font-serif text-2xl sm:text-3xl font-bold text-forest group-hover:text-brass-dark transition-colors">
                    <Link to={`/products/${product.slug}`}>{product.name}</Link>
                  </h2>
                  <p className="text-xs sm:text-sm text-charcoal/80 line-clamp-2 leading-relaxed">
                    {product.shortDescription}
                  </p>
                </div>

                <div className="lg:col-span-3 flex flex-wrap lg:flex-col items-start lg:items-end justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => inspectInShowroom(product.slug)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-forest/25 bg-paper px-3.5 py-1.5 font-mono text-[11px] font-semibold text-forest hover:border-brass hover:bg-forest hover:text-brass-light transition-colors"
                  >
                    <Rotate3d className="w-3.5 h-3.5" />
                    <span>Xem 3D ở trên</span>
                  </button>
                  <Link
                    to={`/products/${product.slug}`}
                    className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider font-bold text-forest hover:text-brass-dark"
                  >
                    <span>{t('common.learnMore', 'Chi tiết')}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-brass" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductsPage;
