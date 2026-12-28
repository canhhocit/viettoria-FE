import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, ArrowRight, Clock, User } from 'lucide-react';
import { publicApi } from '../services/api';
import type { BlogPost } from '../types';
import { resolveImageUrl, handleImageFallback } from '../utils/mediaResolver';
import { useLanguage } from '../contexts/LanguageContext';

export const BlogsPage: React.FC = () => {
  const { language, t, localizeBlog } = useLanguage();
  const [rawBlogs, setRawBlogs] = useState<BlogPost[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    publicApi.getBlogs(language).then((data) => {
      if (!active) return;
      setRawBlogs(data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [language]);

  const blogs = (rawBlogs || []).map((b) => localizeBlog(b));
  const categories = ['all', ...Array.from(new Set(blogs.map((b) => b.category)))];

  const filteredBlogs =
    selectedCategory === 'all'
      ? blogs
      : blogs.filter((b) => b.category === selectedCategory);

  const coverBlog = filteredBlogs[0];
  const bentoBlogs = filteredBlogs.slice(1);

  return (
    <div className="bg-paper min-h-screen">
      {/* FULL-BLEED CINEMATIC MAGAZINE COVER */}
      <section className="relative min-h-[66vh] bg-forest-dark text-paper flex items-end overflow-hidden">
        {coverBlog && (
          <img
            src={resolveImageUrl(coverBlog.coverImage)}
            alt={coverBlog.title}
            onError={(e) => handleImageFallback(e)}
            className="absolute inset-0 h-full w-full object-cover opacity-45"
          />
        )}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(0deg, rgba(13,28,22,0.96) 0%, rgba(13,28,22,0.62) 55%, rgba(13,28,22,0.4) 100%)',
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-12 pb-16 sm:pb-20 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-paper/20 pb-4">
            <div className="inline-flex items-center gap-2 text-brass-light text-xs font-mono uppercase tracking-[0.24em] font-semibold">
              <FileText className="w-4 h-4" />
              <span>{t('blogsPage.eyebrow')}</span>
            </div>
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-paper/65">
              VIETTORIA JOURNAL · COVER STORY
            </span>
          </div>

          {coverBlog ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
              <div className="lg:col-span-8 space-y-4">
                <div className="flex flex-wrap items-center gap-3 text-xs font-mono uppercase tracking-wider text-brass-light">
                  <span className="bg-brass text-forest px-2.5 py-0.5 font-bold">
                    {coverBlog.category}
                  </span>
                  <span className="flex items-center gap-1 text-paper/80">
                    <Clock className="w-3.5 h-3.5" />
                    {coverBlog.readTime}
                  </span>
                  <span className="flex items-center gap-1 text-paper/80">
                    <User className="w-3.5 h-3.5 text-brass-light" />
                    {coverBlog.author}
                  </span>
                </div>

                <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-bold text-paper leading-[1.08]">
                  <Link to={`/blogs/${coverBlog.slug}`} className="hover:text-brass-light transition-colors">
                    {coverBlog.title}
                  </Link>
                </h1>

                <p className="text-sm sm:text-lg text-paper/80 max-w-2xl leading-relaxed">
                  {coverBlog.excerpt}
                </p>
              </div>

              <div className="lg:col-span-4 flex lg:justify-end">
                <Link
                  to={`/blogs/${coverBlog.slug}`}
                  className="inline-flex items-center gap-2 rounded-full bg-brass px-6 py-3 text-xs font-sans font-bold uppercase tracking-wider text-forest hover:bg-brass-light transition-colors"
                >
                  <span>{t('blogsPage.readMore')}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <h1 className="font-serif text-4xl sm:text-5xl font-bold text-paper">
                {t('blogsPage.title')}
              </h1>
              <p className="text-base text-paper/80 max-w-2xl">{t('blogsPage.desc')}</p>
            </div>
          )}
        </div>
      </section>

      {/* FLOATING CATEGORY FILTER BAR */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 relative z-20">
        <div className="bg-paper-warm border border-brass/35 shadow-lg px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-mono uppercase tracking-wider transition-colors ${
                  selectedCategory === cat
                    ? 'bg-forest text-brass-light font-bold'
                    : 'text-charcoal hover:bg-paper-card'
                }`}
              >
                {cat === 'all' ? t('blogsPage.allPosts') : cat}
              </button>
            ))}
          </div>
          <span className="font-mono text-[11px] uppercase tracking-widest text-charcoal-muted">
            {filteredBlogs.length} {t('blogsPage.title', 'Bài khảo cứu')}
          </span>
        </div>
      </div>

      {/* ASYMMETRIC EDITORIAL BENTO SPREAD */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-7 h-80 heritage-shimmer" />
            <div className="md:col-span-5 h-80 heritage-shimmer" />
          </div>
        ) : bentoBlogs.length === 0 && !coverBlog ? (
          <div className="py-16 text-center border border-paper-border bg-paper-warm">
            <p className="font-serif text-xl text-forest">
              {t('blogsPage.empty', 'Chưa có bài viết trong chuyên mục này.')}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            {bentoBlogs.map((blog, idx) => {
              const isWideDark = idx % 3 === 0;
              return (
                <article
                  key={blog.id}
                  className={`group overflow-hidden border transition-all flex flex-col justify-between ${
                    isWideDark
                      ? 'md:col-span-7 bg-forest-dark text-paper border-brass/35'
                      : 'md:col-span-5 bg-paper-warm text-ink border-forest/15 hover:border-brass'
                  }`}
                >
                  <div>
                    <Link
                      to={`/blogs/${blog.slug}`}
                      className="block aspect-[16/9] overflow-hidden bg-forest"
                    >
                      <img
                        src={resolveImageUrl(blog.coverImage)}
                        alt={blog.title}
                        onError={(e) => handleImageFallback(e)}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </Link>

                    <div className="p-6 sm:p-8 space-y-3">
                      <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.18em]">
                        <span className={isWideDark ? 'text-brass-light font-bold' : 'text-brass-dark font-bold'}>
                          {String(idx + 2).padStart(2, '0')} · {blog.category}
                        </span>
                        <span className={isWideDark ? 'text-paper/65' : 'text-charcoal-muted'}>
                          {blog.readTime}
                        </span>
                      </div>

                      <h2
                        className={`font-serif text-2xl sm:text-3xl font-bold leading-snug transition-colors ${
                          isWideDark
                            ? 'text-paper group-hover:text-brass-light'
                            : 'text-forest group-hover:text-brass-dark'
                        }`}
                      >
                        <Link to={`/blogs/${blog.slug}`}>{blog.title}</Link>
                      </h2>

                      <p
                        className={`text-sm line-clamp-3 leading-relaxed ${
                          isWideDark ? 'text-paper/80' : 'text-charcoal/80'
                        }`}
                      >
                        {blog.excerpt}
                      </p>
                    </div>
                  </div>

                  <div
                    className={`px-6 sm:px-8 py-4 border-t flex items-center justify-between text-xs font-mono ${
                      isWideDark
                        ? 'border-paper/15 text-paper/70'
                        : 'border-forest/10 text-charcoal-muted'
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-brass" />
                      {blog.author}
                    </span>
                    <Link
                      to={`/blogs/${blog.slug}`}
                      className={`inline-flex items-center gap-1.5 font-bold uppercase tracking-wider ${
                        isWideDark ? 'text-brass-light' : 'text-forest hover:text-brass-dark'
                      }`}
                    >
                      <span>{t('blogsPage.readMore')}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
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

export default BlogsPage;
