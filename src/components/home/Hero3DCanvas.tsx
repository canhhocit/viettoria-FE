import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';

interface Hero3DCanvasProps {
  renderFrameRef: React.MutableRefObject<((heroP: number, now: number) => void) | null>;
  onReady: () => void;
  modelUrl?: string;
  fallbackModelUrl?: string;
  posterUrl?: string;
}

interface PartAssemblyRecord {
  mesh: THREE.Mesh;
  material: THREE.MeshStandardMaterial;
  wireframe: THREE.LineSegments;
  wireMat: THREE.LineBasicMaterial;
  baseY: number;
  hNorm: number;
  baseOpacity: number;
}

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smoothstep = (t: number) => t * t * (3 - 2 * t);

/**
 * Scroll-scrubbed Three.js 3D hero stage.
 * Phase 1 (0 -> 0.48): Wireframe blueprint resolves into solid monument bottom-to-top.
 * Phase 2 (0.48 -> 0.88): Finished monument glides left and scales up to clear Copy B on right.
 * Phase 3 (0.88 -> 1.0): Holds final architectural framing with subtle ambient life.
 */
export const Hero3DCanvas: React.FC<Hero3DCanvasProps> = ({
  renderFrameRef,
  onReady,
  modelUrl = '/3D/khue-van-cac.glb',
  fallbackModelUrl = '/3D/chua-mot-cot.glb',
  posterUrl = '/3D/khue-van-cac-poster.webp',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [modelLoaded, setModelLoaded] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;

    const scene = new THREE.Scene();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 0.85, 6.2);
    camera.lookAt(0, 0.15, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    // Warm museum lighting
    const hemiLight = new THREE.HemisphereLight(0xfff6e5, 0x3b2b1d, 1.35);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff2dc, 2.1);
    keyLight.position.set(4.5, 6.5, 5.2);
    scene.add(keyLight);

    const brassRimLight = new THREE.DirectionalLight(0xd4af37, 1.15);
    brassRimLight.position.set(-4.5, 3.2, -3.5);
    scene.add(brassRimLight);

    const pivotGroup = new THREE.Group();
    scene.add(pivotGroup);

    const parts: PartAssemblyRecord[] = [];

    // Subtle architectural plinth ring
    const ringGeo = new THREE.RingGeometry(1.18, 1.21, 64);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xb88a38,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.position.y = -0.95;
    pivotGroup.add(ringMesh);

    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('/draco/');

    const gltfLoader = new GLTFLoader();
    gltfLoader.setDRACOLoader(dracoLoader);

    const setupLoadedScene = (root: THREE.Group) => {
      if (disposed) return;

      // Normalize size and center
      const box = new THREE.Box3().setFromObject(root);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);

      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      const targetScale = 2.45 / maxDim;
      root.scale.setScalar(targetScale);
      root.position.set(
        -center.x * targetScale,
        -center.y * targetScale,
        -center.z * targetScale
      );

      pivotGroup.add(root);
      root.updateMatrixWorld(true);

      const normBox = new THREE.Box3().setFromObject(root);
      const minY = normBox.min.y;
      const spanY = Math.max(0.001, normBox.max.y - minY);
      ringMesh.position.y = minY - 0.04;

      root.traverse((obj) => {
        if (!(obj as THREE.Mesh).isMesh) return;
        const mesh = obj as THREE.Mesh;

        const origMat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
        const stdMat =
          origMat && (origMat as THREE.MeshStandardMaterial).isMeshStandardMaterial
            ? (origMat as THREE.MeshStandardMaterial).clone()
            : new THREE.MeshStandardMaterial({
                color: 0x8f6e4a,
                roughness: 0.65,
                metalness: 0.15,
              });

        const baseOpacity = stdMat.opacity ?? 1;
        stdMat.transparent = true;
        stdMat.needsUpdate = true;
        mesh.material = stdMat;

        const meshBox = new THREE.Box3().setFromObject(mesh);
        const meshCenterY = (meshBox.min.y + meshBox.max.y) * 0.5;
        const hNorm = clamp01((meshCenterY - minY) / spanY);

        const edgesGeo = new THREE.EdgesGeometry(mesh.geometry, 26);
        const wireMat = new THREE.LineBasicMaterial({
          color: 0x745c42,
          transparent: true,
          opacity: 0.72,
        });
        const wireframe = new THREE.LineSegments(edgesGeo, wireMat);
        mesh.add(wireframe);

        parts.push({
          mesh,
          material: stdMat,
          wireframe,
          wireMat,
          baseY: mesh.position.y,
          hNorm,
          baseOpacity,
        });
      });

      setModelLoaded(true);
      onReady();
    };

    gltfLoader.load(
      modelUrl,
      (gltf) => setupLoadedScene(gltf.scene),
      undefined,
      () => {
        if (disposed) return;
        gltfLoader.load(
          fallbackModelUrl,
          (gltf) => setupLoadedScene(gltf.scene),
          undefined,
          () => {
            if (!disposed) onReady();
          }
        );
      }
    );

    const renderAt = (heroP: number, now: number) => {
      if (disposed) return;

      const isSmall = container.clientWidth <= 820 || container.clientHeight > container.clientWidth;
      const buildP = clamp01(heroP / 0.48);
      const glideP = smoothstep(clamp01((heroP - 0.48) / 0.4));

      // Animate parts assembly in Phase 1
      for (let i = 0; i < parts.length; i++) {
        const part = parts[i];
        const startAt = part.hNorm * 0.58;
        const localP = smoothstep(clamp01((buildP - startAt) / 0.42));

        part.material.opacity = part.baseOpacity * localP;
        part.mesh.position.y = part.baseY + (1 - localP) * 0.28;
        part.wireMat.opacity = 0.72 * (1 - localP) + 0.04;
      }

      // Position & scale choreography
      const startX = isSmall ? 0 : 1.05;
      const endX = isSmall ? 0 : -1.08;
      const startY = isSmall ? 0.28 : -0.04;
      const endY = isSmall ? 0.36 : -0.08;

      pivotGroup.position.x = THREE.MathUtils.lerp(startX, endX, glideP);
      pivotGroup.position.y =
        THREE.MathUtils.lerp(startY, endY, glideP) + Math.sin(now * 0.0011) * 0.018;

      const scale = THREE.MathUtils.lerp(isSmall ? 0.85 : 0.96, isSmall ? 1.02 : 1.22, glideP);
      pivotGroup.scale.setScalar(scale);

      // Gentle architectural rotation across scroll + ambient drift
      pivotGroup.rotation.y =
        -0.42 + buildP * 0.52 + glideP * 0.48 + Math.sin(now * 0.00045) * 0.04;

      // Warm up lighting as the monument completes
      keyLight.intensity = THREE.MathUtils.lerp(1.45, 2.35, buildP);
      brassRimLight.intensity = THREE.MathUtils.lerp(0.55, 1.35, glideP);
      ringMat.opacity = THREE.MathUtils.lerp(0.35, 0.14, glideP);

      renderer.render(scene, camera);
    };

    renderFrameRef.current = renderAt;
    renderAt(0, performance.now());

    const handleResize = () => {
      if (disposed || !container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    return () => {
      disposed = true;
      renderFrameRef.current = null;
      resizeObserver.disconnect();

      parts.forEach((part) => {
        part.wireframe.geometry.dispose();
        part.wireMat.dispose();
        part.material.dispose();
      });
      ringGeo.dispose();
      ringMat.dispose();

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          (obj as THREE.Mesh).geometry.dispose();
        }
      });

      dracoLoader.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [modelUrl, fallbackModelUrl, onReady, renderFrameRef]);

  return (
    <div ref={containerRef} className="vh-media">
      <img
        src={posterUrl}
        alt=""
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 ${
          modelLoaded ? 'opacity-0' : 'opacity-25'
        }`}
      />
    </div>
  );
};
