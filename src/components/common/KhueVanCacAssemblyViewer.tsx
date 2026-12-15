import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  Eye,
  Layers,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Sparkles,
  Wrench,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

interface KhueVanCacPartMeta {
  nodeName: string;
  label: string;
  group: string;
  stageOrder: number;
  start: number;
  duration: number;
  travel: [number, number, number]; // Assembly arrival vector (relative to final pos)
  explodeOffset: [number, number, number]; // Exploded view offset
  description: string;
}

const PART_CATALOG: KhueVanCacPartMeta[] = [
  {
    nodeName: '01_De_Nen_Da',
    label: 'Đế Nền Đá Thanh',
    group: '1. Nền Móng',
    stageOrder: 1,
    start: 0.0,
    duration: 0.14,
    travel: [0, 0.5, 0],
    explodeOffset: [0, -0.35, 0],
    description: 'Bệ đá vuông vức tạo mặt bằng vững chãi, biểu trưng cho yếu tố "Đất Vuông" trong triết lý Á Đông.',
  },
  {
    nodeName: '02_Tru_Da_Dong_Bac',
    label: 'Trụ Đá Đông Bắc',
    group: '2. Bốn Trụ Đá Tầng Dưới',
    stageOrder: 2,
    start: 0.11,
    duration: 0.16,
    travel: [0, 0.85, 0],
    explodeOffset: [0.38, -0.1, -0.38],
    description: 'Một trong bốn trụ gạch đá vuông lớn chạm khắc hoa văn tinh xảo, chịu lực chính cho toàn bộ gác gỗ bên trên.',
  },
  {
    nodeName: '03_Tru_Da_Tay_Bac',
    label: 'Trụ Đá Tây Bắc',
    group: '2. Bốn Trụ Đá Tầng Dưới',
    stageOrder: 2,
    start: 0.15,
    duration: 0.16,
    travel: [0, 0.85, 0],
    explodeOffset: [-0.38, -0.1, -0.38],
    description: 'Trụ đá góc Tây Bắc nối liền hệ bậc tam cấp, mở ra ba lối vòm cuốn thông thoáng bốn mặt.',
  },
  {
    nodeName: '04_Tru_Da_Tay_Nam',
    label: 'Trụ Đá Tây Nam',
    group: '2. Bốn Trụ Đá Tầng Dưới',
    stageOrder: 2,
    start: 0.19,
    duration: 0.16,
    travel: [0, 0.85, 0],
    explodeOffset: [-0.38, -0.1, 0.38],
    description: 'Trụ đá góc Tây Nam hướng về Giếng Thiên Quang, tạo thế cân xứng uy nghi cho tầng hạ.',
  },
  {
    nodeName: '05_Tru_Da_Dong_Nam',
    label: 'Trụ Đá Đông Nam',
    group: '2. Bốn Trụ Đá Tầng Dưới',
    stageOrder: 2,
    start: 0.23,
    duration: 0.16,
    travel: [0, 0.85, 0],
    explodeOffset: [0.38, -0.1, 0.38],
    description: 'Trụ đá góc Đông Nam hoàn thiện tứ trụ vững bền, nâng đỡ toàn bộ sàn gỗ tầng hai.',
  },
  {
    nodeName: '06A_San_Va_Lan_Can',
    label: 'Sàn & Lan Can Con Tiện',
    group: '3. Kết Cấu Sàn & Cột Gỗ',
    stageOrder: 3,
    start: 0.35,
    duration: 0.16,
    travel: [0, 0.9, 0],
    explodeOffset: [0, 0.28, 0],
    description: 'Hệ dầm sàn gỗ lim và lan can con tiện bao quanh bốn phía, chuyển tiếp từ khối đế vuông sang gác lầu thanh thoát.',
  },
  {
    nodeName: '06B_Cot_Goc_Tay_Nam',
    label: 'Cột Góc Tây Nam',
    group: '3. Kết Cấu Sàn & Cột Gỗ',
    stageOrder: 4,
    start: 0.47,
    duration: 0.13,
    travel: [0, 0.65, 0],
    explodeOffset: [-0.34, 0.48, 0.34],
    description: 'Cột góc gỗ lim sơn son liên kết mộng ngàm vào hệ dầm sàn tầng hai.',
  },
  {
    nodeName: '06C_Cot_Goc_Dong_Nam',
    label: 'Cột Góc Đông Nam',
    group: '3. Kết Cấu Sàn & Cột Gỗ',
    stageOrder: 4,
    start: 0.50,
    duration: 0.13,
    travel: [0, 0.65, 0],
    explodeOffset: [0.34, 0.48, 0.34],
    description: 'Cột góc gỗ lim sơn son phía Đông Nam giữ khung vách và đỡ vì kèo mái dưới.',
  },
  {
    nodeName: '06D_Cot_Goc_Dong_Bac',
    label: 'Cột Góc Đông Bắc',
    group: '3. Kết Cấu Sàn & Cột Gỗ',
    stageOrder: 4,
    start: 0.53,
    duration: 0.13,
    travel: [0, 0.65, 0],
    explodeOffset: [0.34, 0.48, -0.34],
    description: 'Cột góc gỗ lim sơn son phía Đông Bắc định hình khung lầu bát phương.',
  },
  {
    nodeName: '06E_Cot_Goc_Tay_Bac',
    label: 'Cột Góc Tây Bắc',
    group: '3. Kết Cấu Sàn & Cột Gỗ',
    stageOrder: 4,
    start: 0.56,
    duration: 0.13,
    travel: [0, 0.65, 0],
    explodeOffset: [-0.34, 0.48, -0.34],
    description: 'Cột góc gỗ lim sơn son phía Tây Bắc hoàn thiện tứ cột khung gác.',
  },
  {
    nodeName: '06F_Tuong_Truoc',
    label: 'Tường & Cửa Sổ Tròn (Trước)',
    group: '4. Vách Gỗ & Cửa Sao Khuê',
    stageOrder: 5,
    start: 0.64,
    duration: 0.14,
    travel: [0, 0.18, 0.65],
    explodeOffset: [0, 0.55, 0.58],
    description: 'Vách gỗ sơn son với cửa sổ tròn tỏa tia sáng sao Khuê (Nhật Nguyệt) hướng ra hồ Thiên Quang.',
  },
  {
    nodeName: '06G_Tuong_Sau',
    label: 'Tường & Cửa Sổ Tròn (Sau)',
    group: '4. Vách Gỗ & Cửa Sao Khuê',
    stageOrder: 5,
    start: 0.67,
    duration: 0.14,
    travel: [0, 0.18, -0.65],
    explodeOffset: [0, 0.55, -0.58],
    description: 'Vách gỗ mặt sau cùng cửa sổ tròn đối xứng, giúp ánh sáng xuyên suốt qua gác Khuê Văn.',
  },
  {
    nodeName: '06H_Tuong_Phai',
    label: 'Tường & Cửa Sổ Tròn (Phải)',
    group: '4. Vách Gỗ & Cửa Sao Khuê',
    stageOrder: 5,
    start: 0.70,
    duration: 0.14,
    travel: [0.65, 0.18, 0],
    explodeOffset: [0.58, 0.55, 0],
    description: 'Vách gỗ mặt phải chạm khắc hoa văn gỗ truyền thống kết hợp cửa sổ tròn đón gió.',
  },
  {
    nodeName: '06I_Tuong_Trai',
    label: 'Tường & Cửa Sổ Tròn (Trái)',
    group: '4. Vách Gỗ & Cửa Sao Khuê',
    stageOrder: 5,
    start: 0.73,
    duration: 0.14,
    travel: [-0.65, 0.18, 0],
    explodeOffset: [-0.58, 0.55, 0],
    description: 'Vách gỗ mặt trái hoàn thiện không gian gác lầu trên kín đáo mà vẫn giao hòa thiên nhiên.',
  },
  {
    nodeName: '07_Mai_Duoi',
    label: 'Hệ Mái Chồng Diêm (Dưới)',
    group: '5. Hệ Mái Hai Tầng',
    stageOrder: 6,
    start: 0.80,
    duration: 0.14,
    travel: [0, 1.05, 0],
    explodeOffset: [0, 0.46, 0],
    description: 'Tầng mái dưới lợp ngói mũi hài cổ kính với bốn góc đao uốn cong nhẹ nhàng.',
  },
  {
    nodeName: '08_Mai_Tren',
    label: 'Hệ Mái Chồng Diêm (Trên)',
    group: '5. Hệ Mái Hai Tầng',
    stageOrder: 7,
    start: 0.87,
    duration: 0.13,
    travel: [0, 1.2, 0],
    explodeOffset: [0, 0.76, 0],
    description: 'Tầng mái thượng đỉnh hoàn thiện dáng vẻ thanh tao đặc trưng của kiến trúc Thăng Long thế kỷ XIX.',
  },
];

