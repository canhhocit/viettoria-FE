import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Compass,
  Globe2,
  Layers,
  Maximize2,
  Minus,
  Mountain,
  Orbit,
  PanelRightClose,
  PanelRightOpen,
  Plus,
  X,
} from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { getLocalizedProduct } from '../../utils/localizedEntities';
import {
  resolve3DModelUrl,
  resolve3DPreview,
  resolveImageUrl,
} from '../../utils/mediaResolver';
import '../../styles/heritage-map-3d.css';

export interface HeritageSiteLocation {
  id: string;
  code: string;
  mapLabel: string;
  name: string;
  subName: string;
  slug: string;
  epoch: string;
  city: 'hanoi' | 'hue' | 'saigon';
  cityName: string;
  location: string;
  lat: number;
  lng: number;
  heroImage: string;
  description: string;
  zoom?: number;
  pitch?: number;
  bearing?: number;
  elevationM?: number;
}

const formatCoordinates = (site: HeritageSiteLocation) =>
  `${site.lat.toFixed(5)}° N · ${site.lng.toFixed(5)}° E`;

export const HERITAGE_SITES: HeritageSiteLocation[] = [
  {
    id: '1',
    code: 'VT-HN-001',
    mapLabel: 'MC',
    name: 'Chùa Một Cột',
    subName: 'Diên Hựu Tự — Liên Hoa Đài',
    slug: 'chua-mot-cot',
    epoch: 'Thời Lý (Năm 1049)',
    city: 'hanoi',
    cityName: 'Thăng Long — Hà Nội',
    location: 'Đội Cấn, Ba Đình, Hà Nội',
    lat: 21.03583,
    lng: 105.83362,
    heroImage: '/images/chua-mot-cot-hero.webp',
    description:
      'Đài hoa sen nghìn năm tuổi, biểu tượng kiến trúc Phật giáo kinh thành Thăng Long thời Lý thịnh trị.',
    zoom: 17.2,
    pitch: 60,
    bearing: -24,
    elevationM: 12,
  },
  {
    id: '2',
    code: 'VT-HN-002',
    mapLabel: 'KV',
    name: 'Khuê Văn Các',
    subName: 'Gác Vẻ Đẹp Sao Khuê',
    slug: 'khue-van-cac',
    epoch: 'Triều Nguyễn (Năm 1805)',
    city: 'hanoi',
    cityName: 'Thăng Long — Hà Nội',
    location: 'Văn Miếu - Quốc Tử Giám, Đống Đa, Hà Nội',
    lat: 21.02861,
    lng: 105.83556,
    heroImage: '/images/khue-van-cac.webp',
    description:
      'Biểu tượng tinh hoa hiếu học của đất kinh kỳ, kiến trúc gỗ lầu vuông giao hòa trời đất.',
    zoom: 17.4,
    pitch: 62,
    bearing: 18,
    elevationM: 14,
  },
  {
    id: '3',
    code: 'VT-HN-003',
    mapLabel: 'CC',
    name: 'Cột Cờ Hà Nội',
    subName: 'Kỳ Đài Thăng Long',
    slug: 'cot-co-ha-noi',
    epoch: 'Triều Nguyễn (Năm 1812)',
    city: 'hanoi',
    cityName: 'Thăng Long — Hà Nội',
    location: '28A Điện Biên Phủ, Ba Đình, Hà Nội',
    lat: 21.0325,
    lng: 105.83972,
    heroImage: '/images/cot-co-ha-noi.webp',
    description:
      'Kỳ đài kiên cố xây dựng bằng gạch vồ nung, chứng nhân lịch sử thăng trầm của kinh đô nghìn năm.',
    zoom: 17.1,
    pitch: 58,
    bearing: -35,
    elevationM: 15,
  },
  {
    id: '4',
    code: 'VT-HUE-004',
    mapLabel: 'NM',
    name: 'Ngọ Môn Huế',
    subName: 'Cửa Chính Hoàng Thành Huế',
    slug: 'ngo-mon-hue',
    epoch: 'Triều Nguyễn (Năm 1833)',
    city: 'hue',
    cityName: 'Cố Đô Huế',
    location: 'Hoàng Thành Huế, TP. Huế',
    lat: 16.46768,
    lng: 107.57918,
    heroImage: '/images/ngo-mon-hue.webp',
    description:
      'Đỉnh cao kiến trúc cung đình triều Nguyễn với kết cấu lầu Ngũ Phụng chín tầng đao cong lộng lẫy.',
    zoom: 16.8,
    pitch: 60,
    bearing: 32,
    elevationM: 9,
  },
  {
    id: '5',
    code: 'VT-SG-005',
    mapLabel: 'NR',
    name: 'Bến Nhà Rồng',
    subName: 'Thương Cảng Sài Gòn 1863',
    slug: 'ben-nha-rong',
    epoch: 'Cận Đại (Năm 1863)',
    city: 'saigon',
    cityName: 'Sài Gòn — Gia Định',
    location: '01 Nguyễn Tất Thành, TP. Hồ Chí Minh',
    lat: 10.76824,
    lng: 106.70686,
    heroImage: '/images/ben-nha-rong.webp',
    description:
      'Giao thoa giữa kiến trúc Pháp thuộc và hoa văn rồng Á Đông bên dòng sông Sài Gòn phồn hoa.',
    zoom: 16.9,
    pitch: 56,
    bearing: -18,
    elevationM: 5,
  },
  {
    id: '6',
    code: 'VT-HN-006',
    mapLabel: 'LG',
    name: 'Lầu Gác Lê Sơ',
    subName: 'Khảo Cứu Hình Thái Kiến Trúc',
    slug: 'lau-gac-le-so',
    epoch: 'Thời Lê Sơ (Thế Kỷ XV)',
    city: 'hanoi',
    cityName: 'Đại Việt — Thời Lê Sơ',
    location: 'Khảo cứu kiến trúc cung đình Đại Việt',
    lat: 21.03444,
    lng: 105.84278,
    heroImage: '/3D/lau-gac-poster.webp',
    description:
      'Mô hình lầu gác tái hiện kiến trúc thời Lê Sơ trên cơ sở nghiên cứu các hình thái kiến trúc và hiện vật khảo cổ đồng đại.',
    zoom: 16.9,
    pitch: 58,
    bearing: 42,
    elevationM: 13,
  },
];

