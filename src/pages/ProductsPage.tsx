import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Box, MapPin, ArrowRight, LayoutGrid, List } from 'lucide-react';
import { publicApi } from '../services/api';
import type { Product, Collection } from '../types';
import { resolveImageUrl, handleImageFallback } from '../utils/mediaResolver';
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
  const [viewMode, setViewMode] = useState<'grid' | 'index'>('grid');
  const [loading, setLoading] = useState(true);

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

  return (
    <div className="bg-paper min-h-screen">
      {/* Architectural Blueprint Header Band */}
      <section
        className="relative bg-forest-dark text-paper border-b border-brass/30 overflow-hidden"
        style={{
          backgroundImage:
            'linear-gradient(90deg, rgba(184,138,56,0.06) 1px, transparent 1px), linear-gradient(rgba(184,138,56,0.06) 1px, transparent 1px)',
          backgroundSize: '32px 32px',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8 space-y-4">
              <div className="inline-flex items-center gap-2 border border-brass/40 bg-forest/70 px-3 py-1 text-[11px] font-mono uppercase tracking-[0.22em] text-brass-light">
                <Box className="w-3.5 h-3.5" />
                <span>{t('productsPage.eyebrow')}</span>
              </div>
              <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-bold text-paper leading-[1.08] tracking-tight">
                {t('productsPage.title')}
              </h1>
              <p className="text-sm sm:text-base text-paper/75 max-w-2xl leading-relaxed">
                {t('productsPage.subtitle')}
              </p>
            </div>

            <div className="lg:col-span-4 flex lg:justify-end">
              <div className="w-full sm:w-auto border border-brass/35 bg-forest/80 px-5 py-4 font-mono text-xs space-y-2">
                <div className="flex items-center justify-between gap-8 text-paper/60 uppercase tracking-widest text-[10px]">
                  <span>ARCHIVE SPEC</span>
                  <span className="text-brass-light">1:120</span>
                </div>
                <div className="h-px bg-paper/15" />
                <div className="flex items-baseline justify-between gap-8">
                  <span className="text-paper/70 uppercase tracking-wider text-[11px]">
                    {t('common.monumentCount', 'Tác phẩm')}
                  </span>
                  <span className="font-serif text-2xl font-bold text-brass-light">
                    {String(products.length).padStart(2, '0')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Architectural Instrument Filter Bar */}
        <div className="flex flex-col lg:flex-row gap-3.5 justify-between items-stretch lg:items-center p-3.5 sm:p-4 bg-paper-warm border border-forest/15 relative">
          <span className="pointer-events-none absolute -top-px -left-px h-2.5 w-2.5 border-t-2 border-l-2 border-brass" />
          <span className="pointer-events-none absolute -bottom-px -right-px h-2.5 w-2.5 border-b-2 border-r-2 border-brass" />

          {/* Collection Filter Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1 select-none">
            <button
              onClick={() => handleCollectionSelect('all')}
              className={`whitespace-nowrap px-3 py-1.5 text-xs font-mono tracking-wider transition-colors border shrink-0 ${
                selectedCollectionId === 'all'
                  ? 'bg-forest text-paper border-forest font-semibold'
                  : 'bg-paper text-charcoal border-paper-border hover:border-brass'
              }`}
            >
              {t('common.all', 'Tất Cả')} ({products.length})
            </button>
            {collections.map((rawCol) => {
              const col = localizeCollection(rawCol);
              return (
                <button
                  key={col.id}
                  onClick={() => handleCollectionSelect(col.id)}
                  className={`whitespace-nowrap px-3 py-1.5 text-xs font-mono tracking-wider transition-colors border shrink-0 ${
                    selectedCollectionId === col.id
                      ? 'bg-forest text-paper border-forest font-semibold'
                      : 'bg-paper text-charcoal border-paper-border hover:border-brass'
                  }`}
                >
                  {col.name}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2.5">
            {/* Search Input */}
            <div className="relative flex-1 sm:min-w-[260px]">
              <Search className="w-4 h-4 text-charcoal-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={handleSearchChange}
                placeholder={t('common.search', 'Tìm kiếm tác phẩm, di tích...')}
                className="w-full pl-9 pr-8 py-2 bg-paper border border-paper-border focus:border-brass text-xs font-sans focus:outline-none transition-colors"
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
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-charcoal-muted hover:text-forest p-1 text-xs"
                  aria-label="Xóa tìm kiếm"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Grid / Index View Toggle */}
            <div className="flex items-center border border-paper-border bg-paper shrink-0">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-2 transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-forest text-brass-light'
                    : 'text-charcoal-muted hover:text-forest'
                }`}
                aria-label="Chế độ lưới"
                title="Lưới trưng bày"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('index')}
                className={`p-2 transition-colors ${
                  viewMode === 'index'
                    ? 'bg-forest text-brass-light'
                    : 'text-charcoal-muted hover:text-forest'
                }`}
                aria-label="Chế độ bảng chỉ mục"
                title="Chỉ mục kỹ thuật"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Loading / Empty / Content */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-paper-warm border border-paper-border overflow-hidden space-y-4">
                <div className="aspect-[16/10] heritage-shimmer" />
                <div className="p-6 space-y-3">
                  <div className="h-4 w-24 heritage-shimmer" />
                  <div className="h-6 w-3/4 heritage-shimmer" />
                  <div className="h-3 w-full heritage-shimmer" />
                </div>
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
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
        ) : viewMode === 'index' ? (
          /* Technical Ledger Index Mode */
          <div className="border border-forest/20 bg-paper-warm divide-y divide-forest/15">
            <div className="hidden md:grid grid-cols-12 gap-4 px-5 py-3 bg-forest/5 font-mono text-[10.5px] uppercase tracking-[0.2em] text-charcoal-muted">
              <div className="col-span-1">STT</div>
              <div className="col-span-5">Công trình</div>
              <div className="col-span-3">Niên đại & Địa điểm</div>
              <div className="col-span-1">Tỷ lệ</div>
              <div className="col-span-2 text-right">Hồ sơ</div>
            </div>
            {products.map((rawProduct, idx) => {
              const product = localizeProduct(rawProduct);
              return (
                <Link
                  key={product.id}
                  to={`/products/${product.slug}`}
                  className="group grid grid-cols-1 md:grid-cols-12 gap-4 items-center px-5 py-4 hover:bg-paper-card transition-colors"
                >
                  <div className="md:col-span-1 font-mono text-xs font-bold text-brass">
                    {String(idx + 1).padStart(2, '0')}
                  </div>
                  <div className="md:col-span-5 flex items-center gap-4">
                    <img
                      src={resolveImageUrl(product.heroImage)}
                      alt={product.name}
                      onError={(e) => handleImageFallback(e)}
                      className="w-16 h-12 object-cover border border-brass/30 bg-forest shrink-0"
                    />
                    <div className="min-w-0">
                      <h2 className="font-serif text-lg font-bold text-forest group-hover:text-brass-dark transition-colors truncate">
                        {product.name}
                      </h2>
                      <p className="text-xs font-serif italic text-charcoal-muted truncate">
                        {product.subName}
                      </p>
                    </div>
                  </div>
                  <div className="md:col-span-3 text-xs font-mono text-charcoal/75 space-y-0.5">
                    <div className="text-forest font-semibold">{product.epoch}</div>
                    <div className="truncate text-charcoal-muted">{product.location}</div>
                  </div>
                  <div className="md:col-span-1 font-mono text-xs font-bold text-forest">
                    {product.modelSpecs.scale}
                  </div>
                  <div className="md:col-span-2 flex md:justify-end items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-forest font-bold group-hover:text-brass">
                    <span>{t('common.learnMore', 'Chi tiết')}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          /* Framed Blueprint Specimen Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {products.map((rawProduct, idx) => {
              const product = localizeProduct(rawProduct);
              return (
                <article
                  key={product.id}
                  className="group relative bg-paper-warm border border-forest/15 hover:border-brass transition-all duration-300 flex flex-col justify-between shadow-xs hover:shadow-xl"
                >
                  {/* L-shaped architectural corner ticks */}
                  <span className="pointer-events-none absolute -top-px -left-px h-3 w-3 border-t-2 border-l-2 border-brass/70 opacity-0 group-hover:opacity-100 transition-opacity" />
                  <span className="pointer-events-none absolute -bottom-px -right-px h-3 w-3 border-b-2 border-r-2 border-brass/70 opacity-0 group-hover:opacity-100 transition-opacity" />

                  <div>
                    {/* Top Spec Strip */}
                    <div className="flex items-center justify-between px-4 py-2.5 border-b border-forest/10 font-mono text-[10.5px] uppercase tracking-[0.18em]">
                      <span className="text-brass font-bold">
                        SPEC {String(idx + 1).padStart(2, '0')} · {product.code}
                      </span>
                      <span className="text-charcoal-muted">{product.modelSpecs.scale}</span>
                    </div>

                    {/* Visual Stage */}
                    <div
                      className={`aspect-[16/10] overflow-hidden relative ${
                        product.heroImage?.includes('laugac') || product.slug?.includes('lau-gac')
                          ? 'bg-white'
                          : 'bg-forest'
                      }`}
                    >
                      <img
                        src={resolveImageUrl(product.heroImage)}
                        alt={product.name}
                        onError={(e) => handleImageFallback(e)}
                        className={`w-full h-full transition-transform duration-700 ${
                          product.heroImage?.includes('laugac') || product.slug?.includes('lau-gac')
                            ? 'object-contain p-2 group-hover:scale-105'
                            : 'object-cover brightness-105 group-hover:scale-[1.04]'
                        }`}
                      />
                      {product.isHeroRelease ? (
                        <div className="absolute bottom-2.5 left-2.5 bg-brass text-forest px-2.5 py-0.5 text-[10px] font-mono uppercase font-bold">
                          ✦ Hero Release
                        </div>
                      ) : (
                        <div className="absolute bottom-2.5 left-2.5 bg-forest-dark/85 text-paper/90 px-2.5 py-0.5 text-[10px] font-mono uppercase border border-brass/30">
                          {t('productsPage.archivalResearch')}
                        </div>
                      )}
                    </div>

                    {/* Body */}
                    <div className="p-5 sm:p-6 space-y-3">
                      <div className="flex items-center gap-2 text-[11px] font-mono text-charcoal-muted">
                        <MapPin className="w-3.5 h-3.5 text-brass shrink-0" />
                        <span className="truncate">{product.location}</span>
                      </div>

                      <div>
                        <h2 className="font-serif text-2xl font-bold text-forest group-hover:text-brass-dark transition-colors leading-snug">
                          {product.name}
                        </h2>
                        <p className="text-xs font-serif italic text-brass-dark mt-0.5">
                          {product.subName}
                        </p>
                      </div>

                      <p className="text-xs sm:text-sm text-charcoal/80 line-clamp-2 leading-relaxed">
                        {product.shortDescription}
                      </p>

                      <div className="pt-3 grid grid-cols-3 gap-2 text-[11px] font-mono border-t border-forest/10">
                        <div>
                          <span className="block text-[9.5px] uppercase text-charcoal-muted">
                            {t('product.specScale', 'Tỷ lệ')}
                          </span>
                          <span className="text-forest font-bold">{product.modelSpecs.scale}</span>
                        </div>
                        <div>
                          <span className="block text-[9.5px] uppercase text-charcoal-muted">
                            {t('product.specParts', 'Cấu kiện')}
                          </span>
                          <span className="text-brass-dark font-bold">{product.modelSpecs.partsCount}</span>
                        </div>
                        <div>
                          <span className="block text-[9.5px] uppercase text-charcoal-muted">
                            {t('product.height', 'Cao')}
                          </span>
                          <span className="text-forest font-bold">{product.modelSpecs.heightCm}cm</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="px-5 sm:px-6 py-3.5 border-t border-forest/10 bg-paper/60 flex items-center justify-between">
                    <span className="text-[11px] font-mono text-charcoal-muted">{product.epoch}</span>
                    <Link
                      to={`/products/${product.slug}`}
                      className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-forest font-bold group-hover:text-brass-dark transition-colors"
                    >
                      <span>{t('common.learnMore', 'Khám phá chi tiết')}</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform text-brass" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductsPage;
