import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { VIETTORIA_IMAGES, handleImageFallback } from '../utils/mediaResolver';
import { useLanguage } from '../contexts/LanguageContext';
import '../styles/about-casebook.css';

interface PreviewModalData {
  src: string;
  title: string;
  desc: string;
  tag: string;
  specs: string;
}

interface CaseDossier {
  id: string;
  banner: string;
  leftTitle: string;
  leftSubtitle: string;
  leftNotes: string[];
  rightTitle: string;
  noteText: string;
  copyP1: string;
  copyP2: string;
  photoA: PreviewModalData & { x: number; y: number; w: number; rot: number };
  photoB: PreviewModalData & { x: number; y: number; w: number; rot: number };
  stringPoints: [number, number][];
  closedString: boolean;
  clues: Array<{ x: number; y: number; text: string }>;
}

const clamp = (v: number, min: number, max: number) => (v < min ? min : v > max ? max : v);

export const AboutPage: React.FC = () => {
  const { t } = useLanguage();
  const [caseIdx, setCaseIdx] = useState(0);
  const [isTurning, setIsTurning] = useState<'fwd' | 'back' | null>(null);
  const [copyFading, setCopyFading] = useState(false);
  const [previewData, setPreviewData] = useState<PreviewModalData | null>(null);

  const rootRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const stageWrapRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const bookRef = useRef<HTMLDivElement>(null);
  const magRef = useRef<HTMLDivElement>(null);
  const lensInnerRef = useRef<HTMLDivElement>(null);
  const clueLayerRef = useRef<HTMLDivElement>(null);

  // Spring physics refs (zero React re-renders per frame)
  const tiltRef = useRef({ tx: 0, ty: 0, vx: 0, vy: 0, x: 0, y: 0 });
  const magPosRef = useRef({
    u: 640,
    v: 315,
    tu: 640,
    tv: 315,
    vu: 0,
    vv: 0,
    r: -22,
    tr: -22,
    vr: 0,
    inside: false,
    leaveTimer: 0,
  });

  const cases: CaseDossier[] = useMemo(
    () => [
      {
        id: '01',
        banner: '— Hồ Sơ 01 —',
        leftTitle: t('aboutPage.brandMeaningTitle', 'Giải Mã Tên Gọi VIETTORIA'),
        leftSubtitle: 'VIET + TORIA · ARCHIVE 2026',
        leftNotes: [
          `${t('aboutPage.vietLabel', 'VIET:')} ${t('aboutPage.vietDesc')}`,
          `${t('aboutPage.toriaLabel', 'TORIA:')} ${t('aboutPage.toriaDesc')}`,
        ],
        rightTitle: t('aboutPage.workshopCard1Title'),
        noteText: '1049 AD · CHÙA MỘT CỘT · ĐO VẼ TỶ LỆ 1:120',
        copyP1: t('aboutPage.quote'),
        copyP2: t('aboutPage.intro'),
        photoA: {
          src: VIETTORIA_IMAGES.curatedChuaMotCot,
          title: t('aboutPage.workshopCard1Title'),
          desc: t('aboutPage.workshopCard1Desc'),
          tag: t('aboutPage.workshopCard1Tag'),
          specs: t('aboutPage.workshopCard1Specs', 'Gỗ lim & Đá xanh Thanh Hóa · Tỷ lệ 1:120'),
          x: 505,
          y: 258,
          w: 196,
          rot: -4,
        },
        photoB: {
          src: VIETTORIA_IMAGES.curatedBoxesPanorama,
          title: 'Hộp Mỹ Thuật Viettoria',
          desc: t('aboutPage.commitmentDesc'),
          tag: 'ATELIER EDITION',
          specs: 'Hộp giấy dó ép kim đồng · Kèm thẻ QR 3D',
          x: 684,
          y: 345,
          w: 184,
          rot: 6,
        },
        stringPoints: [
          [145, 225],
          [92, 385],
          [260, 355],
        ],
        closedString: true,
        clues: [
          { x: 160, y: 180, text: '⊕ 21.0358°N · 105.8336°E' },
          { x: 560, y: 150, text: '✦ TỶ LỆ CHUẨN 1:120' },
          { x: 240, y: 420, text: '◈ SƠN THEN THỦ CÔNG' },
        ],
      },
      {
        id: '02',
        banner: '— Hồ Sơ 02 —',
        leftTitle: t('aboutPage.pillarsTitle', 'Ba Trụ Cột Chế Tác'),
        leftSubtitle: 'MỘNG GỖ · BIOPETG · BẢO TỒN',
        leftNotes: [t('aboutPage.pillar1Desc'), t('aboutPage.pillar2Desc')],
        rightTitle: t('aboutPage.workshopCard2Title'),
        noteText: 'GHÉP MỘNG KHÔNG KEO · 28 CẤU KIỆN CHUẨN XÁC',
        copyP1: t('aboutPage.pillar1Desc'),
        copyP2: t('aboutPage.pillar2Desc'),
        photoA: {
          src: VIETTORIA_IMAGES.curatedKhueVanCac,
          title: t('aboutPage.workshopCard2Title'),
          desc: t('aboutPage.workshopCard2Desc'),
          tag: t('aboutPage.workshopCard2Tag'),
          specs: t('aboutPage.workshopCard2Specs', 'Ghép mộng không keo · Mái đao cong'),
          x: 520,
          y: 250,
          w: 196,
          rot: -3,
        },
        photoB: {
          src: VIETTORIA_IMAGES.curatedAssemblyMong,
          title: 'Giải Phẫu Hệ Mộng Gỗ',
          desc: 'Cấu trúc vì kèo, đấu củng tách lớp khoa học giúp tự tay lắp ghép từng tầng mái.',
          tag: 'JOINERY SPEC',
          specs: 'BioPETG sinh thái bền màu 15+ năm',
          x: 688,
          y: 348,
          w: 184,
          rot: 7,
        },
        stringPoints: [
          [140, 240],
          [320, 320],
          [505, 395],
        ],
        closedString: false,
        clues: [
          { x: 180, y: 210, text: '⊕ MỘNG ÂM DƯƠNG ĐẠI VIỆT' },
          { x: 580, y: 165, text: '✦ BIOPETG 15+ NĂM' },
          { x: 250, y: 400, text: '◈ 28 CHI TIẾT TÁCH LỚP' },
        ],
      },
      {
        id: '03',
        banner: '— Hồ Sơ 03 —',
        leftTitle: t('aboutPage.commitmentTitle', 'Bảo Tàng Số Đa Giác Quan'),
        leftSubtitle: 'WEBGL 3D · 6 NGÔN NGỮ · QR',
        leftNotes: [t('aboutPage.pillar3Desc'), t('aboutPage.commitmentDesc')],
        rightTitle: t('aboutPage.workshopCard3Title'),
        noteText: 'QUÉT MÃ QR · MỞ KHÔNG GIAN 3D & THUYẾT MINH',
        copyP1: t('aboutPage.pillar3Desc'),
        copyP2: t('aboutPage.ctaDesc'),
        photoA: {
          src: VIETTORIA_IMAGES.curatedNgoMon,
          title: t('aboutPage.workshopCard3Title'),
          desc: t('aboutPage.workshopCard3Desc'),
          tag: t('aboutPage.workshopCard3Tag'),
          specs: t('aboutPage.workshopCard3Specs', 'Kèm thẻ chứng thực độc bản & Audio Guide'),
          x: 515,
          y: 254,
          w: 196,
          rot: -5,
        },
        photoB: {
          src: VIETTORIA_IMAGES.curatedChuaMotCot,
          title: t('aboutPage.workshopCard1Title'),
          desc: t('aboutPage.workshopCard1Desc'),
          tag: t('aboutPage.workshopCard1Tag'),
          specs: 'Trải nghiệm 3D WebGL & Bản đồ thực địa',
          x: 682,
          y: 344,
          w: 184,
          rot: 5,
        },
        stringPoints: [
          [220, 230],
          [380, 300],
          [110, 440],
        ],
        closedString: false,
        clues: [
          { x: 150, y: 195, text: '⊕ WEBGL 3D REALTIME' },
          { x: 560, y: 155, text: '✦ VI · EN · FR · ZH · KO · JA' },
          { x: 260, y: 410, text: '◈ HỘ CHIẾU DI SẢN SỐ' },
        ],
      },
    ],
    [t]
  );

  const currentCase = cases[caseIdx] || cases[0];

  const goToCase = useCallback(
    (nextIdx: number) => {
      if (isTurning || nextIdx < 0 || nextIdx >= cases.length || nextIdx === caseIdx) return;
      const dir = nextIdx > caseIdx ? 'fwd' : 'back';
      setIsTurning(dir);
      setCopyFading(true);

      window.setTimeout(() => {
        setCaseIdx(nextIdx);
        setCopyFading(false);
      }, 360);

      window.setTimeout(() => {
        setIsTurning(null);
      }, 820);
    },
    [caseIdx, cases.length, isTurning]
  );

  // Responsive design-frame scaling
  useEffect(() => {
    const updateScale = () => {
      const root = rootRef.current;
      const frame = frameRef.current;
      const stageWrap = stageWrapRef.current;
      const stage = stageRef.current;
      if (!root || !frame) return;

      const isSmall = window.innerWidth <= 900 || window.innerHeight > window.innerWidth;
      if (isSmall) {
        root.style.setProperty('--cb-u', '1');
        if (stageWrap && stage) {
          const k = stageWrap.clientWidth / 1020;
          stage.style.transform = `scale(${k})`;
          stageWrap.style.height = `${Math.round(700 * k)}px`;
        }
      } else {
        const u = Math.min(root.clientWidth / 1440, root.clientHeight / 900);
        root.style.setProperty('--cb-u', String(u));
        if (stageWrap && stage) {
          stage.style.transform = '';
          stageWrap.style.height = '';
        }
      }
    };

    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, []);

  // Keyboard shortcuts & Escape for lightbox
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && previewData) {
        setPreviewData(null);
        return;
      }
      if (previewData) return;
      if (e.key === 'ArrowRight' || e.key === 'e' || e.key === 'E') {
        goToCase(caseIdx + 1);
      } else if (e.key === 'ArrowLeft' || e.key === 'q' || e.key === 'Q') {
        goToCase(caseIdx - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [caseIdx, goToCase, previewData]);

  // Spring physics loop for 3D Book Tilt + Magnifier Lens
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const onPointerMove = (e: PointerEvent) => {
      const isSmall = window.innerWidth <= 900 || window.innerHeight > window.innerWidth;
      if (!isSmall) {
        tiltRef.current.ty = (e.clientX / window.innerWidth - 0.5) * 11;
        tiltRef.current.tx = -(e.clientY / window.innerHeight - 0.5) * 9;
      }

      const bookEl = bookRef.current;
      if (!bookEl) return;
      const rect = bookEl.getBoundingClientRect();
      if (
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom
      ) {
        const u = clamp(((e.clientX - rect.left) / rect.width) * 900, 60, 840);
        const v = clamp(((e.clientY - rect.top) / rect.height) * 605, 60, 545);
        magPosRef.current.tu = u;
        magPosRef.current.tv = v;
        magPosRef.current.tr = -22 + ((u - 450) / 450) * 12;
        magPosRef.current.inside = true;
        window.clearTimeout(magPosRef.current.leaveTimer);
      } else if (magPosRef.current.inside) {
        magPosRef.current.inside = false;
        window.clearTimeout(magPosRef.current.leaveTimer);
        magPosRef.current.leaveTimer = window.setTimeout(() => {
          magPosRef.current.tu = 640;
          magPosRef.current.tv = 315;
          magPosRef.current.tr = -22;
        }, 700);
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let prev = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;

      // Book tilt spring
      const t = tiltRef.current;
      t.vx += ((t.tx - t.x) * 40 - t.vx * 11) * dt;
      t.vy += ((t.ty - t.y) * 40 - t.vy * 11) * dt;
      t.x += t.vx * dt;
      t.y += t.vy * dt;

      if (bookRef.current) {
        bookRef.current.style.transform = `rotateZ(-9.5deg) rotateX(${(18.5 + t.x).toFixed(
          2
        )}deg) rotateY(${(19.5 + t.y).toFixed(2)}deg) scale(0.98)`;
      }

      // Magnifier spring
      const m = magPosRef.current;
      m.vu += ((m.tu - m.u) * 120 - m.vu * 20) * dt;
      m.vv += ((m.tv - m.v) * 120 - m.vv * 20) * dt;
      m.vr += ((m.tr - m.r) * 80 - m.vr * 16) * dt;
      m.u += m.vu * dt;
      m.v += m.vv * dt;
      m.r += m.vr * dt;

      if (magRef.current) {
        magRef.current.style.left = `${(m.u - 79).toFixed(1)}px`;
        magRef.current.style.top = `${(m.v - 79).toFixed(1)}px`;
        magRef.current.style.transform = `translateZ(44px) rotate(${m.r.toFixed(2)}deg)`;
      }
      if (lensInnerRef.current) {
        lensInnerRef.current.style.transform = `rotate(${(-m.r).toFixed(2)}deg)`;
      }
      if (clueLayerRef.current) {
        const radius = 68;
        const ox = radius - m.u * 1.65;
        const oy = radius - m.v * 1.65;
        clueLayerRef.current.style.transform = `translate(${ox.toFixed(1)}px, ${oy.toFixed(1)}px)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.clearTimeout(magPosRef.current.leaveTimer);
    };
  }, []);

  const stringPath = useMemo(() => {
    const pts = currentCase.stringPoints;
    if (!pts.length) return '';
    const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0]} ${p[1]}`).join(' ');
    return currentCase.closedString ? `${d} Z` : d;
  }, [currentCase]);

  return (
    <div ref={rootRef} className="cb-root">
      <div className="cb-room" aria-hidden="true" />

      <div ref={frameRef} className="cb-frame">
        <h1 className="cb-title">CASEBOOK</h1>
        <p className="cb-subtitle-tag">
          {t('aboutPage.heroEyebrow', 'HỒ SƠ XƯỞNG CHẾ TÁC VIETTORIA')} · {currentCase.id} / 03
        </p>

        {/* Left Portrait */}
        <div className="cb-portrait" role="img" aria-label={t('aboutPage.heroTitleLine1')}>
          <img
            src={VIETTORIA_IMAGES.curatedChuaMotCot}
            alt={t('aboutPage.heroTitleLine1')}
            onError={(e) => handleImageFallback(e)}
          />
        </div>

        {/* 3D Interactive Sketchbook Stage */}
        <div ref={stageWrapRef} className="cb-stage-wrap">
          <div ref={stageRef} className="cb-stage">
            <div ref={bookRef} className="cb-book">
              <div className="cb-shadow" />
              <div className="cb-slab cb-slab-1" />
              <div className="cb-slab cb-slab-2" />
              <div className="cb-slab cb-slab-3" />

              {/* Left Half Page */}
              <div className="cb-half left">
                <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#745c42] mb-2">
                  {currentCase.leftSubtitle}
                </p>
                <h2 className="font-serif text-3xl font-bold text-[#2a1a10] leading-tight mb-5">
                  {currentCase.leftTitle}
                </h2>
                <div className="space-y-4 text-[13px] leading-relaxed text-[#3a2618]/85 mt-28">
                  {currentCase.leftNotes.map((line, i) => (
                    <p key={i} className="border-l-2 border-[#b88a38] pl-3">
                      {line}
                    </p>
                  ))}
                </div>
              </div>

              {/* Right Half Page */}
              <div className="cb-half right">
                <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#745c42] text-right">
                  VIETTORIA ATELIER · ARCHIVE
                </p>
                <h3 className="font-serif text-2xl font-bold text-[#2a1a10] mt-2 text-right">
                  {currentCase.rightTitle}
                </h3>
                <p className="font-mono text-[10px] text-[#745c42] text-right mt-1">
                  {t('aboutPage.workshopArchive', 'Rê kính lúp để soi mật mã')}
                </p>
              </div>

              {/* Animated Turning Leaf */}
              <div
                className={`cb-leaf ${
                  isTurning === 'fwd'
                    ? 'is-turning-fwd'
                    : isTurning === 'back'
                    ? 'is-turning-back'
                    : 'hidden'
                }`}
                aria-hidden="true"
              >
                <div className="cb-leaf-face" />
                <div className="cb-leaf-face back" />
              </div>

              {/* Red Connecting Thread SVG */}
              <svg className="cb-string-svg" viewBox="0 0 900 605" aria-hidden="true">
                <path
                  d={stringPath}
                  fill="none"
                  stroke="#b02a20"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ filter: 'drop-shadow(0 2px 2px rgba(40,10,4,0.35))' }}
                />
              </svg>

              {/* Red Map Pins */}
              {currentCase.stringPoints.map((pt, i) => (
                <div
                  key={i}
                  className="cb-pin"
                  style={{
                    left: `${pt[0] - 8}px`,
                    top: `${pt[1] - 8}px`,
                    transform: 'translateZ(6px)',
                  }}
                  aria-hidden="true"
                />
              ))}

              {/* Torn Note */}
              <div
                className="cb-item cb-note"
                style={{
                  left: '44px',
                  top: '54px',
                  width: '238px',
                  transform: 'translateZ(18px) rotate(-3deg)',
                }}
              >
                <p className="font-mono text-[10px] font-bold tracking-[0.14em] text-[#745c42]">
                  GHI CHÚ XƯỞNG
                </p>
                <p className="font-serif italic text-sm font-bold mt-1 text-[#2a1a10]">
                  {currentCase.noteText}
                </p>
              </div>

              {/* Ribbon Banner */}
              <div
                className="cb-item cb-banner"
                style={{
                  left: '74px',
                  top: '468px',
                  transform: 'translateZ(8px) rotate(3deg)',
                }}
              >
                {currentCase.banner}
              </div>

              {/* Clipped Polaroids (Click to open Lightbox) */}
              {[currentCase.photoA, currentCase.photoB].map((photo, idx) => (
                <div
                  key={photo.title + idx}
                  role="button"
                  tabIndex={0}
                  onClick={() => setPreviewData(photo)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') setPreviewData(photo);
                  }}
                  className="cb-item cb-polaroid"
                  style={{
                    left: `${photo.x}px`,
                    top: `${photo.y}px`,
                    width: `${photo.w}px`,
                    transform: `translateZ(${idx === 0 ? 12 : 16}px) rotate(${photo.rot}deg)`,
                  }}
                >
                  <img
                    src={photo.src}
                    alt={photo.title}
                    onError={(e) => handleImageFallback(e)}
                  />
                  <div className="cb-polaroid-cap">{photo.title}</div>
                </div>
              ))}

              {/* Interactive Magnifier Lens revealing hidden cyan clues */}
              <div ref={magRef} className="cb-mag" aria-hidden="true">
                <div className="cb-lens">
                  <div ref={lensInnerRef} className="w-full h-full relative">
                    <div ref={clueLayerRef} className="cb-clue-layer">
                      {currentCase.clues.map((clue) => (
                        <div
                          key={clue.text}
                          style={{
                            position: 'absolute',
                            left: `${clue.x * 1.65}px`,
                            top: `${clue.y * 1.65}px`,
                            color: '#0e7490',
                            fontFamily: '"Roboto Mono", monospace',
                            fontWeight: 800,
                            fontSize: '20px',
                            letterSpacing: '0.12em',
                            border: '2px dashed #06b6d4',
                            padding: '6px 12px',
                            borderRadius: '6px',
                            background: 'rgba(207, 250, 254, 0.45)',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {clue.text}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="cb-mag-handle" />
              </div>

              {/* Diamond LB / RB Page Tabs */}
              <button
                type="button"
                className="cb-tab left"
                disabled={caseIdx === 0 || Boolean(isTurning)}
                onClick={() => goToCase(caseIdx - 1)}
                aria-label="Hồ sơ trước"
              >
                <svg width="44" height="68" viewBox="0 0 44 68">
                  <path d="M22 2 42 34 22 66 2 34Z" fill="#111" stroke="#f2f2f2" strokeWidth="2.4" />
                  <path d="M26 22 15 34l11 12" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className="cb-tab-chip">LB</span>
              </button>

              <button
                type="button"
                className="cb-tab right"
                disabled={caseIdx === cases.length - 1 || Boolean(isTurning)}
                onClick={() => goToCase(caseIdx + 1)}
                aria-label="Hồ sơ tiếp theo"
              >
                <svg width="44" height="68" viewBox="0 0 44 68">
                  <path d="M22 2 42 34 22 66 2 34Z" fill="#111" stroke="#f2f2f2" strokeWidth="2.4" />
                  <path d="M18 22l11 12-11 12" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className="cb-tab-chip">RB</span>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom-right Case Copy */}
        <div className={`cb-copy${copyFading ? ' is-fading' : ''}`} aria-live="polite">
          <p>{currentCase.copyP1}</p>
          <p>{currentCase.copyP2}</p>
        </div>

        {/* Bottom-left Gamepad Controls */}
        <nav className="cb-controls" aria-label="Casebook controls">
          <button
            type="button"
            className="cb-ctrl-btn"
            onClick={() => goToCase((caseIdx + 1) % cases.length)}
          >
            <svg className="cb-ctrl-icon" viewBox="0 0 42 42">
              <path
                d="M15 3h12v12h12v12H27v12H15V27H3V15h12z"
                fill="#d6cfc8"
                stroke="#8b8580"
                strokeWidth="1.5"
              />
              <path d="M21 7l3 4h-6zM21 35l3-4h-6zM7 21l4-3v6zM35 21l-4-3v6z" fill="#77706a" />
            </svg>
            <div>
              <span className="cb-ctrl-small">LẬT TRANG / HỒ SƠ</span>
              <span className="cb-ctrl-big">TIẾP THEO</span>
            </div>
          </button>

          <div className="cb-ctrl-sep" aria-hidden="true" />

          <Link to="/collections" className="cb-ctrl-btn">
            <svg className="cb-ctrl-icon" viewBox="0 0 42 42">
              <circle cx="21" cy="21" r="18.5" fill="none" stroke="#c9302c" strokeWidth="3" />
              <text
                x="21"
                y="28"
                textAnchor="middle"
                fill="#c9302c"
                fontFamily="Playfair Display, serif"
                fontWeight="900"
                fontSize="21"
              >
                B
              </text>
            </svg>
            <div>
              <span className="cb-ctrl-small">KHÁM PHÁ</span>
              <span className="cb-ctrl-big">BỘ SƯU TẬP</span>
            </div>
          </Link>
        </nav>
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