type MapStyleMode = 'satellite' | 'relief' | 'dark';

function buildCurvedArc(
  start: [number, number],
  end: [number, number],
  curveOffsetLng = 1.6,
  steps = 40
): [number, number][] {
  const pts: [number, number][] = [];
  const midLng = (start[0] + end[0]) * 0.5 + curveOffsetLng;
  const midLat = (start[1] + end[1]) * 0.5;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const inv = 1 - t;
    const lng = inv * inv * start[0] + 2 * inv * t * midLng + t * t * end[0];
    const lat = inv * inv * start[1] + 2 * inv * t * midLat + t * t * end[1];
    pts.push([lng, lat]);
  }
  return pts;
}

const HERITAGE_ARCS_GEOJSON: maplibregl.GeoJSONSourceSpecification['data'] = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { route: 'thang-long-to-hue' },
      geometry: {
        type: 'LineString',
        coordinates: buildCurvedArc([105.83556, 21.02861], [107.57918, 16.46768], 1.4),
      },
    },
    {
      type: 'Feature',
      properties: { route: 'hue-to-saigon' },
      geometry: {
        type: 'LineString',
        coordinates: buildCurvedArc([107.57918, 16.46768], [106.70686, 10.76824], 1.8),
      },
    },
  ],
};

interface HeritageMapProps {
  initialSiteId?: string;
  compactHeight?: boolean;
}

