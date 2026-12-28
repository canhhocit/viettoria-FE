import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Lenis from 'lenis';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { publicApi } from '../services/api';
import type { Product, Collection, BlogPost } from '../types';
import { FALLBACK_BLOGS, FALLBACK_COLLECTIONS, FALLBACK_PRODUCTS } from '../data/fallbackData';
import {
  resolve3DPreview,
  resolveImageUrl,
  handleImageFallback,
  VIETTORIA_IMAGES,
} from '../utils/mediaResolver';
import { useLanguage } from '../contexts/LanguageContext';
import { Hero3DCanvas } from '../components/home/Hero3DCanvas';
import { LoadRevealBars } from '../components/home/LoadRevealBars';
import { SplitChars } from '../components/home/SplitChars';
import '../styles/home-cliff.css';

const clamp = (v: number, min = 0, max = 1) => (v < min ? min : v > max ? max : v);

const imageFor = (path?: string | null, slug?: string) =>
  resolveImageUrl(path || (slug ? resolve3DPreview(slug)?.poster : undefined));

const SCRAMBLE_GLYPHS = '!<>-_\\/[]{}=+*^?#ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function splitTitleTwoLines(name: string): [string, string] {
  const words = name.trim().split(/\s+/);
  if (words.length <= 1) return [name, 'VIETTORIA'];
  const mid = Math.ceil(words.length / 2);
  return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
}

function useReducedMotionPreference() {
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reducedMotion;
}

