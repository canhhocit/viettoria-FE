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

  const leadBlog = filteredBlogs[0];
  const indexBlogs = filteredBlogs.slice(1, 5);
  const restBlogs = filteredBlogs.slice(5);

  return (
    <div className="bg-paper min-h-screen py-10 sm:py-16 lg:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-14">
        {/* Archival Broadsheet Masthead */}
        <header className="border-t-2 border-b border-forest/80 py-6 sm:py-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono uppercase tracking-[0.24em] text-brass-dark font-semibold border-b border-paper-border pb-3">
            <span className="flex items-center gap-2">
              <FileText className="w-3.5 h-3.5 text-brass" />
              <span>{t('blogsPage.eyebrow')}</span>
            </span>
            <span className="text-charcoal-muted">VIETTORIA ARCHIVE · JOURNAL</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            <h1 className="lg:col-span-7 font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-forest leading-[1.06] tracking-tight">
              {t('blogsPage.title')}
            </h1>
            <p className="lg:col-span-5 text-sm sm:text-base text-charcoal/80 leading-relaxed">
              {t('blogsPage.desc')}
            </p>
          </div>
        </header>

        {/* Minimal Underlined Category Tabs */}
        <div className="flex flex-wrap items-center gap-5 border-b border-paper-border pb-3">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`pb-2 -mb-3.5 font-mono text-xs uppercase tracking-[0.18em] transition-colors border-b-2 ${
                selectedCategory === cat
                  ? 'border-brass text-forest font-bold'
                  : 'border-transparent text-charcoal-muted hover:text-forest'
              }`}
            >
              {cat === 'all' ? t('blogsPage.allPosts') : cat}
            </button>
          ))}
        </div>

        {/* Reading Room Spread */}
        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-4">
              <div className="aspect-[16/9] heritage-shimmer" />
              <div className="h-8 w-3/4 heritage-shimmer" />
              <div className="h-4 w-full heritage-shimmer" />
            </div>
            <div className="lg:col-span-4 space-y-4">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-24 heritage-shimmer" />
              ))}
            </div>
          </div>
        ) : filteredBlogs.length === 0 ? (
          <div className="py-16 text-center border border-paper-border bg-paper-warm">
            <p className="font-serif text-xl text-forest">
              {t('blogsPage.empty', 'Chưa có bài viết trong chuyên mục này.')}
            </p>
          </div>
        ) : (
          <div className="space-y-14">
            {/* Lead Essay (8 cols) + Mono Index Sidebar (4 cols) */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              {leadBlog && (
                <article className="lg:col-span-8 group space-y-5 lg:pr-6 lg:border-r lg:border-paper-border">
                  <Link
                    to={`/blogs/${leadBlog.slug}`}
                    className="block aspect-[16/9] overflow-hidden border border-brass/30 bg-forest"
                  >
                    <img
                      src={resolveImageUrl(leadBlog.coverImage)}
                      alt={leadBlog.title}
                      onError={(e) => handleImageFallback(e)}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  </Link>

                  <div className="flex flex-wrap items-center gap-4 text-[11px] font-mono uppercase tracking-[0.2em] text-charcoal-muted">
                    <span className="text-brass-dark font-bold">{leadBlog.category}</span>
                    <span>·</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {leadBlog.readTime}
                    </span>
                    <span>·</span>
                    <span className="flex items-center gap-1">
                      <User className="w-3 h-3 text-brass" />
                      {leadBlog.author}
                    </span>
                  </div>

                  <h2 className="font-serif text-3xl sm:text-4xl font-bold text-forest leading-tight group-hover:text-brass-dark transition-colors">
                    <Link to={`/blogs/${leadBlog.slug}`}>{leadBlog.title}</Link>
                  </h2>

                  <p className="text-base text-charcoal/85 leading-relaxed">
                    {leadBlog.excerpt}
                  </p>

                  <Link
                    to={`/blogs/${leadBlog.slug}`}
                    className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-forest font-bold border-b border-forest pb-1 hover:text-brass-dark hover:border-brass-dark transition-colors"
                  >
                    <span>{t('blogsPage.readMore')}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </article>
              )}

              {/* Mono Index Sidebar */}
              <aside className="lg:col-span-4 space-y-4">
                <div className="border-b-2 border-forest pb-2 flex items-center justify-between">
                  <span className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-forest">
                    Mục Lục Khảo Cứu
                  </span>
                  <span className="font-mono text-[10px] text-brass-dark">INDEX</span>
                </div>

                <div className="divide-y divide-paper-border">
                  {indexBlogs.map((blog, idx) => (
                    <article key={blog.id} className="py-5 group">
                      <div className="flex items-center justify-between text-[10.5px] font-mono uppercase tracking-[0.18em] text-charcoal-muted mb-2">
                        <span className="text-brass-dark font-bold">
                          0{idx + 2} · {blog.category}
                        </span>
                        <span>{blog.readTime}</span>
                      </div>
                      <h3 className="font-serif text-xl font-bold text-forest leading-snug group-hover:text-brass-dark transition-colors">
                        <Link to={`/blogs/${blog.slug}`}>{blog.title}</Link>
                      </h3>
                      <p className="mt-2 text-xs text-charcoal/75 line-clamp-2 leading-relaxed">
                        {blog.excerpt}
                      </p>
                    </article>
                  ))}
                </div>
              </aside>
            </section>

            {/* Remaining Articles in Clean Broadsheet Columns */}
            {restBlogs.length > 0 && (
              <section className="border-t border-paper-border pt-10 grid grid-cols-1 md:grid-cols-2 gap-10">
                {restBlogs.map((blog) => (
                  <article
                    key={blog.id}
                    className="group grid grid-cols-1 sm:grid-cols-12 gap-5 items-start border-b border-paper-border pb-8"
                  >
                    <Link
                      to={`/blogs/${blog.slug}`}
                      className="sm:col-span-5 aspect-[4/3] overflow-hidden border border-paper-border bg-forest"
                    >
                      <img
                        src={resolveImageUrl(blog.coverImage)}
                        alt={blog.title}
                        onError={(e) => handleImageFallback(e)}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </Link>
                    <div className="sm:col-span-7 space-y-2.5">
                      <div className="flex items-center gap-3 text-[10.5px] font-mono uppercase tracking-wider text-brass-dark font-bold">
                        <span>{blog.category}</span>
                        <span className="text-charcoal-muted font-normal">· {blog.readTime}</span>
                      </div>
                      <h3 className="font-serif text-xl font-bold text-forest leading-snug group-hover:text-brass-dark transition-colors">
                        <Link to={`/blogs/${blog.slug}`}>{blog.title}</Link>
                      </h3>
                      <p className="text-xs text-charcoal/80 line-clamp-2 leading-relaxed">
                        {blog.excerpt}
                      </p>
                    </div>
                  </article>
                ))}
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default BlogsPage;