export const HeritageMap: React.FC<HeritageMapProps> = ({
  initialSiteId,
  compactHeight = false,
}) => {
  const { t, language } = useLanguage();

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markerElsRef = useRef<Record<string, { pin: HTMLDivElement; pulse: HTMLDivElement }>>({});
  const orbitRafRef = useRef<number>(0);
  const isOrbitingRef = useRef(false);
  const is3DRef = useRef(true);

  // Direct DOM refs for zero-rerender telemetry HUD
  const telCoordsRef = useRef<HTMLSpanElement>(null);
  const telZoomRef = useRef<HTMLSpanElement>(null);
  const telPitchRef = useRef<HTMLSpanElement>(null);
  const telBearingRef = useRef<HTMLSpanElement>(null);
  const compassArrowRef = useRef<HTMLDivElement>(null);

  const [activeSite, setActiveSite] = useState<HeritageSiteLocation>(
    () => HERITAGE_SITES.find((s) => s.id === initialSiteId) || HERITAGE_SITES[1]
  );
  const [activeRegion, setActiveRegion] = useState<'all' | 'hanoi' | 'hue' | 'saigon'>('all');
  const [styleMode, setStyleMode] = useState<MapStyleMode>('satellite');
  const [is3D, setIs3D] = useState(true);
  const [isOrbiting, setIsOrbiting] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [mobileSheetExpanded, setMobileSheetExpanded] = useState(false);
  const [isFullscreen3D, setIsFullscreen3D] = useState(false);

  const getLocalizedSite = useCallback(
    (site: HeritageSiteLocation): HeritageSiteLocation => {
      if (language === 'vi') return site;
      const localized = getLocalizedProduct(
        {
          id: site.id,
          slug: site.slug,
          name: site.name,
          subName: site.subName,
          shortDescription: site.description,
          location: site.location,
          epoch: site.epoch,
        } as unknown as Parameters<typeof getLocalizedProduct>[0],
        language
      );
      return {
        ...site,
        name: localized.name || site.name,
        subName: localized.subName || site.subName,
        description: localized.shortDescription || site.description,
        location: localized.location || site.location,
        epoch: localized.epoch || site.epoch,
      };
    },
    [language]
  );

  const currentSite = useMemo(
    () => getLocalizedSite(activeSite),
    [activeSite, getLocalizedSite]
  );

  const stopOrbit = useCallback(() => {
    isOrbitingRef.current = false;
    setIsOrbiting(false);
    if (orbitRafRef.current) {
      window.cancelAnimationFrame(orbitRafRef.current);
      orbitRafRef.current = 0;
    }
  }, []);

  const flyToSite = useCallback(
    (site: HeritageSiteLocation) => {
      setActiveSite(site);
      stopOrbit();
      const map = mapRef.current;
      if (!map) return;

      map.flyTo({
        center: [site.lng, site.lat],
        zoom: site.zoom ?? 17,
        pitch: is3DRef.current ? (site.pitch ?? 58) : 0,
        bearing: site.bearing ?? 0,
        duration: 2100,
        essential: true,
        curve: 1.45,
      });
    },
    [stopOrbit]
  );

  const jumpToRegion = useCallback(
    (region: 'all' | 'hanoi' | 'hue' | 'saigon') => {
      setActiveRegion(region);
      stopOrbit();
      const map = mapRef.current;
      if (!map) return;

      if (region === 'all') {
        map.flyTo({
          center: [106.65, 16.0],
          zoom: 5.5,
          pitch: is3DRef.current ? 36 : 0,
          bearing: -8,
          duration: 1800,
          essential: true,
        });
        return;
      }

      const site = HERITAGE_SITES.find((s) => s.city === region);
      if (site) {
        flyToSite(site);
      }
    },
    [flyToSite, stopOrbit]
  );

  // Sync active marker visual state without recreating markers
  useEffect(() => {
    Object.entries(markerElsRef.current).forEach(([id, refs]) => {
      const isActive = id === activeSite.id;
      refs.pin.classList.toggle('is-active', isActive);
      refs.pulse.style.display = isActive ? 'block' : 'none';
    });
  }, [activeSite.id]);

  // Initialize MapLibre GL 3D Map
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container) return;

    const initial = HERITAGE_SITES.find((s) => s.id === initialSiteId) || HERITAGE_SITES[1];

    const map = new maplibregl.Map({
      container,
      center: [initial.lng, initial.lat],
      zoom: initial.zoom ?? 17.2,
      pitch: initial.pitch ?? 60,
      bearing: initial.bearing ?? 18,
      maxPitch: 78,
      attributionControl: { compact: true },
      style: {
        version: 8,
        sources: {
          'esri-satellite': {
            type: 'raster',
            tiles: [
              'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
            ],
            tileSize: 256,
            maxzoom: 19,
            attribution: 'Esri World Imagery',
          },
          'esri-labels': {
            type: 'raster',
            tiles: [
              'https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
            ],
            tileSize: 256,
            maxzoom: 18,
          },
          'esri-topo': {
            type: 'raster',
            tiles: [
              'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
            ],
            tileSize: 256,
            maxzoom: 18,
            attribution: 'Esri World Topo',
          },
          'carto-dark': {
            type: 'raster',
            tiles: [
              'https://a.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}@2x.png',
            ],
            tileSize: 256,
            maxzoom: 19,
            attribution: 'CARTO',
          },
          'terrain-dem': {
            type: 'raster-dem',
            tiles: [
              'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png',
            ],
            encoding: 'terrarium',
            tileSize: 256,
            maxzoom: 15,
          },
          'heritage-arcs': {
            type: 'geojson',
            data: HERITAGE_ARCS_GEOJSON,
          },
        },
        layers: [
          {
            id: 'layer-satellite',
            type: 'raster',
            source: 'esri-satellite',
            layout: { visibility: 'visible' },
          },
          {
            id: 'layer-labels',
            type: 'raster',
            source: 'esri-labels',
            paint: { 'raster-opacity': 0.78 },
            layout: { visibility: 'visible' },
          },
          {
            id: 'layer-topo',
            type: 'raster',
            source: 'esri-topo',
            layout: { visibility: 'none' },
          },
          {
            id: 'layer-hillshade',
            type: 'hillshade',
            source: 'terrain-dem',
            layout: { visibility: 'none' },
            paint: {
              'hillshade-exaggeration': 0.55,
              'hillshade-shadow-color': '#0d1c16',
              'hillshade-highlight-color': '#faf7f0',
            },
          },
          {
            id: 'layer-dark',
            type: 'raster',
            source: 'carto-dark',
            layout: { visibility: 'none' },
          },
          {
            id: 'heritage-arcs-glow',
            type: 'line',
            source: 'heritage-arcs',
            paint: {
              'line-color': '#d4af37',
              'line-width': 6,
              'line-opacity': 0.22,
              'line-blur': 4,
            },
          },
          {
            id: 'heritage-arcs-line',
            type: 'line',
            source: 'heritage-arcs',
            paint: {
              'line-color': '#d4af37',
              'line-width': 1.8,
              'line-opacity': 0.85,
              'line-dasharray': [2.5, 2],
            },
          },
        ],
      },
    });

    mapRef.current = map;

    const updateTelemetry = () => {
      const center = map.getCenter();
      const zoom = map.getZoom();
      const pitch = map.getPitch();
      const bearing = map.getBearing();

      if (telCoordsRef.current) {
        telCoordsRef.current.textContent = `${center.lat.toFixed(4)}° N · ${center.lng.toFixed(4)}° E`;
      }
      if (telZoomRef.current) {
        telZoomRef.current.textContent = `Z ${zoom.toFixed(1)}`;
      }
      if (telPitchRef.current) {
        telPitchRef.current.textContent = `${Math.round(pitch)}°`;
      }
      if (telBearingRef.current) {
        const normalized = Math.round(((bearing % 360) + 360) % 360);
        telBearingRef.current.textContent = `${normalized}°`;
      }
      if (compassArrowRef.current) {
        compassArrowRef.current.style.transform = `rotate(${-bearing}deg)`;
      }
    };

    map.on('load', () => {
      try {
        map.setTerrain({ source: 'terrain-dem', exaggeration: 1.65 });
      } catch {
        // Fallback gracefully if terrain DEM is unsupported
      }

      try {
        map.setSky({
          'sky-color': '#183028',
          'sky-horizon-blend': 0.55,
          'horizon-color': '#d6c6a8',
          'horizon-fog-blend': 0.72,
          'fog-color': '#e8dcc8',
          'fog-ground-blend': 0.35,
        });
      } catch {
        // Ignore if MapLibre sky isn't supported in WebGL context
      }

      updateTelemetry();
    });

    map.on('move', updateTelemetry);
    map.on('mousedown', stopOrbit);
    map.on('touchstart', stopOrbit);
    map.on('wheel', stopOrbit);

    // Mount custom photo markers
    const createdMarkers: maplibregl.Marker[] = [];
    HERITAGE_SITES.forEach((site) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'hm3d-marker';
      btn.setAttribute('aria-label', site.name);

      const pin = document.createElement('div');
      pin.className = `hm3d-pin${site.id === initial.id ? ' is-active' : ''}`;

      const pulse = document.createElement('div');
      pulse.className = 'hm3d-pulse';
      pulse.style.display = site.id === initial.id ? 'block' : 'none';

      const img = document.createElement('img');
      img.className = 'hm3d-thumb';
      img.src = resolve3DPreview(site.slug)?.poster || resolveImageUrl(site.heroImage);
      img.alt = site.name;
      img.loading = 'lazy';

      pin.appendChild(pulse);
      pin.appendChild(img);

      const stem = document.createElement('div');
      stem.className = 'hm3d-stem';

      const label = document.createElement('span');
      label.className = 'hm3d-label';
      label.textContent = site.name;

      btn.appendChild(pin);
      btn.appendChild(stem);
      btn.appendChild(label);

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        flyToSite(site);
        setDrawerOpen(true);
      });

      markerElsRef.current[site.id] = { pin, pulse };

      const marker = new maplibregl.Marker({
        element: btn,
        anchor: 'bottom',
      })
        .setLngLat([site.lng, site.lat])
        .addTo(map);

      createdMarkers.push(marker);
    });

    return () => {
      stopOrbit();
      createdMarkers.forEach((m) => m.remove());
      markerElsRef.current = {};
      map.remove();
      mapRef.current = null;
    };
  }, [flyToSite, initialSiteId, stopOrbit]);

  // Switch map style layers
  const handleStyleChange = (mode: MapStyleMode) => {
    setStyleMode(mode);
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded()) return;

    const vis = (show: boolean) => (show ? 'visible' : 'none');
    try {
      map.setLayoutProperty('layer-satellite', 'visibility', vis(mode === 'satellite'));
      map.setLayoutProperty('layer-labels', 'visibility', vis(mode === 'satellite'));
      map.setLayoutProperty('layer-topo', 'visibility', vis(mode === 'relief'));
      map.setLayoutProperty('layer-hillshade', 'visibility', vis(mode === 'relief'));
      map.setLayoutProperty('layer-dark', 'visibility', vis(mode === 'dark'));
    } catch {
      // Ignore if layers are not yet ready
    }
  };

  const toggle3DMode = () => {
    const next = !is3D;
    is3DRef.current = next;
    setIs3D(next);
    const map = mapRef.current;
    if (!map) return;

    try {
      if (next) {
        map.setTerrain({ source: 'terrain-dem', exaggeration: 1.65 });
      } else {
        map.setTerrain(null);
      }
    } catch {
      // ignore
    }

    map.easeTo({
      pitch: next ? (activeSite.pitch ?? 58) : 0,
      duration: 900,
    });
  };

  const toggleOrbit = () => {
    if (isOrbitingRef.current) {
      stopOrbit();
      return;
    }
    const map = mapRef.current;
    if (!map) return;

    if (!is3DRef.current) {
      is3DRef.current = true;
      setIs3D(true);
      map.easeTo({ pitch: 58, duration: 600 });
    }

    isOrbitingRef.current = true;
    setIsOrbiting(true);

    const step = () => {
      if (!isOrbitingRef.current || !mapRef.current) return;
      mapRef.current.rotateTo((mapRef.current.getBearing() + 0.16) % 360, {
        duration: 0,
      });
      orbitRafRef.current = window.requestAnimationFrame(step);
    };
    orbitRafRef.current = window.requestAnimationFrame(step);
  };

  const cycleSite = (delta: number) => {
    const idx = HERITAGE_SITES.findIndex((s) => s.id === activeSite.id);
    const nextIdx = (idx + delta + HERITAGE_SITES.length) % HERITAGE_SITES.length;
    flyToSite(HERITAGE_SITES[nextIdx]);
  };

  const currentIdx = HERITAGE_SITES.findIndex((s) => s.id === activeSite.id);

  return (
    <div
      className={`hm3d-root ${
        compactHeight ? 'h-[540px] sm:h-[620px]' : 'h-full'
      }`}
    >
      {/* MapLibre WebGL Canvas */}
      <div ref={mapContainerRef} className="absolute inset-0 h-full w-full" />

      {/* Top-Left: Atlas Title & Region Jumpers */}
      <div className="pointer-events-none absolute left-3 top-3 sm:left-5 sm:top-5 z-20 flex flex-col gap-2 max-w-[calc(100%-84px)]">
        <div className="pointer-events-auto hm3d-glass inline-flex flex-wrap items-center gap-1.5 rounded-full px-2.5 py-1.5">
          <div className="flex items-center gap-1.5 px-2 text-brass-light">
            <Compass className="h-3.5 w-3.5" />
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] hidden sm:inline">
              {t('mapPage.subtitle', 'Bản Đồ 3D Thực Địa')}
            </span>
          </div>
          <div className="h-3.5 w-px bg-paper/15 hidden sm:block" />
          {(
            [
              { id: 'all', label: t('map.allRegions', 'Toàn quốc') },
              { id: 'hanoi', label: t('map.hanoi', 'Hà Nội') },
              { id: 'hue', label: t('map.hue', 'Huế') },
              { id: 'saigon', label: t('map.saigon', 'Sài Gòn') },
            ] as const
          ).map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => jumpToRegion(r.id)}
              className={`rounded-full px-2.5 py-1 font-sans text-[11px] font-semibold transition-all ${
                activeRegion === r.id
                  ? 'bg-brass text-forest shadow-sm'
                  : 'text-paper/80 hover:bg-paper/10 hover:text-paper'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Top-Right: Style Switcher, 3D/2D, Orbit & Zoom Controls */}
      <div className="pointer-events-none absolute right-3 top-3 sm:right-5 sm:top-5 z-20 flex flex-col items-end gap-2">
        <div className="pointer-events-auto hm3d-glass flex items-center gap-1 rounded-full p-1">
          <button
            type="button"
            onClick={() => handleStyleChange('satellite')}
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
              styleMode === 'satellite'
                ? 'bg-brass text-forest'
                : 'text-paper/80 hover:text-paper'
            }`}
            title="Vệ tinh 3D"
          >
            <Globe2 className="h-3.5 w-3.5" />
            <span className="hidden md:inline">{t('map.layerSatellite', 'Vệ tinh')}</span>
          </button>
          <button
            type="button"
            onClick={() => handleStyleChange('relief')}
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
              styleMode === 'relief'
                ? 'bg-brass text-forest'
                : 'text-paper/80 hover:text-paper'
            }`}
            title="Địa hình"
          >
            <Mountain className="h-3.5 w-3.5" />
            <span className="hidden md:inline">{t('map.layerRelief', 'Địa hình')}</span>
          </button>
          <button
            type="button"
            onClick={() => handleStyleChange('dark')}
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
              styleMode === 'dark'
                ? 'bg-brass text-forest'
                : 'text-paper/80 hover:text-paper'
            }`}
            title="Bản đồ đêm"
          >
            <Layers className="h-3.5 w-3.5" />
            <span className="hidden md:inline">{t('map.layerDark', 'Đêm')}</span>
          </button>
        </div>

        <div className="pointer-events-auto hm3d-glass flex items-center gap-1 rounded-full p-1">
          <button
            type="button"
            onClick={toggle3DMode}
            className={`rounded-full px-2.5 py-1 font-mono text-[11px] font-bold transition-colors ${
              is3D ? 'bg-brass text-forest' : 'text-paper/80 hover:text-paper'
            }`}
          >
            {is3D ? '3D' : '2D'}
          </button>
          <button
            type="button"
            onClick={toggleOrbit}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
              isOrbiting
                ? 'bg-brass text-forest'
                : 'text-paper/80 hover:text-paper'
            }`}
            title={t('map.orbit360', 'Bay xoay 360° quanh di sản')}
          >
            <Orbit className={`h-3.5 w-3.5 ${isOrbiting ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">360°</span>
          </button>
          <div className="h-3.5 w-px bg-paper/15" />
          <button
            type="button"
            onClick={() => mapRef.current?.zoomIn({ duration: 300 })}
            className="rounded-full p-1.5 text-paper/80 hover:bg-paper/10 hover:text-paper"
            aria-label="Phóng to"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => mapRef.current?.zoomOut({ duration: 300 })}
            className="rounded-full p-1.5 text-paper/80 hover:bg-paper/10 hover:text-paper"
            aria-label="Thu nhỏ"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              stopOrbit();
              mapRef.current?.easeTo({ bearing: 0, duration: 500 });
            }}
            className="rounded-full p-1.5 text-paper/80 hover:bg-paper/10 hover:text-paper"
            title="Hướng Bắc"
            aria-label="Đưa về hướng Bắc"
          >
            <div ref={compassArrowRef} className="transition-transform duration-75">
              <Compass className="h-3.5 w-3.5 text-brass-light" />
            </div>
          </button>
          <button
            type="button"
            onClick={() => setDrawerOpen((v) => !v)}
            className="hidden lg:inline-flex rounded-full p-1.5 text-paper/80 hover:bg-paper/10 hover:text-paper"
            title={drawerOpen ? 'Thu gọn hồ sơ' : 'Mở hồ sơ di sản'}
            aria-label="Bật/tắt bảng hồ sơ"
          >
            {drawerOpen ? (
              <PanelRightClose className="h-3.5 w-3.5 text-brass-light" />
            ) : (
              <PanelRightOpen className="h-3.5 w-3.5 text-brass-light" />
            )}
          </button>
        </div>
      </div>

      {/* Bottom-Left: Live Geodetic Telemetry HUD */}
      <div className="pointer-events-none absolute bottom-4 left-3 sm:left-5 z-20 hidden sm:flex items-center gap-3 hm3d-glass-subtle rounded-full px-3.5 py-1.5 font-mono text-[10.5px] text-paper/85">
        <span ref={telCoordsRef} className="text-brass-light">
          {formatCoordinates(activeSite)}
        </span>
        <span className="h-3 w-px bg-paper/20" />
        <span>
          Z: <strong ref={telZoomRef}>{activeSite.zoom?.toFixed(1) ?? '17.0'}</strong>
        </span>
        <span>
          PITCH: <strong ref={telPitchRef}>{activeSite.pitch ?? 60}°</strong>
        </span>
        <span>
          HDG: <strong ref={telBearingRef}>0°</strong>
        </span>
      </div>

      {/* Desktop Right Field Dossier Drawer */}
      {drawerOpen && (
        <aside className="hidden lg:flex flex-col absolute right-5 top-28 bottom-5 z-20 w-[380px] rounded-xl hm3d-glass text-paper overflow-hidden">
          {/* Quick Site Switcher Strip */}
          <div className="flex items-center justify-between border-b border-paper/10 px-4 py-3">
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-brass-light">
                {currentSite.code}
              </span>
              <span className="text-paper/30">·</span>
              <span className="font-mono text-[10px] text-paper/65">
                {String(currentIdx + 1).padStart(2, '0')}/{String(HERITAGE_SITES.length).padStart(2, '0')}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => cycleSite(-1)}
                className="rounded-full border border-paper/15 p-1 text-paper/80 hover:border-brass hover:text-brass-light transition-colors"
                aria-label="Di sản trước"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => cycleSite(1)}
                className="rounded-full border border-paper/15 p-1 text-paper/80 hover:border-brass hover:text-brass-light transition-colors"
                aria-label="Di sản tiếp theo"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Scrollable Dossier Body */}
          <div className="hm3d-scroll flex-1 overflow-y-auto p-4 space-y-4">
            {/* Quick Site Pills */}
            <div className="flex flex-wrap gap-1.5">
              {HERITAGE_SITES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => flyToSite(s)}
                  className={`rounded-full px-2.5 py-1 text-[10.5px] font-semibold transition-all ${
                    s.id === activeSite.id
                      ? 'bg-brass text-forest'
                      : 'border border-paper/15 text-paper/75 hover:border-brass/60 hover:text-paper'
                  }`}
                >
                  {s.mapLabel} · {s.name}
                </button>
              ))}
            </div>

            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-brass">
                {currentSite.epoch}
              </p>
              <h2 className="mt-1 font-serif text-2xl font-bold text-paper leading-tight">
                {currentSite.name}
              </h2>
              <p className="text-xs text-paper/65 mt-0.5">{currentSite.subName}</p>
            </div>

            {/* Inline 3D Preview */}
            <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-brass/30 bg-[#07110d]">
              <model-viewer
                key={`dossier-${currentSite.slug}`}
                src={resolve3DModelUrl(currentSite.slug)}
                poster={resolve3DPreview(currentSite.slug)?.poster}
                alt={`Mô hình 3D ${currentSite.name}`}
                camera-controls
                auto-rotate=""
                rotation-per-second="14deg"
                shadow-intensity="1.2"
                exposure="1.05"
                interaction-prompt="none"
                style={{ width: '100%', height: '100%', backgroundColor: 'transparent' }}
              />
              <button
                type="button"
                onClick={() => setIsFullscreen3D(true)}
                className="absolute right-2.5 top-2.5 z-10 inline-flex items-center gap-1 rounded-full bg-forest-dark/85 border border-brass/40 px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider text-brass-light hover:bg-brass hover:text-forest transition-colors"
              >
                <Maximize2 className="h-3 w-3" />
                <span>3D Full</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 rounded-lg border border-paper/10 bg-paper/5 p-2.5 font-mono text-[10px]">
              <div>
                <span className="block text-paper/45 uppercase">Tọa độ</span>
                <span className="text-brass-light">{formatCoordinates(currentSite)}</span>
              </div>
              <div>
                <span className="block text-paper/45 uppercase">Cao độ địa hình</span>
                <span className="text-paper">+{currentSite.elevationM ?? 10}m ASL</span>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-paper/80">{currentSite.description}</p>
          </div>

          {/* Dossier Footer CTA */}
          <div className="border-t border-paper/10 p-4">
            <Link
              to={`/products/${currentSite.slug}`}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-brass px-4 py-2.5 text-xs font-sans font-bold uppercase tracking-wider text-forest hover:bg-brass-light transition-colors"
            >
              <span>{t('map.viewDetail', 'Khám phá hồ sơ 3D')}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </aside>
      )}

      {/* Mobile Bottom Dossier Sheet */}
      <div className="lg:hidden absolute inset-x-3 bottom-3 z-20">
        <div className="hm3d-glass rounded-xl p-3 text-paper">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setMobileSheetExpanded((v) => !v)}
              className="min-w-0 flex-1 text-left"
            >
              <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-brass-light">
                {currentSite.code} · {currentSite.epoch}
              </p>
              <h3 className="font-serif text-lg font-bold truncate">{currentSite.name}</h3>
            </button>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => cycleSite(-1)}
                className="rounded-full border border-paper/20 p-1.5 text-paper/80"
                aria-label="Trước"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => cycleSite(1)}
                className="rounded-full border border-paper/20 p-1.5 text-paper/80"
                aria-label="Tiếp"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <Link
                to={`/products/${currentSite.slug}`}
                className="rounded-full bg-brass px-3 py-1.5 text-[11px] font-bold text-forest"
              >
                3D →
              </Link>
            </div>
          </div>

          {mobileSheetExpanded && (
            <div className="mt-3 pt-3 border-t border-paper/10 space-y-2.5">
              <p className="text-xs text-paper/80 leading-relaxed">{currentSite.description}</p>
              <div className="flex flex-wrap gap-1.5">
                {HERITAGE_SITES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => flyToSite(s)}
                    className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                      s.id === activeSite.id
                        ? 'bg-brass text-forest'
                        : 'border border-paper/15 text-paper/75'
                    }`}
                  >
                    {s.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Fullscreen 3D Inspector Modal */}
      {isFullscreen3D && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
          <div className="relative w-full max-w-4xl rounded-2xl border border-brass/40 bg-forest-dark p-4 sm:p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-brass">
                  {currentSite.code} · {currentSite.epoch}
                </p>
                <h3 className="font-serif text-xl sm:text-2xl font-bold text-paper">
                  {currentSite.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsFullscreen3D(false)}
                className="rounded-full border border-paper/20 p-2 text-paper/80 hover:border-brass hover:text-brass-light"
                aria-label="Đóng"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="aspect-[16/10] w-full rounded-xl overflow-hidden border border-brass/25 bg-[#07110d]">
              <model-viewer
                key={`modal-${currentSite.slug}`}
                src={resolve3DModelUrl(currentSite.slug)}
                poster={resolve3DPreview(currentSite.slug)?.poster}
                alt={`Mô hình 3D ${currentSite.name}`}
                camera-controls
                auto-rotate=""
                rotation-per-second="14deg"
                shadow-intensity="1.2"
                exposure="1.05"
                interaction-prompt="none"
                style={{ width: '100%', height: '100%', backgroundColor: 'transparent' }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HeritageMap;