export const HomePage: React.FC = () => {
  const { language, t, localizeProduct, localizeCollection, localizeBlog } = useLanguage();
  const prefersReducedMotion = useReducedMotionPreference();

  const initialHero =
    FALLBACK_PRODUCTS.find((p) => p.isHeroRelease) || FALLBACK_PRODUCTS[0];
  const [heroProduct, setHeroProduct] = useState<Product | null>(initialHero || null);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>(
    FALLBACK_PRODUCTS.filter((p) => !p.isHeroRelease)
  );
  const [collections, setCollections] = useState<Collection[]>(FALLBACK_COLLECTIONS);
  const [blogs, setBlogs] = useState<BlogPost[]>(FALLBACK_BLOGS);

  const [heroReady, setHeroReady] = useState(false);
  const [introDone, setIntroDone] = useState(false);
  const [copyAIn, setCopyAIn] = useState(false);
  const [copyBIn, setCopyBIn] = useState(false);
  const [activeStage, setActiveStage] = useState(0);

  // DOM & Animation Refs (no setState inside rAF scroll ticks)
  const homeRootRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const scrimLRef = useRef<HTMLDivElement>(null);
  const copyARef = useRef<HTMLDivElement>(null);
  const copyAFadeRef = useRef<HTMLParagraphElement>(null);
  const copyBRef = useRef<HTMLDivElement>(null);
  const copyBFadeElsRef = useRef<HTMLElement[]>([]);

  const hero3DRenderRef = useRef<((heroP: number, now: number) => void) | null>(null);
  const heroPShowRef = useRef(0);
  const introDoneRef = useRef(false);
  const copyAStateRef = useRef(false);
  const copyBStateRef = useRef(false);

  const galleryRef = useRef<HTMLElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const txtRefs = useRef<(HTMLDivElement | null)[]>([]);
  const titleRefs = useRef<(HTMLHeadingElement | null)[]>([]);
  const valRefs = useRef<(HTMLDivElement | null)[]>([]);
  const progBarRef = useRef<HTMLElement>(null);
  const activeSlideRef = useRef(-1);
  const glitchTimerRef = useRef<number>(0);

  const processRef = useRef<HTMLElement>(null);
  const stageRefs = useRef<(HTMLDivElement | null)[]>([]);
  const pcardLayerHostRef = useRef<HTMLDivElement>(null);
  const activeStageRef = useRef(0);
  const wipeCleanupRef = useRef<number>(0);

  const bandRef = useRef<HTMLElement>(null);
  const bandImgRef = useRef<HTMLDivElement>(null);
  const bandWashRef = useRef<HTMLDivElement>(null);

  const lenisRef = useRef<Lenis | null>(null);

  const storyProducts = useMemo(() => {
    const combined = [...(heroProduct ? [heroProduct] : []), ...featuredProducts];
    const unique = [...new Map(combined.map((p) => [p.id, p])).values()];
    FALLBACK_PRODUCTS.forEach((fb) => {
      if (!unique.some((p) => p.id === fb.id || p.slug === fb.slug)) {
        unique.push(fb);
      }
    });
    return unique.slice(0, 6).map((p) => localizeProduct(p));
  }, [featuredProducts, heroProduct, localizeProduct]);

  const processStages = useMemo(
    () => [
      {
        badge: '01',
        label: t('home.proc1Label', 'Giai đoạn / Khảo cứu'),
        h1: t('home.proc1H1', 'Khởi nguồn từ bản vẽ'),
        h2: t('home.proc1H2', 'và tư liệu cổ.'),
        desc: t(
          'home.proc1Desc',
          'Đo vẽ tỷ lệ chuẩn xác từ hiện vật, đối chiếu văn tự và ảnh tư liệu thế kỷ XIX để giữ trọn thần thái nguyên bản của từng công trình.'
        ),
        bullets: [
          t('home.proc1B1', 'Khảo sát tỷ lệ 1:120'),
          t('home.proc1B2', 'Đối chiếu tư liệu lịch sử'),
          t('home.proc1B3', 'Phác thảo kết cấu'),
        ],
        image: VIETTORIA_IMAGES.curatedKhueVanCac,
        capTitle: t('home.proc1CapTitle', 'Khuê Văn Các'),
        capSub: t('home.proc1CapSub', 'Khảo cứu tỷ lệ · 1805'),
      },
      {
        badge: '02',
        label: t('home.proc2Label', 'Giai đoạn / Kết cấu'),
        h1: t('home.proc2H1', 'Dựng vững khung xương'),
        h2: t('home.proc2H2', 'từ từng mộng gỗ.'),
        desc: t(
          'home.proc2Desc',
          'Hệ vì kèo, đấu củng và mái đao được tách lớp mô-đun khoa học, giúp người chơi tự tay lắp ghép và thấu hiểu triết lý kiến trúc Đại Việt.'
        ),
        bullets: [
          t('home.proc2B1', 'Kết cấu mộng âm dương'),
          t('home.proc2B2', 'Tách lớp từng tầng mái'),
          t('home.proc2B3', 'Kiểm định khớp nối'),
        ],
        image: VIETTORIA_IMAGES.curatedAssemblyMong,
        capTitle: t('home.proc2CapTitle', 'Hệ Mộng Gỗ'),
        capSub: t('home.proc2CapSub', 'Giải phẫu kết cấu 3D'),
      },
      {
        badge: '03',
        label: t('home.proc3Label', 'Giai đoạn / Chế tác'),
        h1: t('home.proc3H1', 'Từ vật liệu sinh thái'),
        h2: t('home.proc3H2', 'đến từng gờ ngói.'),
        desc: t(
          'home.proc3Desc',
          'Chế tác bằng nhựa kỹ thuật BioPETG an toàn, bền màu trên 15 năm, hoàn thiện phủ sáp mờ và chấm điểm thếp vàng thủ công.'
        ),
        bullets: [
          t('home.proc3B1', 'Nhựa sinh thái BioPETG'),
          t('home.proc3B2', 'Hoàn thiện thủ công'),
          t('home.proc3B3', 'Đóng hộp mỹ thuật'),
        ],
        image: VIETTORIA_IMAGES.curatedChuaMotCot,
        capTitle: t('home.proc3CapTitle', 'Chùa Một Cột'),
        capSub: t('home.proc3CapSub', 'Hoàn thiện thủ công'),
      },
      {
        badge: '04',
        label: t('home.proc4Label', 'Giai đoạn / Số hóa'),
        h1: t('home.proc4H1', 'Một chạm mở ra'),
        h2: t('home.proc4H2', 'bảo tàng sống động.'),
        desc: t(
          'home.proc4Desc',
          'Quét mã QR đi kèm mỗi tác phẩm để bước vào không gian 3D tương tác, nghe thuyết minh 6 ngôn ngữ và khám phá bản đồ di sản.'
        ),
        bullets: [
          t('home.proc4B1', 'Không gian 3D WebGL'),
          t('home.proc4B2', 'Thuyết minh 6 ngôn ngữ'),
          t('home.proc4B3', 'Hộ chiếu di sản số'),
        ],
        image: VIETTORIA_IMAGES.curatedNgoMon,
        capTitle: t('home.proc4CapTitle', 'Ngọ Môn Huế'),
        capSub: t('home.proc4CapSub', 'Số hóa 3D · 6 Ngôn ngữ'),
      },
    ],
    [t]
  );

  useEffect(() => {
    let mounted = true;
    publicApi.getFeatured().then((data) => {
      if (!mounted) return;
      if (data.heroProduct) setHeroProduct(data.heroProduct);
      if (data.featuredProducts?.length) setFeaturedProducts(data.featuredProducts);
      if (data.collections?.length) setCollections(data.collections);
      if (data.latestBlogs?.length) setBlogs(data.latestBlogs);
    });
    return () => {
      mounted = false;
    };
  }, [language]);

  // Manual scroll restoration while on HomePage
  useEffect(() => {
    const prevRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);

    const onBeforeUnload = () => window.scrollTo(0, 0);
    window.addEventListener('beforeunload', onBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', onBeforeUnload);
      window.history.scrollRestoration = prevRestoration;
    };
  }, []);

  const handleHeroReady = useCallback(() => {
    setHeroReady(true);
  }, []);

  const handleIntroDone = useCallback(() => {
    introDoneRef.current = true;
    setIntroDone(true);
    if (heroPShowRef.current < 0.44) {
      copyAStateRef.current = true;
      setCopyAIn(true);
    }
  }, []);

  // Copy A & Copy B fade-up element class syncing
  useEffect(() => {
    const el = copyAFadeRef.current;
    if (!el) return;
    if (prefersReducedMotion || copyAIn) {
      const tid = window.setTimeout(() => el.classList.add('in'), prefersReducedMotion ? 0 : 120);
      return () => window.clearTimeout(tid);
    }
    el.classList.remove('in');
  }, [copyAIn, prefersReducedMotion]);

  useEffect(() => {
    const els = copyBFadeElsRef.current.filter(Boolean);
    if (els.length === 0) return;
    if (prefersReducedMotion || copyBIn) {
      const timers = els.map((el, k) =>
        window.setTimeout(() => el.classList.add('in'), prefersReducedMotion ? 0 : 120 + k * 120)
      );
      return () => timers.forEach((id) => window.clearTimeout(id));
    }
    els.forEach((el) => el.classList.remove('in'));
  }, [copyBIn, prefersReducedMotion]);

  // IntersectionObserver for Proof, Process, and Band reveals
  useEffect(() => {
    const root = homeRootRef.current;
    if (!root) return;

    const targets = root.querySelectorAll<HTMLElement>('.vh-rv, .vh-reveal-fade');
    if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      targets.forEach((el) => el.classList.add('in'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.22 }
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [prefersReducedMotion]);

  // Process photo wipe effect when activeStage changes
  const triggerProcessWipe = useCallback(
    (stageIndex: number) => {
      const host = pcardLayerHostRef.current;
      const stage = processStages[stageIndex];
      if (!host || !stage) return;

      const layer = document.createElement('div');
      layer.className = 'vh-lay wipe';
      layer.style.backgroundImage = `url("${stage.image}")`;
      host.appendChild(layer);

      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          layer.classList.add('go');
        });
      });

      window.clearTimeout(wipeCleanupRef.current);
      wipeCleanupRef.current = window.setTimeout(() => {
        while (host.children.length > 1) {
          host.removeChild(host.firstChild as ChildNode);
        }
      }, 420);
    },
    [processStages]
  );

  // Gallery title glitch scramble & value count animation
  const triggerSlideAnimation = useCallback(
    (index: number) => {
      if (prefersReducedMotion) return;
      const product = storyProducts[index];
      const titleEl = titleRefs.current[index];
      const valEl = valRefs.current[index];
      if (!product || !titleEl) return;

      const [line1, line2] = splitTitleTwoLines(product.name);
      const full1 = Array.from(line1);
      const full2 = Array.from(line2);
      const total = full1.length + full2.length;

      const metricText = product.modelSpecs?.scale
        ? `TỶ LỆ ${product.modelSpecs.scale}`
        : product.code;
      const metricChars = Array.from(metricText);

      const start = performance.now();
      window.cancelAnimationFrame(glitchTimerRef.current);

      const step = (now: number) => {
        const elapsed = now - start;
        const k = clamp(elapsed / 340);

        if (titleEl) {
          const span1 = titleEl.children[0] as HTMLElement | undefined;
          const span2 = titleEl.children[1] as HTMLElement | undefined;
          if (span1 && span2) {
            span1.textContent = full1
              .map((ch, idx) => {
                if (ch === ' ') return ' ';
                if (idx / Math.max(1, total) < k * 1.15 - 0.1) return ch;
                return SCRAMBLE_GLYPHS[Math.floor(Math.random() * SCRAMBLE_GLYPHS.length)];
              })
              .join('');
            span2.textContent = full2
              .map((ch, idx) => {
                if (ch === ' ') return ' ';
                if ((full1.length + idx) / Math.max(1, total) < k * 1.15 - 0.1) return ch;
                return SCRAMBLE_GLYPHS[Math.floor(Math.random() * SCRAMBLE_GLYPHS.length)];
              })
              .join('');
            titleEl.style.textShadow =
              k < 1 ? `${((1 - k) * 3).toFixed(1)}px 0 rgba(250,247,240,0.35)` : 'none';
          }
        }

        const kv = clamp(elapsed / 700);
        if (valEl) {
          valEl.textContent = metricChars
            .map((ch, idx) => {
              if (!/\d/.test(ch) || idx / Math.max(1, metricChars.length) < kv) return ch;
              return String(Math.floor(Math.random() * 10));
            })
            .join('');
        }

        if (elapsed < 720) {
          glitchTimerRef.current = window.requestAnimationFrame(step);
        } else {
          if (titleEl && titleEl.children[0] && titleEl.children[1]) {
            titleEl.children[0].textContent = line1;
            titleEl.children[1].textContent = line2;
            titleEl.style.textShadow = 'none';
          }
          if (valEl) valEl.textContent = metricText;
        }
      };

      glitchTimerRef.current = window.requestAnimationFrame(step);
    },
    [prefersReducedMotion, storyProducts]
  );

  // Unified Lenis + rAF scrollytelling loop
  useEffect(() => {
    let lenis: Lenis | null = null;
    if (!prefersReducedMotion) {
      lenis = new Lenis({
        lerp: 0.09,
        wheelMultiplier: 1,
      });
      lenisRef.current = lenis;
    }

    let prevNow = performance.now();
    let rafId = 0;

    const heroFrame = (now: number, dt: number) => {
      const heroEl = heroRef.current;
      if (!heroEl) return;

      const rect = heroEl.getBoundingClientRect();
      const maxScroll = Math.max(1, heroEl.offsetHeight - window.innerHeight);
      const raw = clamp(-rect.top / maxScroll);
      const targetP = clamp(raw / 0.82);

      // Damped scrub with speed cap
      const step = (targetP - heroPShowRef.current) * (1 - Math.exp(-9 * dt));
      const maxDelta = 0.65 * dt;
      let nextP = heroPShowRef.current + Math.max(-maxDelta, Math.min(maxDelta, step));
      if (Math.abs(targetP - nextP) < 0.0015) nextP = targetP;
      heroPShowRef.current = nextP;

      if (rect.bottom > -200 && rect.top < window.innerHeight + 200) {
        hero3DRenderRef.current?.(nextP, now);
      }

      if (scrimLRef.current) {
        const scrimOp = 1 - clamp((nextP - 0.14) / 0.28);
        scrimLRef.current.style.opacity = String(scrimOp);
      }

      if (copyARef.current) {
        const a = 1 - clamp((nextP - 0.45) / 0.09);
        copyARef.current.style.opacity = String(a);
        copyARef.current.style.filter = a < 1 ? `blur(${((1 - a) * 6).toFixed(2)}px)` : 'none';
      }

      if (introDoneRef.current) {
        const shouldA = nextP < 0.44;
        if (shouldA !== copyAStateRef.current && (shouldA || nextP > 0.56)) {
          copyAStateRef.current = shouldA;
          setCopyAIn(shouldA);
        } else if (!shouldA && nextP > 0.56 && copyAStateRef.current) {
          copyAStateRef.current = false;
          setCopyAIn(false);
        }
      }

      const shouldB = nextP > 0.58;
      if (shouldB !== copyBStateRef.current) {
        copyBStateRef.current = shouldB;
        setCopyBIn(shouldB);
      }
    };

    const galleryFrame = () => {
      const galEl = galleryRef.current;
      if (!galEl || storyProducts.length === 0) return;

      const isSmall = window.innerWidth <= 820 || window.innerHeight > window.innerWidth;
      const pitch = isSmall ? window.innerWidth : window.innerWidth * 0.8;
      const count = storyProducts.length;
      const travel = pitch * Math.max(1, count - 1);
      const targetHeight = window.innerHeight + travel * (isSmall ? 1.1 : 1);

      if (Math.abs(galEl.offsetHeight - targetHeight) > 2) {
        galEl.style.height = `${Math.round(targetHeight)}px`;
      }

      const rect = galEl.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;

      const p = clamp(-rect.top / Math.max(1, galEl.offsetHeight - window.innerHeight));
      const x = -p * travel;
      const rest = isSmall ? window.innerWidth * 0.5 : window.innerWidth * 0.63;

      for (let i = 0; i < count; i++) {
        const slideEl = slideRefs.current[i];
        const cardEl = cardRefs.current[i];
        const txtEl = txtRefs.current[i];
        const slideX = i * pitch + x;

        if (slideEl) {
          slideEl.style.transform = `translate3d(${slideX.toFixed(1)}px, 0, 0)`;
        }

        if (txtEl) {
          const txtOp = clamp(1 - (Math.abs(slideX) / pitch) * 1.1, 0.12, 1);
          txtEl.style.opacity = txtOp.toFixed(3);
        }

        if (cardEl) {
          const cardRect = cardEl.getBoundingClientRect();
          const cl = cardRect.left + cardRect.width * 0.5;
          const d = (cl - rest) / Math.max(1, window.innerWidth);
          const rot = clamp(d < 0 ? d * 120 : d * 70, -62, 32);
          cardEl.style.transformOrigin = d < 0 ? '100% 50%' : '0% 50%';
          cardEl.style.transform = `perspective(${Math.round(
            window.innerWidth * 0.9
          )}px) rotateY(${rot.toFixed(2)}deg)`;
        }
      }

      if (progBarRef.current) {
        progBarRef.current.style.width = `${(p * 100).toFixed(2)}%`;
      }

      if (rect.top < window.innerHeight * 0.5 && rect.bottom > window.innerHeight * 0.5) {
        const idx = Math.round(p * (count - 1));
        if (idx !== activeSlideRef.current) {
          activeSlideRef.current = idx;
          triggerSlideAnimation(idx);
        }
      }
    };

    const processFrame = () => {
      const procEl = processRef.current;
      if (!procEl) return;
      const rect = procEl.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;

      const isSmall = window.innerWidth <= 820 || window.innerHeight > window.innerWidth;
      const refY = isSmall ? window.innerHeight * 0.7 : window.innerHeight * 0.5;

      let bestIdx = 0;
      let bestDist = Infinity;
      stageRefs.current.forEach((el, idx) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        const center = r.top + r.height * 0.5;
        const dist = Math.abs(center - refY);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      });

      if (bestIdx !== activeStageRef.current) {
        activeStageRef.current = bestIdx;
        setActiveStage(bestIdx);
        triggerProcessWipe(bestIdx);
      }
    };

    const bandFrame = () => {
      const bandEl = bandRef.current;
      if (!bandEl) return;
      const rect = bandEl.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;

      if (bandImgRef.current) {
        bandImgRef.current.style.transform = `translate3d(0, ${(rect.top * 0.05).toFixed(1)}px, 0)`;
      }
      if (bandWashRef.current) {
        const washOp =
          0.55 * (1 - clamp((window.innerHeight - rect.top) / (window.innerHeight * 0.75)));
        bandWashRef.current.style.opacity = washOp.toFixed(3);
      }
    };

    const loop = (now: number) => {
      const dt = clamp((now - prevNow) / 1000, 0, 0.05);
      prevNow = now;

      try {
        lenis?.raf(now);
      } catch {
        // isolate lenis tick
      }
      try {
        heroFrame(now, dt);
      } catch {
        // isolate hero tick
      }
      try {
        galleryFrame();
      } catch {
        // isolate gallery tick
      }
      try {
        processFrame();
      } catch {
        // isolate process tick
      }
      try {
        bandFrame();
      } catch {
        // isolate band tick
      }

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.cancelAnimationFrame(glitchTimerRef.current);
      window.clearTimeout(wipeCleanupRef.current);
      lenis?.destroy();
      lenisRef.current = null;
    };
  }, [prefersReducedMotion, storyProducts, triggerProcessWipe, triggerSlideAnimation]);

  const scrollToGallerySlide = (delta: number) => {
    const galEl = galleryRef.current;
    if (!galEl || storyProducts.length <= 1) return;

    const current = activeSlideRef.current >= 0 ? activeSlideRef.current : 0;
    const nextIdx = clamp(current + delta, 0, storyProducts.length - 1);
    const totalScrollable = Math.max(1, galEl.offsetHeight - window.innerHeight);
    const galTop = window.scrollY + galEl.getBoundingClientRect().top;
    const targetScroll = galTop + (nextIdx / (storyProducts.length - 1)) * totalScrollable;

    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetScroll, { duration: 1.1 });
    } else {
      window.scrollTo({ top: targetScroll, behavior: 'smooth' });
    }
  };

  const scrollToSection = (selector: string) => {
    const el = document.querySelector<HTMLElement>(selector);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { duration: 1.1 });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const currentStage = processStages[activeStage] || processStages[0];

  return (
    <div ref={homeRootRef} className="vh-home">
      {/* SECTION 1: HERO (3D Scroll-Scrubbed Construction -> Glide Left) */}
      <section id="hero" ref={heroRef} className="vh-hero">
        <div className="vh-stick">
          <Hero3DCanvas
            renderFrameRef={hero3DRenderRef}
            onReady={handleHeroReady}
            modelUrl="/3D/khue-van-cac.glb"
            fallbackModelUrl="/3D/chua-mot-cot.glb"
            posterUrl="/3D/khue-van-cac-poster.webp"
          />

          <div ref={scrimLRef} className="vh-scrimL" aria-hidden="true" />
          <div className="vh-scrim" aria-hidden="true" />

          <LoadRevealBars
            ready={heroReady}
            reducedMotion={prefersReducedMotion}
            onIntroDone={handleIntroDone}
          />

          {/* Copy A: Initial left-hand editorial statement */}
          <div ref={copyARef} className="vh-copy">
            <p ref={copyAFadeRef} className="vh-copy-p vh-fadeup">
              {t(
                'home.heroSubtitle',
                'Hành trình số hóa bảo tàng, di tích và ký ức văn hóa Việt Nam qua mô hình kiến trúc tỷ lệ 1:120 và không gian 3D tương tác.'
              )}
            </p>
            <SplitChars
              as="h1"
              className="vh-split"
              active={copyAIn && introDone}
              reducedMotion={prefersReducedMotion}
              lines={[
                { text: t('home.heroTitleLine1', 'Nét mộc nghìn năm'), className: 'vh-l1' },
                { text: t('home.heroTitleLine2', 'dựng lại hôm nay —'), className: 'vh-l2' },
              ]}
            />
          </div>

          {/* Copy B: Revealed on the right after monument glides left */}
          <div ref={copyBRef} className={`vh-copy vh-copy-b${copyBIn ? ' on' : ''}`}>
            <p
              ref={(el) => {
                if (el) copyBFadeElsRef.current[0] = el;
              }}
              className="vh-copy-p vh-fadeup"
            >
              {t(
                'home.heroCopyBDesc',
                'Từ bản vẽ khảo cứu cổ đến mô hình hoàn thiện trên tay bạn — mỗi tác phẩm Viettoria là một bảo tàng thu nhỏ sống động.'
              )}
            </p>
            <SplitChars
              as="h2"
              className="vh-split"
              active={copyBIn}
              reducedMotion={prefersReducedMotion}
              lines={[
                { text: t('home.heroCopyBLine1', '— và một di sản'), className: 'vh-l1' },
                { text: t('home.heroCopyBLine2', 'sống mãi cùng thời gian.'), className: 'vh-l2' },
              ]}
            />
            <div
              ref={(el) => {
                if (el) copyBFadeElsRef.current[1] = el;
              }}
              className="vh-cta vh-fadeup"
            >
              <Link to="/collections" className="vh-btn-primary">
                <span>{t('home.heroCtaCollection', 'Khám phá bộ sưu tập')}</span>
                <ArrowRight size={14} strokeWidth={2} />
              </Link>
              <button
                type="button"
                onClick={() => scrollToSection('#gallery')}
                className="vh-btn-link"
              >
                {t('home.heroSeeWorks', 'Xem tác phẩm 3D')}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: PROOF (Masked-line heading + 4-column stats) */}
      <section id="proof" className="vh-proof">
        <div className="vh-proof-top">
          <h2 className="vh-proof-h2 vh-rv">
            <span className="vh-ln">
              <span>{t('home.proofLine1', 'Khảo cứu, chế tác,')}</span>
            </span>
            <span className="vh-ln dim">
              <span>
                {t('home.proofLine2Prefix', 'và gìn giữ ')}{' '}
                <em className="acc">{t('home.proofLine2Accent', 'trọn vẹn.')}</em>
              </span>
            </span>
          </h2>
          <p className="vh-proof-desc vh-fadeup vh-reveal-fade" style={{ transitionDelay: '0.1s' }}>
            {t(
              'home.proofDesc',
              'Mỗi công trình từ Thăng Long, Cố đô Huế đến Sài Gòn đều được phục dựng chuẩn tỷ lệ kiến trúc, đi kèm thuyết minh đa ngôn ngữ.'
            )}
          </p>
        </div>

        <div className="vh-stats">
          {[
            {
              val: `${storyProducts.length}+`,
              label: t('home.statWorks', 'Di sản tiêu biểu'),
            },
            {
              val: '1:120',
              label: t('home.statScale', 'Tỷ lệ kiến trúc'),
            },
            {
              val: '6',
              label: t('home.statLangs', 'Ngôn ngữ thuyết minh'),
            },
            {
              val: '100%',
              label: t('home.stat3D', 'Số hóa WebGL 3D'),
            },
          ].map((stat, idx) => (
            <div
              key={stat.label}
              className="vh-stat-cell vh-fadeup vh-reveal-fade"
              style={{ transitionDelay: `${idx * 0.08 + 0.15}s` }}
            >
              <b>{stat.val}</b>
              <span>{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 3: PINNED 3D HORIZONTAL GALLERY */}
      <section id="gallery" ref={galleryRef} className="vh-gallery">
        <div className="vh-gal-stick">
          <div className="vh-track">
            {storyProducts.map((product, idx) => {
              const [line1, line2] = splitTitleTwoLines(product.name);
              const poster = imageFor(product.heroImage, product.slug);
              const metric = product.modelSpecs?.scale
                ? `TỶ LỆ ${product.modelSpecs.scale}`
                : product.code;

              return (
                <div
                  key={product.id}
                  ref={(el) => {
                    slideRefs.current[idx] = el;
                  }}
                  className="vh-slide"
                >
                  <div
                    ref={(el) => {
                      txtRefs.current[idx] = el;
                    }}
                    className="vh-txt"
                  >
                    <p className="vh-eyebrow">
                      {t('home.galleryEyebrow', 'Di sản')} {String(idx + 1).padStart(2, '0')} /{' '}
                      {String(storyProducts.length).padStart(2, '0')}
                    </p>
                    <h3
                      ref={(el) => {
                        titleRefs.current[idx] = el;
                      }}
                    >
                      <span className="block">{line1}</span>
                      <span className="block">{line2}</span>
                    </h3>
                    <hr />
                    <p className="vh-eyebrow">{product.epoch || t('home.gallerySpec', 'Thông số')}</p>
                    <div
                      ref={(el) => {
                        valRefs.current[idx] = el;
                      }}
                      className="vh-val"
                    >
                      {metric}
                    </div>
                    <p className="vh-slide-p">{product.shortDescription}</p>
                    <Link to={`/products/${product.slug}`} className="vh-more vh-eyebrow">
                      {t('home.galleryView', 'Khám phá công trình')} →
                    </Link>
                  </div>

                  <div
                    ref={(el) => {
                      cardRefs.current[idx] = el;
                    }}
                    className="vh-card"
                  >
                    <img
                      src={poster}
                      alt={product.name}
                      loading="lazy"
                      onError={(e) => handleImageFallback(e, '/3D/chua-mot-cot-poster.webp')}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            className="vh-nav-btn prev"
            onClick={() => scrollToGallerySlide(-1)}
            aria-label={t('common.previous', 'Tác phẩm trước')}
          >
            <ChevronLeft size={20} />
          </button>
          <button
            type="button"
            className="vh-nav-btn next"
            onClick={() => scrollToGallerySlide(1)}
            aria-label={t('common.next', 'Tác phẩm tiếp theo')}
          >
            <ChevronRight size={20} />
          </button>

          <div className="vh-prog" aria-hidden="true">
            <i ref={progBarRef} />
          </div>
        </div>
      </section>

      {/* SECTION 4: 4-STAGE PROCESS WITH STICKY PHOTO WIPE */}
      <section id="process" ref={processRef} className="vh-process">
        <div className="vh-proc-intro">
          <h2 className="vh-proc-h2 vh-rv">
            <span className="vh-ln">
              <span>{t('home.procIntro1', 'Một khung gỗ mộc thành di sản,')}</span>
            </span>
            <span className="vh-ln dim">
              <span>
                {t('home.procIntro2Prefix', 'qua từng ')}{' '}
                <em className="acc">{t('home.procIntro2Accent', 'công đoạn tỉ mỉ.')}</em>
              </span>
            </span>
          </h2>
          <p
            className="vh-proc-intro-p vh-fadeup vh-reveal-fade"
            style={{ transitionDelay: '0.1s' }}
          >
            {t(
              'home.procIntroDesc',
              'Từ bản vẽ khảo cứu, giải phẫu mộng gỗ đến số hóa 3D — toàn bộ quy trình được đội ngũ Viettoria thực hiện đồng bộ.'
            )}
          </p>
        </div>

        <div className="vh-proc">
          <div>
            {processStages.map((stage, idx) => (
              <div
                key={stage.badge}
                ref={(el) => {
                  stageRefs.current[idx] = el;
                }}
                className="vh-stage"
              >
                <div className="vh-badge-row vh-fadeup vh-reveal-fade">
                  <b className="vh-badge">{stage.badge}</b>
                  <span className="vh-eyebrow">{stage.label}</span>
                </div>
                <h3 className="vh-rv">
                  <span className="vh-ln">
                    <span>{stage.h1}</span>
                  </span>
                  <span className="vh-ln">
                    <span>{stage.h2}</span>
                  </span>
                </h3>
                <p className="vh-stage-p vh-fadeup vh-reveal-fade" style={{ transitionDelay: '0.08s' }}>
                  {stage.desc}
                </p>
                <ul className="vh-stage-list vh-fadeup vh-reveal-fade" style={{ transitionDelay: '0.15s' }}>
                  {stage.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="vh-pcol">
            <div className="vh-pcard">
              <div ref={pcardLayerHostRef} className="absolute inset-0">
                <div
                  className="vh-lay"
                  style={{ backgroundImage: `url("${processStages[0].image}")` }}
                />
              </div>
              <div className="vh-cap">
                <span>{currentStage.capTitle}</span>
                {currentStage.capSub}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CONCISE COLLECTIONS & JOURNAL LINKS */}
      <section className="bg-[#0D1C16] text-paper border-t border-paper/10 px-6 sm:px-12 lg:px-[calc(100*var(--vh-u))] py-16 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <div className="flex items-end justify-between border-b border-paper/15 pb-4 mb-6">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-brass">
                  {t('home.collectionEyebrow', 'Bộ sưu tập di sản')}
                </p>
                <h3 className="font-serif text-2xl sm:text-3xl text-paper mt-1">
                  {t('home.collectionHeading', 'Dấu ấn theo thời đại')}
                </h3>
              </div>
              <Link
                to="/collections"
                className="text-xs font-mono uppercase tracking-[0.18em] text-brass hover:text-brass-light inline-flex items-center gap-1.5"
              >
                {t('common.viewAll', 'Xem tất cả')} <ArrowRight size={13} />
              </Link>
            </div>
            <div className="divide-y divide-paper/10">
              {collections.slice(0, 3).map((rawCol) => {
                const col = localizeCollection(rawCol);
                return (
                  <Link
                    key={col.id}
                    to={`/collections/${col.slug}`}
                    className="group flex items-center justify-between py-4 transition-colors hover:text-brass-light"
                  >
                    <div>
                      <p className="font-serif text-lg sm:text-xl">{col.name}</p>
                      <p className="text-xs text-paper/60 mt-1 line-clamp-1">{col.description}</p>
                    </div>
                    <ArrowRight
                      size={16}
                      className="shrink-0 text-brass transition-transform group-hover:translate-x-1"
                    />
                  </Link>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex items-end justify-between border-b border-paper/15 pb-4 mb-6">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-brass">
                  {t('home.blogEyebrow', 'Ghi chép di sản')}
                </p>
                <h3 className="font-serif text-2xl sm:text-3xl text-paper mt-1">
                  {t('home.blogHeading', 'Câu chuyện phía sau công trình')}
                </h3>
              </div>
              <Link
                to="/blogs"
                className="text-xs font-mono uppercase tracking-[0.18em] text-brass hover:text-brass-light inline-flex items-center gap-1.5"
              >
                {t('home.readBlogCta', 'Đọc bài viết')} <ArrowRight size={13} />
              </Link>
            </div>
            <div className="divide-y divide-paper/10">
              {blogs.slice(0, 2).map((rawBlog, idx) => {
                const blog = localizeBlog(rawBlog);
                return (
                  <Link
                    key={blog.id}
                    to={`/blogs/${blog.slug}`}
                    className="group flex items-center justify-between py-4 transition-colors hover:text-brass-light"
                  >
                    <div className="pr-4">
                      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-brass">
                        {blog.category} · 0{idx + 1}
                      </p>
                      <p className="font-serif text-lg sm:text-xl mt-1">{blog.title}</p>
                    </div>
                    <ArrowRight
                      size={16}
                      className="shrink-0 text-brass transition-transform group-hover:translate-x-1"
                    />
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: PARCHMENT STRIP + FULL-WIDTH PARALLAX BAND */}
      <div className="vh-strip" aria-hidden="true" />
      <section id="band" ref={bandRef} className="vh-band">
        <div
          ref={bandImgRef}
          className="vh-band-img"
          style={{ backgroundImage: `url("${VIETTORIA_IMAGES.curatedBoxesPanorama}")` }}
        />
        <div className="vh-band-shade" aria-hidden="true" />
        <div ref={bandWashRef} className="vh-band-wash" aria-hidden="true" />

        <h2 className="vh-band-h2 vh-rv">
          <span className="vh-ln">
            <span>VIETTORIA</span>
          </span>
          <span className="vh-ln">
            <span>{t('home.bandLine2', 'Di sản Việt, Lịch sử Việt')}</span>
          </span>
        </h2>

        <div className="vh-band-st vh-fadeup vh-reveal-fade">
          <b>1:120</b>
          <span>{t('home.bandStat', 'CHUẨN MỰC BẢO TÀNG SỐ')}</span>
          <div className="mt-4 flex flex-wrap justify-start sm:justify-end gap-3">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 rounded-full bg-brass px-5 py-2.5 text-xs font-sans font-bold uppercase tracking-wider text-forest hover:bg-brass-light transition-colors"
            >
              <span>{t('nav.products', 'Tác Phẩm Di Sản')}</span>
              <ArrowRight size={13} />
            </Link>
            <Link
              to="/map"
              className="inline-flex items-center gap-2 rounded-full border border-paper/40 bg-forest/70 px-5 py-2.5 text-xs font-sans font-semibold uppercase tracking-wider text-paper hover:border-brass transition-colors"
            >
              <span>{t('nav.map', 'Bản Đồ Di Sản')}</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
