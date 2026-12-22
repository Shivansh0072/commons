import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

/**
 * AuroraScene — Lightweight Three.js topographic "Dhauladhar Wave" + floating starfield.
 *
 * Performance & UX best practices:
 * 1. Vanilla Three.js (no heavy wrapper reconciler overhead).
 * 2. Caps DPR at 1.5 so high-DPI mobile screens stay cool at 60fps.
 * 3. Pauses animation automatically when the browser tab is hidden.
 * 4. Respects `prefers-reduced-motion` accessibility settings.
 * 5. Properly disposes geometries, materials, and WebGL renderer on unmount.
 * 6. Gracefully falls back to CSS aurora glow if WebGL isn't supported.
 */
export function AuroraScene({ className = '' }: { className?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglError, setWebglError] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x06080f, 0.045);

    const camera = new THREE.PerspectiveCamera(52, width / height, 0.1, 100);
    camera.position.set(0, 6.2, 16.5);
    camera.lookAt(0, -0.5, 0);

    // 1. Abstract Dhauladhar mountain ridge wave (glowing vertices + fine wireframe)
    const segX = 64;
    const segY = 44;
    const planeGeo = new THREE.PlaneGeometry(46, 32, segX, segY);
    planeGeo.rotateX(-Math.PI / 2.25);

    const posAttr = planeGeo.attributes.position as THREE.BufferAttribute;
    const vertexCount = posAttr.count;
    const baseY = new Float32Array(vertexCount);
    const colors = new Float32Array(vertexCount * 3);

    const colorIris = new THREE.Color('#7C5CFC');
    const colorCyan = new THREE.Color('#22D3EE');
    const colorOrchid = new THREE.Color('#E879F9');
    const tmpColor = new THREE.Color();

    for (let i = 0; i < vertexCount; i++) {
      baseY[i] = posAttr.getY(i);
      const xNorm = (posAttr.getX(i) + 23) / 46;
      if (xNorm < 0.5) {
        tmpColor.copy(colorIris).lerp(colorCyan, xNorm * 2);
      } else {
        tmpColor.copy(colorCyan).lerp(colorOrchid, (xNorm - 0.5) * 2);
      }
      colors[i * 3] = tmpColor.r;
      colors[i * 3 + 1] = tmpColor.g;
      colors[i * 3 + 2] = tmpColor.b;
    }
    planeGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const pointsMat = new THREE.PointsMaterial({
      size: 0.13,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const wavePoints = new THREE.Points(planeGeo, pointsMat);
    wavePoints.position.y = -2.2;
    scene.add(wavePoints);

    const wireMat = new THREE.MeshBasicMaterial({
      vertexColors: true,
      wireframe: true,
      transparent: true,
      opacity: 0.09,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const waveMesh = new THREE.Mesh(planeGeo, wireMat);
    waveMesh.position.y = -2.2;
    scene.add(waveMesh);

    // 2. Soft floating star dust above the ridge
    const starCount = 260;
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPositions[i * 3] = (Math.random() - 0.5) * 44;
      starPositions[i * 3 + 1] = Math.random() * 14 - 1;
      starPositions[i * 3 + 2] = (Math.random() - 0.5) * 28 - 4;
      tmpColor.copy(i % 3 === 0 ? colorCyan : i % 3 === 1 ? colorIris : colorOrchid);
      starColors[i * 3] = tmpColor.r;
      starColors[i * 3 + 1] = tmpColor.g;
      starColors[i * 3 + 2] = tmpColor.b;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.09,
      vertexColors: true,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Smooth mouse parallax target
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointerMove = (e: PointerEvent) => {
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Animation loop with visibility pausing
    const clock = new THREE.Clock();
    let rafId = 0;

    const updateWave = (t: number) => {
      for (let i = 0; i < vertexCount; i++) {
        const x = posAttr.getX(i);
        const z = posAttr.getZ(i);
        const ridge =
          Math.sin(x * 0.19 + t * 0.65) * 1.15 +
          Math.cos(z * 0.24 + t * 0.45) * 0.95 +
          Math.sin((x + z) * 0.14 - t * 0.35) * 0.65;
        posAttr.setY(i, baseY[i] + ridge);
      }
      posAttr.needsUpdate = true;
    };

    const renderFrame = () => {
      if (!prefersReducedMotion) {
        const t = clock.getElapsedTime();
        updateWave(t);
        stars.rotation.y = t * 0.025;
        pointer.x += (pointer.tx - pointer.x) * 0.04;
        pointer.y += (pointer.ty - pointer.y) * 0.04;
        camera.position.x = pointer.x * 2.2;
        camera.position.y = 6.2 - pointer.y * 1.0;
        camera.lookAt(0, -0.8, 0);
      }
      renderer.render(scene, camera);
    };

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      renderFrame();
    };

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
      } else if (!prefersReducedMotion) {
        clock.getDelta();
        animate();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    // Draw initial frame immediately
    updateWave(0.2);
    renderer.render(scene, camera);
    if (!prefersReducedMotion) {
      animate();
    }

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      planeGeo.dispose();
      pointsMat.dispose();
      wireMat.dispose();
      starGeo.dispose();
      starMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglError) {
    return (
      <div
        className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
        aria-hidden="true"
      >
        <div className="absolute -top-32 left-1/4 w-[600px] h-[400px] rounded-full bg-[#7C5CFC]/25 blur-[120px] animate-aurora-drift" />
        <div className="absolute top-1/3 right-1/4 w-[500px] h-[350px] rounded-full bg-[#22D3EE]/20 blur-[120px] animate-aurora-drift" />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      aria-hidden="true"
    />
  );
}
