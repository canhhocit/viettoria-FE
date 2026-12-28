import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import * as maplibregl from 'maplibre-gl';
import { resolve3DModelUrl } from './mediaResolver';

export interface Monument3DConfig {
  id: string;
  slug: string;
  lng: number;
  lat: number;
  scaleMeters?: number;
}

/**
 * Renders a real Three.js .glb heritage monument directly onto the MapLibre 3D canvas
 * at its exact GPS coordinates using CustomLayerInterface.
 */
export function createHeritage3DMonumentLayer(
  site: Monument3DConfig
): maplibregl.CustomLayerInterface {
  const camera = new THREE.Camera();
  const scene = new THREE.Scene();
  let renderer: THREE.WebGLRenderer | null = null;
  let dracoLoader: DRACOLoader | null = null;
  let disposed = false;

  const merc = maplibregl.MercatorCoordinate.fromLngLat([site.lng, site.lat], 0);
  const meterScale = merc.meterInMercatorCoordinateUnits() * (site.scaleMeters ?? 65);

  const layer: maplibregl.CustomLayerInterface = {
    id: `heritage-3d-${site.id}`,
    type: 'custom',
    renderingMode: '3d',

    onAdd(map, gl) {
      disposed = false;

      // Warm museum lighting for the monument on the satellite map
      const hemi = new THREE.HemisphereLight(0xfff6e8, 0x2a1f16, 1.45);
      scene.add(hemi);

      const sun = new THREE.DirectionalLight(0xfff1d6, 2.2);
      sun.position.set(1.2, 2.4, 1.5).normalize();
      scene.add(sun);

      const rim = new THREE.DirectionalLight(0xd4af37, 0.9);
      rim.position.set(-1.5, 1.2, -1.2).normalize();
      scene.add(rim);

      // Subtle glowing brass pedestal ring flush on the ground
      const ringGeo = new THREE.RingGeometry(0.55, 0.62, 48);
      ringGeo.rotateX(-Math.PI / 2);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xd4af37,
        transparent: true,
        opacity: 0.72,
        side: THREE.DoubleSide,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.y = 0.015;
      scene.add(ring);

      dracoLoader = new DRACOLoader();
      dracoLoader.setDecoderPath('/draco/');

      const loader = new GLTFLoader();
      loader.setDRACOLoader(dracoLoader);

      loader.load(
        resolve3DModelUrl(site.slug),
        (gltf) => {
          if (disposed) return;

          const root = gltf.scene;
          const box = new THREE.Box3().setFromObject(root);
          const size = new THREE.Vector3();
          const center = new THREE.Vector3();
          box.getSize(size);
          box.getCenter(center);

          const maxDim = Math.max(size.x, size.y, size.z) || 1;
          const normScale = 1.0 / maxDim;
          root.scale.setScalar(normScale);

          // Center horizontally and sit base flush at y = 0.02
          root.position.set(
            -center.x * normScale,
            -box.min.y * normScale + 0.02,
            -center.z * normScale
          );

          scene.add(root);
          map.triggerRepaint();
        },
        undefined,
        () => {
          // Keep brass pedestal if model fails to load
        }
      );

      renderer = new THREE.WebGLRenderer({
        canvas: map.getCanvas(),
        context: gl,
        antialias: true,
      });
      renderer.autoClear = false;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
    },

    render(_gl, options) {
      if (!renderer || disposed) return;

      const matrixRaw = Array.isArray(options)
        ? options
        : options?.defaultProjectionData?.mainMatrix;
      if (!matrixRaw) return;

      const m = new THREE.Matrix4().fromArray(matrixRaw as number[]);
      const l = new THREE.Matrix4()
        .makeTranslation(merc.x, merc.y, merc.z ?? 0)
        .scale(new THREE.Vector3(meterScale, -meterScale, meterScale))
        .multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2));

      camera.projectionMatrix = m.multiply(l);
      renderer.resetState();
      renderer.render(scene, camera);
    },

    onRemove() {
      disposed = true;
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((mat) => mat.dispose());
          } else {
            mesh.material?.dispose();
          }
        }
      });
      dracoLoader?.dispose();
      dracoLoader = null;
      renderer = null;
    },
  };

  return layer;
}