const PART_MAP = new Map(PART_CATALOG.map((p) => [p.nodeName, p]));

interface PartRuntime {
  meta: KhueVanCacPartMeta;
  group: THREE.Group;
  solidMeshes: THREE.Mesh[];
  wireLine: THREE.LineSegments;
  wireMat: THREE.LineBasicMaterial;
  baseCenter: THREE.Vector3;
  baseMaterialColors: Map<THREE.Mesh, { color: THREE.Color; emissive: THREE.Color; opacity: number; roughness: number }>;
}

const createSurfaceNoiseTexture = (): THREE.CanvasTexture => {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const img = ctx.createImageData(128, 128);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = 195 + Math.floor(Math.random() * 55);
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
};

const easeOutCubic = (x: number): number => 1 - Math.pow(1 - x, 3);
const clamp01 = (x: number): number => Math.max(0, Math.min(1, x));

interface KhueVanCacAssemblyViewerProps {
  modelUrl: string;
  posterUrl: string;
  productName: string;
}

export const KhueVanCacAssemblyViewer: React.FC<KhueVanCacAssemblyViewerProps> = ({
  modelUrl,
  posterUrl,
  productName,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [selectedPartName, setSelectedPartName] = useState<string | null>(null);
  const [hoveredPartName, setHoveredPartName] = useState<string | null>(null);
  const [isolateSelected, setIsolateSelected] = useState(false);

  // Assembly & Explode state
  const [phase, setPhase] = useState<number>(1); // 0..1 assembly progress
  const [isAssembling, setIsAssembling] = useState(false);
  const [explodeFactor, setExplodeFactor] = useState<number>(0); // 0..1
  const [autoRotate, setAutoRotate] = useState(false);
  const [showPartDrawer, setShowPartDrawer] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Refs synced into animation loop
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const isAssemblingRef = useRef(isAssembling);
  isAssemblingRef.current = isAssembling;
  const explodeTargetRef = useRef(explodeFactor);
  explodeTargetRef.current = explodeFactor;
  const explodeCurrentRef = useRef(0);
  const selectedRef = useRef(selectedPartName);
  selectedRef.current = selectedPartName;
  const hoveredRef = useRef(hoveredPartName);
  hoveredRef.current = hoveredPartName;
  const isolateRef = useRef(isolateSelected);
  isolateRef.current = isolateSelected;
  const autoRotateRef = useRef(autoRotate);
  autoRotateRef.current = autoRotate;

  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const partsRuntimeRef = useRef<PartRuntime[]>([]);
  const cameraTweenRef = useRef<{
    active: boolean;
    targetPos: THREE.Vector3;
    targetLook: THREE.Vector3;
    progress: number;
  }>({
    active: false,
    targetPos: new THREE.Vector3(2.5, 1.8, 2.5),
    targetLook: new THREE.Vector3(0, 0.95, 0),
    progress: 0,
  });

  const selectedMeta = useMemo(
    () => (selectedPartName ? PART_MAP.get(selectedPartName) || null : null),
    [selectedPartName],
  );

  const focusCameraOnPart = useCallback((nodeName: string | null) => {
    const controls = controlsRef.current;
    const camera = cameraRef.current;
    if (!controls || !camera) return;

    if (!nodeName) {
      cameraTweenRef.current = {
        active: true,
        targetPos: new THREE.Vector3(2.45, 1.75, 2.55),
        targetLook: new THREE.Vector3(0, 0.92, 0),
        progress: 0,
      };
      return;
    }

    const rt = partsRuntimeRef.current.find((p) => p.meta.nodeName === nodeName);
    if (!rt) return;

    const worldBox = new THREE.Box3().setFromObject(rt.group);
    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    worldBox.getCenter(center);
    worldBox.getSize(size);

    const dist = Math.max(1.25, size.length() * 1.9);
    const dir = camera.position.clone().sub(controls.target).normalize();
    if (dir.lengthSq() < 0.01) dir.set(1, 0.5, 1).normalize();
    // Keep camera slightly elevated
    dir.y = Math.max(0.25, Math.min(0.65, dir.y));
    dir.normalize();

    cameraTweenRef.current = {
      active: true,
      targetPos: center.clone().addScaledVector(dir, dist),
      targetLook: center,
      progress: 0,
    };
  }, []);

  const handleSelectPart = useCallback(
    (nodeName: string | null) => {
      if (nodeName === selectedRef.current) {
        setSelectedPartName(null);
        setIsolateSelected(false);
        focusCameraOnPart(null);
        return;
      }
      setSelectedPartName(nodeName);
      if (nodeName && phaseRef.current < 0.99) {
        setIsAssembling(false);
        setPhase(1);
      }
      focusCameraOnPart(nodeName);
    },
    [focusCameraOnPart],
  );

  const handleStartAutoAssemble = () => {
    setSelectedPartName(null);
    setIsolateSelected(false);
    setExplodeFactor(0);
    if (phase >= 0.99) {
      setPhase(0);
    }
    setIsAssembling(true);
    focusCameraOnPart(null);
  };

  const handleToggleExplode = () => {
    setIsAssembling(false);
    setPhase(1);
    const next = explodeFactor > 0.5 ? 0 : 1;
    setExplodeFactor(next);
    if (next > 0.5) {
      cameraTweenRef.current = {
        active: true,
        targetPos: new THREE.Vector3(3.65, 2.55, 3.75),
        targetLook: new THREE.Vector3(0, 1.22, 0),
        progress: 0,
      };
    } else {
      focusCameraOnPart(null);
    }
  };

  const handleResetView = () => {
    setSelectedPartName(null);
    setIsolateSelected(false);
    setIsAssembling(false);
    setPhase(1);
    setExplodeFactor(0);
    focusCameraOnPart(null);
  };

  const handleZoom = (direction: 'in' | 'out') => {
    const cam = cameraRef.current;
    const ctrls = controlsRef.current;
    if (!cam || !ctrls) return;
    const offset = cam.position.clone().sub(ctrls.target);
    const factor = direction === 'in' ? 0.8 : 1.25;
    const newLen = Math.max(1.0, Math.min(6.0, offset.length() * factor));
    offset.setLength(newLen);
    cam.position.copy(ctrls.target).add(offset);
    ctrls.update();
  };

  const toggleFullscreen = async () => {
    if (!stageRef.current) return;
    if (document.fullscreenElement === stageRef.current) {
      await document.exitFullscreen?.();
      return;
    }
    await stageRef.current.requestFullscreen?.();
  };

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(document.fullscreenElement === stageRef.current);
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Main Three.js setup
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 500;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.05, 50);
    camera.position.set(2.45, 1.75, 2.55);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // PMREM Environment for realistic reflections on lacquered wood & stone
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.65;

    // 3-Point Museum Studio Lighting
    const hemiLight = new THREE.HemisphereLight(0xfff6e8, 0x2c2218, 0.75);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.1);
    keyLight.position.set(3.2, 5.2, 3.4);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 14;
    keyLight.shadow.camera.left = -2.0;
    keyLight.shadow.camera.right = 2.0;
    keyLight.shadow.camera.top = 2.6;
    keyLight.shadow.camera.bottom = -1.2;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.025;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd9b36c, 0.95);
    rimLight.position.set(-3.0, 2.8, -3.2);
    scene.add(rimLight);

    // Ground shadow catcher + subtle museum dial ring
    const groundGeo = new THREE.PlaneGeometry(12, 12);
    const groundMat = new THREE.ShadowMaterial({ opacity: 0.36 });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.002;
    ground.receiveShadow = true;
    scene.add(ground);

    const ringGeo = new THREE.RingGeometry(0.95, 0.97, 96);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xc8a156,
      transparent: true,
      opacity: 0.25,
      side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.001;
    scene.add(ring);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.target.set(0, 0.92, 0);
    controls.minDistance = 1.0;
    controls.maxDistance = 6.0;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.update();
    controlsRef.current = controls;

    // Cancel camera tween if user grabs controls
    const stopTween = () => {
      cameraTweenRef.current.active = false;
    };
    controls.addEventListener('start', stopTween);

    const noiseTex = createSurfaceNoiseTexture();
    const assemblyRoot = new THREE.Group();
    scene.add(assemblyRoot);

    const loader = new GLTFLoader();
    let disposed = false;

    loader.load(
      modelUrl,
      (gltf) => {
        if (disposed) return;

        const runtimes: PartRuntime[] = [];

        gltf.scene.traverse((obj) => {
          // Top-level named nodes or meshes matching PART_CATALOG
          const meta = PART_MAP.get(obj.name);
          if (!meta) return;

          const partGroup = new THREE.Group();
          partGroup.name = meta.nodeName;
          const solidMeshes: THREE.Mesh[] = [];
          const baseMaterialColors = new Map<
            THREE.Mesh,
            { color: THREE.Color; emissive: THREE.Color; opacity: number; roughness: number }
          >();

          const collectMesh = (m: THREE.Mesh) => {
            const clonedMesh = m.clone();
            clonedMesh.castShadow = true;
            clonedMesh.receiveShadow = true;

            const origMat = (Array.isArray(m.material) ? m.material[0] : m.material) as THREE.MeshStandardMaterial;
            const mat = origMat ? origMat.clone() : new THREE.MeshStandardMaterial({ color: 0x995544 });

            // Photorealistic heritage material palette by architectural part role
            if (meta.nodeName.includes('De_Nen_Da')) {
              mat.color.setHex(0x5b5e59); // Đá xanh Thanh Hóa trầm
              mat.roughness = 0.88;
              mat.metalness = 0.04;
            } else if (meta.nodeName.includes('Tru_Da')) {
              mat.color.setHex(0x8c4b37); // Gạch vồ cổ Thăng Long
              mat.roughness = 0.82;
              mat.metalness = 0.03;
            } else if (
              meta.nodeName.includes('San_Va_Lan_Can') ||
              meta.nodeName.includes('Cot_Goc') ||
              meta.nodeName.includes('Tuong')
            ) {
              mat.color.setHex(0x732018); // Gỗ lim sơn son truyền thống
              mat.roughness = 0.42;
              mat.metalness = 0.08;
            } else if (meta.nodeName.includes('Mai_')) {
              mat.color.setHex(0x54291d); // Ngói mũi hài đất nung sẫm
              mat.roughness = 0.68;
              mat.metalness = 0.05;
            }

            mat.roughnessMap = noiseTex;
            mat.bumpMap = noiseTex;
            mat.bumpScale = 0.003;
            mat.transparent = true;
            mat.opacity = 1;
            mat.needsUpdate = true;
            clonedMesh.material = mat;

            baseMaterialColors.set(clonedMesh, {
              color: mat.color.clone(),
              emissive: mat.emissive.clone(),
              opacity: 1,
              roughness: mat.roughness,
            });
            partGroup.add(clonedMesh);
            solidMeshes.push(clonedMesh);
          };

          if ((obj as THREE.Mesh).isMesh) {
            collectMesh(obj as THREE.Mesh);
          } else {
            obj.traverse((child) => {
              if ((child as THREE.Mesh).isMesh) {
                collectMesh(child as THREE.Mesh);
              }
            });
          }

          if (solidMeshes.length === 0) return;

          // Build subtle wireframe guide at the destination (3d-construction-sequence)
          const firstGeom = solidMeshes[0].geometry;
          const edgesGeo = new THREE.EdgesGeometry(firstGeom, 38);
          const wireMat = new THREE.LineBasicMaterial({
            color: 0xd4ad62,
            transparent: true,
            opacity: 0,
            depthWrite: false,
          });
          const wireLine = new THREE.LineSegments(edgesGeo, wireMat);
          wireLine.visible = false;
          assemblyRoot.add(wireLine);

          const box = new THREE.Box3().setFromObject(partGroup);
          const baseCenter = new THREE.Vector3();
          box.getCenter(baseCenter);

          assemblyRoot.add(partGroup);
          runtimes.push({
            meta,
            group: partGroup,
            solidMeshes,
            wireLine,
            wireMat,
            baseCenter,
            baseMaterialColors,
          });
        });

        partsRuntimeRef.current = runtimes;
        setLoaded(true);
        setLoadError(false);
      },
      undefined,
      () => {
        if (!disposed) setLoadError(true);
      },
    );

    // Raycasting for hover & click on 3D parts
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const getHitPart = (clientX: number, clientY: number): string | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);

      const candidateMeshes: THREE.Mesh[] = [];
      for (const rt of partsRuntimeRef.current) {
        if (rt.group.visible) {
          candidateMeshes.push(...rt.solidMeshes);
        }
      }
      const hits = raycaster.intersectObjects(candidateMeshes, false);
      if (hits.length === 0) return null;
      let curr: THREE.Object3D | null = hits[0].object;
      while (curr && !PART_MAP.has(curr.name)) {
        curr = curr.parent;
      }
      return curr ? curr.name : null;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      const hit = getHitPart(e.clientX, e.clientY);
      if (hit !== hoveredRef.current) {
        setHoveredPartName(hit);
        renderer.domElement.style.cursor = hit ? 'pointer' : 'grab';
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6) return; // Was dragging orbit, not clicking
      const hit = getHitPart(e.clientX, e.clientY);
      if (hit) {
        handleSelectPart(hit);
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // ResizeObserver
    const ro = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    ro.observe(container);

    // Animation loop
    let animId = 0;
    let lastTime = performance.now();

    const animate = (now: number) => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      // Advance assembly clock (~7.5s total build)
      if (isAssemblingRef.current) {
        const nextPhase = phaseRef.current + dt / 7.5;
        if (nextPhase >= 1) {
          phaseRef.current = 1;
          setPhase(1);
          setIsAssembling(false);
          isAssemblingRef.current = false;
        } else {
          phaseRef.current = nextPhase;
          setPhase(nextPhase);
        }
      }

      // Smooth explode interpolation
      explodeCurrentRef.current += (explodeTargetRef.current - explodeCurrentRef.current) * Math.min(1, dt * 7);
      const exp = explodeCurrentRef.current;
      const p = phaseRef.current;

      // Update each part transform, wireframe guide, and highlight
      for (const rt of partsRuntimeRef.current) {
        const { meta, group, solidMeshes, wireLine, wireMat, baseMaterialColors } = rt;

        // Wireframe leads slightly before solid arrival
        const wirePhase = clamp01((p - Math.max(0, meta.start - 0.04)) / 0.10);
        const solidPhase = clamp01((p - meta.start) / meta.duration);
        const eased = easeOutCubic(solidPhase);
        const remaining = 1 - eased;

        // Visibility during assembly
        if (p < 0.999) {
          const showWire = wirePhase > 0.01 && solidPhase < 0.96;
          wireLine.visible = showWire;
          wireMat.opacity = showWire
            ? Math.sin(clamp01(wirePhase) * Math.PI * 0.5) * (1 - clamp01((solidPhase - 0.5) * 2)) * 0.65
            : 0;
          group.visible = solidPhase > 0.005;
        } else {
          wireLine.visible = false;
          group.visible = true;
        }

        // Isolate filter
        const isSelected = selectedRef.current === meta.nodeName;
        const isHovered = hoveredRef.current === meta.nodeName;
        if (isolateRef.current && selectedRef.current && !isSelected) {
          group.visible = false;
        }

        // Compute authored position = travel offset + explode offset
        const tx = meta.travel[0] * remaining * remaining + meta.explodeOffset[0] * exp;
        const ty = meta.travel[1] * remaining * remaining + meta.explodeOffset[1] * exp;
        const tz = meta.travel[2] * remaining * remaining + meta.explodeOffset[2] * exp;
        group.position.set(tx, ty, tz);

        // Settle highlight & selection tint
        const settleGlow = p < 0.999 && solidPhase > 0.85 && solidPhase < 1.0 ? (1 - solidPhase) * 4.0 : 0;

        for (const m of solidMeshes) {
          const mat = m.material as THREE.MeshStandardMaterial;
          const orig = baseMaterialColors.get(m);
          if (!orig) continue;

          if (p < 0.999) {
            mat.opacity = Math.min(1, solidPhase * 2.2);
          } else if (selectedRef.current && !isolateRef.current) {
            mat.opacity = isSelected ? 1.0 : 0.28;
          } else {
            mat.opacity = 1.0;
          }
          mat.depthWrite = mat.opacity > 0.85;

          if (isSelected) {
            mat.emissive.setHex(0xc89b3c);
            mat.emissiveIntensity = 0.32 + Math.sin(now * 0.005) * 0.08;
          } else if (isHovered) {
            mat.emissive.setHex(0xd4ad62);
            mat.emissiveIntensity = 0.22;
          } else if (settleGlow > 0) {
            mat.emissive.setHex(0xdfb86c);
            mat.emissiveIntensity = settleGlow * 0.45;
          } else {
            mat.emissive.copy(orig.emissive);
            mat.emissiveIntensity = 0;
          }
        }
      }

      // Smooth camera focus transition
      if (cameraTweenRef.current.active) {
        cameraTweenRef.current.progress += dt * 3.5;
        const alpha = Math.min(1, dt * 5.5);
        camera.position.lerp(cameraTweenRef.current.targetPos, alpha);
        controls.target.lerp(cameraTweenRef.current.targetLook, alpha);
        if (cameraTweenRef.current.progress >= 1.2) {
          cameraTweenRef.current.active = false;
        }
      }

      controls.autoRotate = autoRotateRef.current && !selectedRef.current;
      controls.autoRotateSpeed = 1.2;
      controls.update();

      renderer.render(scene, camera);
    };

    animId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(animId);
      ro.disconnect();
      controls.removeEventListener('start', stopTween);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      envTex.dispose();
      pmrem.dispose();
      noiseTex.dispose();
      renderer.dispose();
    };
  }, [modelUrl, handleSelectPart]);

  // Group parts for drawer list
  const groupedParts = useMemo(() => {
    const groups = new Map<string, KhueVanCacPartMeta[]>();
    for (const part of PART_CATALOG) {
      const list = groups.get(part.group) || [];
      list.push(part);
      groups.set(part.group, list);
    }
    return Array.from(groups.entries());
  }, []);

  return (
    <div
      ref={stageRef}
      className={`heritage-3d-dark-stage relative isolate aspect-[4/3] overflow-hidden sm:aspect-[16/10] bg-forest-dark select-none ${
        isFullscreen ? 'fixed inset-0 z-50 aspect-auto h-screen w-screen' : ''
      }`}
    >
      {/* Ambient Stage Glow */}
      <div className="heritage-3d-stage-glow pointer-events-none" aria-hidden="true" />
      <div className="heritage-pedestal-light pointer-events-none absolute inset-0 z-[1]" aria-hidden="true" />

      {/* Poster Fallback while loading */}
      <img
        src={posterUrl}
        alt={productName}
        className={`pointer-events-none absolute inset-0 h-full w-full object-contain transition-opacity duration-500 ${
          loaded ? 'opacity-0' : 'opacity-100'
        }`}
      />

      {/* Three.js Canvas Mount */}
      <div ref={containerRef} className="relative z-[2] h-full w-full" />

      {!loaded && !loadError && (
        <div className="pointer-events-none absolute inset-x-0 bottom-16 z-20 flex justify-center">
          <div className="border border-brass/50 bg-[#0D1C16]/90 px-4 py-1.5 text-xs font-mono text-brass backdrop-blur-md rounded-full shadow-lg">
            Đang dựng 16 cấu kiện kiến trúc Khuê Văn Các 3D...
          </div>
        </div>
      )}

      {loadError && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-forest-dark/80 p-4 text-center text-xs text-paper">
          Không thể tải mô hình 3D lắp ghép. Vui lòng thử tải lại trang.
        </div>
      )}

      {/* Top-Left: Interactive Part Badge & Hover Tooltip */}
      {loaded && (
        <div className="pointer-events-none absolute left-3 top-3 z-20 flex flex-col gap-1.5 sm:left-4 sm:top-4">
          <div className="pointer-events-auto inline-flex items-center gap-2 border border-brass/50 bg-[#0D1C16]/90 px-2.5 py-1 text-[11px] font-mono text-brass backdrop-blur-md rounded-[2px]">
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span>16 CẤU KIỆN TƯƠNG TÁC</span>
          </div>
          {hoveredPartName && hoveredPartName !== selectedPartName && (
            <div className="border border-brass/40 bg-[#0D1C16]/95 px-2.5 py-1 text-xs font-sans text-paper backdrop-blur-md shadow-lg rounded-[2px]">
              {PART_MAP.get(hoveredPartName)?.label}
            </div>
          )}
        </div>
      )}

      {/* Top-Right: Camera & Stage Controls */}
      <div className="absolute right-3 top-3 z-20 flex items-center gap-1.5 sm:right-4 sm:top-4">
        <button
          type="button"
          onClick={() => setShowPartDrawer((v) => !v)}
          className={`flex h-8 sm:h-9 items-center gap-1.5 border px-2.5 text-xs font-sans shadow-md backdrop-blur-sm transition-colors cursor-pointer ${
            showPartDrawer
              ? 'border-brass bg-brass text-forest-dark font-semibold'
              : 'border-paper-border/30 bg-[#121814]/85 text-paper hover:border-brass hover:text-brass'
          }`}
          title="Danh sách 16 thành phần"
        >
          <Layers className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Thành phần (16)</span>
        </button>

        <button
          type="button"
          onClick={handleResetView}
          className="flex h-8 sm:h-9 items-center gap-1.5 border border-paper-border/30 bg-[#121814]/85 px-2.5 text-xs font-sans text-paper shadow-md backdrop-blur-sm transition-colors hover:border-brass hover:text-brass cursor-pointer"
          title="Đặt lại góc nhìn"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Đặt lại</span>
        </button>

        <button
          type="button"
          onClick={() => void toggleFullscreen()}
          className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center border border-paper-border/30 bg-[#121814]/85 text-paper shadow-md backdrop-blur-sm transition-colors hover:border-brass hover:text-brass cursor-pointer"
          title={isFullscreen ? 'Thu nhỏ' : 'Toàn màn hình'}
        >
          {isFullscreen ? <X className="h-4 w-4" /> : <Maximize2 className="h-3.5 w-3.5" />}
        </button>
      </div>

      {/* Right Slide-in Drawer: 16 Components Explorer */}
      {showPartDrawer && loaded && (
        <aside className="absolute right-3 top-14 bottom-20 z-30 w-64 sm:w-72 overflow-y-auto border border-brass/50 bg-[#0D1C16]/95 p-3 text-paper backdrop-blur-md shadow-2xl rounded-[2px]">
          <div className="flex items-center justify-between border-b border-brass/30 pb-2 mb-2.5">
            <span className="font-mono text-[10px] uppercase tracking-wider text-brass font-bold">
              Cấu Trúc Khuê Văn Các
            </span>
            <button
              type="button"
              onClick={() => setShowPartDrawer(false)}
              className="text-paper/70 hover:text-brass p-0.5 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="space-y-3">
            {groupedParts.map(([groupName, items]) => (
              <div key={groupName} className="space-y-1">
                <p className="text-[10px] font-mono uppercase tracking-wider text-brass/80 font-semibold">
                  {groupName}
                </p>
                <div className="space-y-1">
                  {items.map((item) => {
                    const active = selectedPartName === item.nodeName;
                    return (
                      <button
                        key={item.nodeName}
                        type="button"
                        onClick={() => handleSelectPart(item.nodeName)}
                        className={`w-full text-left px-2 py-1.5 text-xs rounded-[2px] border transition-all cursor-pointer flex items-center justify-between ${
                          active
                            ? 'border-brass bg-brass/20 text-brass font-semibold'
                            : 'border-paper/10 bg-forest-dark/40 text-paper/85 hover:border-brass/50 hover:text-paper'
                        }`}
                      >
                        <span className="truncate">{item.label}</span>
                        <span className="text-[10px] font-mono text-brass/70 ml-1.5">B{item.stageOrder}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </aside>
      )}

      {/* Selected Part Info Card */}
      {selectedMeta && loaded && (
        <div className="absolute left-3 bottom-16 sm:bottom-20 z-20 max-w-[290px] sm:max-w-sm border border-brass/65 bg-[#0D1C16]/95 p-3 sm:p-3.5 text-paper backdrop-blur-md shadow-2xl rounded-[2px]">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="font-mono text-[9.5px] uppercase tracking-wider text-brass font-bold block">
                {selectedMeta.group} · Bước lắp {selectedMeta.stageOrder}/7
              </span>
              <h4 className="font-serif text-sm sm:text-base font-bold text-paper mt-0.5">
                {selectedMeta.label}
              </h4>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedPartName(null);
                setIsolateSelected(false);
                focusCameraOnPart(null);
              }}
              className="p-1 text-paper/70 hover:text-brass cursor-pointer"
              aria-label="Đóng thông tin cấu kiện"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="mt-1.5 text-[11px] sm:text-xs text-paper/85 leading-relaxed">
            {selectedMeta.description}
          </p>
          <div className="mt-2.5 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsolateSelected((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[10.5px] font-mono uppercase border rounded-[2px] transition-colors cursor-pointer ${
                isolateSelected
                  ? 'border-brass bg-brass text-forest-dark font-bold'
                  : 'border-brass/50 text-brass hover:bg-brass/15'
              }`}
            >
              <Eye className="h-3 w-3" />
              <span>{isolateSelected ? 'Đang xem riêng' : 'Cô lập bộ phận'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedPartName(null);
                setIsolateSelected(false);
                focusCameraOnPart(null);
              }}
              className="px-2 py-1 text-[10.5px] font-mono uppercase text-paper/75 hover:text-paper border border-paper/20 rounded-[2px] cursor-pointer"
            >
              Xem tổng thể
            </button>
          </div>
        </div>
      )}

      {/* Bottom-Right Zoom Controls */}
      {loaded && (
        <div className="absolute right-3 bottom-16 sm:right-4 sm:bottom-20 z-20 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => handleZoom('in')}
            aria-label="Phóng to"
            className="heritage-zoom-btn cursor-pointer"
          >
            <ZoomIn className="h-4 w-4 text-brass" />
          </button>
          <button
            type="button"
            onClick={() => handleZoom('out')}
            aria-label="Thu nhỏ"
            className="heritage-zoom-btn cursor-pointer"
          >
            <ZoomOut className="h-4 w-4 text-brass" />
          </button>
        </div>
      )}

      {/* Bottom Center: Assembly Scrubber & Action Bar */}
      {loaded && (
        <div className="pointer-events-none absolute inset-x-2 bottom-2.5 sm:inset-x-4 sm:bottom-3.5 z-20 flex justify-center">
          <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 sm:gap-3 rounded-full border border-brass/70 bg-[#08130E]/95 px-3 py-1.5 sm:px-4 sm:py-2 text-paper shadow-2xl backdrop-blur-md">
            {/* Auto Assemble Play/Pause */}
            <button
              type="button"
              onClick={() => (isAssembling ? setIsAssembling(false) : handleStartAutoAssemble())}
              className="inline-flex items-center gap-1.5 rounded-full bg-brass px-3 py-1 text-[11px] font-sans font-bold uppercase tracking-wider text-forest-dark hover:bg-brass-light transition-colors cursor-pointer"
            >
              {isAssembling ? <Pause className="h-3 w-3 fill-current" /> : <Play className="h-3 w-3 fill-current" />}
              <span>{isAssembling ? 'Tạm dừng' : phase < 0.99 && phase > 0 ? 'Tiếp tục lắp' : 'Lắp ghép tự động'}</span>
            </button>

            {/* Reversible Assembly Scrubber */}
            <div className="flex items-center gap-2">
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(phase * 100)}
                onChange={(e) => {
                  setIsAssembling(false);
                  setSelectedPartName(null);
                  setIsolateSelected(false);
                  setPhase(Number(e.target.value) / 100);
                }}
                aria-label="Tiến trình lắp ghép"
                className="w-20 sm:w-32 accent-[#c8a156] cursor-pointer h-1.5"
              />
              <span className="font-mono text-[10px] text-brass w-8 text-right">
                {Math.round(phase * 100)}%
              </span>
            </div>

            <span className="hidden sm:inline h-3.5 w-[1px] bg-paper/20" />

            {/* Explode View Toggle */}
            <button
              type="button"
              onClick={handleToggleExplode}
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10.5px] font-sans uppercase tracking-wider transition-colors cursor-pointer ${
                explodeFactor > 0.5
                  ? 'border-brass bg-brass/25 text-brass font-bold'
                  : 'border-paper/25 text-paper/85 hover:border-brass hover:text-brass'
              }`}
              title="Tách bung 16 bộ phận để quan sát cấu tạo bên trong"
            >
              <Wrench className="h-3 w-3" />
              <span>{explodeFactor > 0.5 ? 'Thu gọn' : 'Tách lớp'}</span>
            </button>

            {/* Auto Rotate Toggle */}
            <button
              type="button"
              onClick={() => setAutoRotate((v) => !v)}
              className={`hidden sm:inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10.5px] font-sans uppercase tracking-wider transition-colors cursor-pointer ${
                autoRotate
                  ? 'border-brass bg-brass/25 text-brass font-bold'
                  : 'border-paper/25 text-paper/85 hover:border-brass hover:text-brass'
              }`}
              title="Xoay 360°"
            >
              <RotateCw className="h-3 w-3" />
              <span>Xoay</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default KhueVanCacAssemblyViewer;
