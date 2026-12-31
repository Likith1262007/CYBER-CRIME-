import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

interface CyberShield3DProps {
  isDark: boolean;
}

/**
 * Procedural 3D Crimson Cyber-Shield Core built with Three.js.
 * Combines a beveled obsidian shield emblem, glowing faceted crimson lattice core,
 * orbiting metallic scanner rings, and flowing crimson filament tendrils echoing
 * the hero centerpiece aesthetic without loading any external assets.
 */
export function CyberShield3D({ isDark }: CyberShield3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const gl = renderer.getContext();
    const dbgInfo = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = dbgInfo ? String(gl.getParameter(dbgInfo.UNMASKED_RENDERER_WEBGL)) : '';
    const isSoftwareGl = /swiftshader|llvmpipe|software|mesa offscreen/i.test(rendererStr);

    if (isSoftwareGl) {
      renderer.dispose();
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: false,
          alpha: true,
          powerPreference: 'default',
        });
      } catch {
        return;
      }
    }

    const pixelRatio = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(pixelRatio);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = isDark ? 1.18 : 1.04;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = false;
    renderer.setClearColor(0x000000, 0);

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.setAttribute('aria-hidden', 'true');
    container.appendChild(canvas);

    const scene = new THREE.Scene();

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    renderer.setSize(width, height, false);

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 0.1, 8.6);
    camera.lookAt(0, -0.15, 0);

    // Environment reflections from procedural RoomEnvironment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = isDark ? 0.55 : 0.72;
    pmremGenerator.dispose();

    // Lighting rig: warm coral-crimson key, cool slate rim, soft hemisphere fill
    const hemiLight = new THREE.HemisphereLight(
      isDark ? 0xffcfc4 : 0xffffff,
      isDark ? 0x1a0909 : 0x3b2a2a,
      isDark ? 0.55 : 0.9
    );
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xff6b4a, isDark ? 3.2 : 2.5);
    keyLight.position.set(3.4, 4.2, 4.5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x94a3b8, isDark ? 1.55 : 1.15);
    rimLight.position.set(-4.5, 2.2, -3.5);
    scene.add(rimLight);

    const underGlow = new THREE.PointLight(0xef4423, isDark ? 14 : 6, 12, 1.8);
    underGlow.position.set(0, -1.35, 1.6);
    scene.add(underGlow);

    // Disposable resource tracking
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];

    const trackGeo = <T extends THREE.BufferGeometry>(geo: T): T => {
      geometries.push(geo);
      return geo;
    };
    const trackMat = <T extends THREE.Material>(mat: T): T => {
      materials.push(mat);
      return mat;
    };

    // Soft radial glow sprite texture for filament particles (zero external files)
    const spriteCanvas = document.createElement('canvas');
    spriteCanvas.width = 64;
    spriteCanvas.height = 64;
    const sCtx = spriteCanvas.getContext('2d');
    if (sCtx) {
      const grad = sCtx.createRadialGradient(32, 32, 2, 32, 32, 30);
      grad.addColorStop(0, 'rgba(255, 220, 200, 1)');
      grad.addColorStop(0.28, 'rgba(244, 88, 52, 0.9)');
      grad.addColorStop(0.65, 'rgba(185, 28, 28, 0.35)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, 64, 64);
    }
    const particleTex = new THREE.CanvasTexture(spriteCanvas);
    particleTex.colorSpace = THREE.SRGBColorSpace;

    // Master floating root group
    const rootGroup = new THREE.Group();
    rootGroup.position.set(0, 0.25, 0);
    scene.add(rootGroup);

    // 1. Inner faceted glowing crimson energy core
    const innerCoreGeo = trackGeo(new THREE.IcosahedronGeometry(0.86, 1));
    const innerCoreMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(isDark ? '#D92B1B' : '#DC2626'),
        emissive: new THREE.Color('#EF4423'),
        emissiveIntensity: isDark ? 1.55 : 0.72,
        roughness: 0.22,
        metalness: 0.18,
        flatShading: true,
        clearcoat: 0.9,
        clearcoatRoughness: 0.15,
      })
    );
    const innerCore = new THREE.Mesh(innerCoreGeo, innerCoreMat);
    rootGroup.add(innerCore);

    // 2. Luminous crimson lattice cage around the core
    const latticeGeo = trackGeo(new THREE.IcosahedronGeometry(1.18, 2));
    const latticeWireGeo = trackGeo(new THREE.WireframeGeometry(latticeGeo));
    const latticeMat = trackMat(
      new THREE.LineBasicMaterial({
        color: new THREE.Color(isDark ? '#FF6A48' : '#E11D48'),
        transparent: true,
        opacity: isDark ? 0.58 : 0.42,
      })
    );
    const latticeCage = new THREE.LineSegments(latticeWireGeo, latticeMat);
    rootGroup.add(latticeCage);

    // 3. Translucent outer glass dome shell
    const domeGeo = trackGeo(new THREE.IcosahedronGeometry(1.22, 3));
    const domeMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(isDark ? '#7F1D1D' : '#F43F5E'),
        emissive: new THREE.Color('#B91C1C'),
        emissiveIntensity: isDark ? 0.35 : 0.12,
        roughness: 0.14,
        metalness: 0.1,
        transparent: true,
        opacity: isDark ? 0.26 : 0.16,
        depthWrite: false,
      })
    );
    const domeMesh = new THREE.Mesh(domeGeo, domeMat);
    rootGroup.add(domeMesh);

    // 4. Beveled metallic outer shield silhouette frame
    const createShieldShape = (scale: number) => {
      const s = new THREE.Shape();
      s.moveTo(0, 1.85 * scale);
      s.bezierCurveTo(0.85 * scale, 1.68 * scale, 1.38 * scale, 1.48 * scale, 1.46 * scale, 1.38 * scale);
      s.bezierCurveTo(1.48 * scale, 0.25 * scale, 1.15 * scale, -1.05 * scale, 0, -1.95 * scale);
      s.bezierCurveTo(-1.15 * scale, -1.05 * scale, -1.48 * scale, 0.25 * scale, -1.46 * scale, 1.38 * scale);
      s.bezierCurveTo(-1.38 * scale, 1.48 * scale, -0.85 * scale, 1.68 * scale, 0, 1.85 * scale);
      return s;
    };

    const outerShieldShape = createShieldShape(1.0);
    const innerHolePath = new THREE.Path();
    const holePts = createShieldShape(0.87).getPoints(64);
    innerHolePath.setFromPoints(holePts);
    outerShieldShape.holes.push(innerHolePath);

    const shieldGeo = trackGeo(
      new THREE.ExtrudeGeometry(outerShieldShape, {
        depth: 0.14,
        bevelEnabled: true,
        bevelSegments: 4,
        steps: 1,
        bevelSize: 0.045,
        bevelThickness: 0.045,
        curveSegments: 32,
      })
    );
    shieldGeo.center();

    const shieldMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(isDark ? '#271516' : '#27272A'),
        metalness: 0.88,
        roughness: 0.28,
        emissive: new THREE.Color('#450A0A'),
        emissiveIntensity: isDark ? 0.45 : 0.1,
      })
    );
    const shieldFrame = new THREE.Mesh(shieldGeo, shieldMat);
    shieldFrame.scale.set(0.95, 0.95, 0.95);
    rootGroup.add(shieldFrame);

    // Thin coral-crimson highlight trim behind shield frame
    const trimShape = createShieldShape(0.92);
    const trimHole = new THREE.Path();
    trimHole.setFromPoints(createShieldShape(0.89).getPoints(56));
    trimShape.holes.push(trimHole);
    const trimGeo = trackGeo(
      new THREE.ExtrudeGeometry(trimShape, {
        depth: 0.03,
        bevelEnabled: false,
        curveSegments: 28,
      })
    );
    trimGeo.center();
    const trimMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: new THREE.Color('#F45A38'),
        transparent: true,
        opacity: isDark ? 0.85 : 0.72,
      })
    );
    const trimMesh = new THREE.Mesh(trimGeo, trimMat);
    trimMesh.position.z = 0.095;
    trimMesh.scale.set(0.95, 0.95, 1);
    rootGroup.add(trimMesh);

    // 5. Three orbiting metallic scanner gimbal rings
    const ringConfigs = [
      { radius: 1.85, tube: 0.022, tiltX: 1.18, tiltY: 0.35, color: '#EF4423', opacity: isDark ? 0.78 : 0.62 },
      { radius: 2.12, tube: 0.015, tiltX: -0.92, tiltY: 0.62, color: isDark ? '#F87171' : '#52525B', opacity: isDark ? 0.44 : 0.45 },
      { radius: 2.38, tube: 0.012, tiltX: 1.48, tiltY: -0.5, color: isDark ? '#E4E4E7' : '#3F3F46', opacity: isDark ? 0.28 : 0.34 },
    ];

    const orbitRings: THREE.Group[] = [];
    ringConfigs.forEach((cfg, idx) => {
      const rGroup = new THREE.Group();
      rGroup.rotation.set(cfg.tiltX, cfg.tiltY, idx * 0.4);

      const rGeo = trackGeo(new THREE.TorusGeometry(cfg.radius, cfg.tube, 12, 96));
      const rMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(cfg.color),
          metalness: 0.8,
          roughness: 0.3,
          emissive: new THREE.Color(idx === 0 ? '#DC2626' : '#000000'),
          emissiveIntensity: idx === 0 && isDark ? 0.6 : 0,
          transparent: true,
          opacity: cfg.opacity,
        })
      );
      rGroup.add(new THREE.Mesh(rGeo, rMat));

      // Orbiting beacon node on ring
      const nodeGeo = trackGeo(new THREE.OctahedronGeometry(idx === 0 ? 0.075 : 0.05, 0));
      const nodeMat = trackMat(
        new THREE.MeshBasicMaterial({
          color: idx === 0 ? 0xffa088 : isDark ? 0xef4423 : 0xdc2626,
        })
      );
      const nodeMesh = new THREE.Mesh(nodeGeo, nodeMat);
      nodeMesh.position.set(cfg.radius, 0, 0);
      rGroup.add(nodeMesh);

      rootGroup.add(rGroup);
      orbitRings.push(rGroup);
    });

    // 6. Luminous crimson particle tendrils & ambient halo field
    const strandCount = 9;
    const pointsPerStrand = 26;
    const haloCount = 120;
    const totalPoints = strandCount * pointsPerStrand + haloCount;
    const basePositions = new Float32Array(totalPoints * 3);
    const livePositions = new Float32Array(totalPoints * 3);
    const pointMeta = new Float32Array(totalPoints * 2); // phase, amplitude

    let pIdx = 0;
    // Flowing organic crimson filaments curving underneath the shield core
    for (let s = 0; s < strandCount; s++) {
      const baseAngle = (s / strandCount) * Math.PI * 2 + 0.3;
      const spread = 0.25 + (s % 3) * 0.28;
      for (let k = 0; k < pointsPerStrand; k++) {
        const t = k / (pointsPerStrand - 1);
        const y = -0.95 - t * 2.55;
        const r = spread * (0.65 + t * 1.15) + Math.sin(t * 4.5 + s) * 0.14;
        const x = Math.cos(baseAngle) * r + Math.sin(t * 3.1 + s * 1.3) * 0.18;
        const z = Math.sin(baseAngle) * r * 0.72 + Math.cos(t * 2.7 + s) * 0.12;

        basePositions[pIdx * 3] = x;
        basePositions[pIdx * 3 + 1] = y;
        basePositions[pIdx * 3 + 2] = z;
        livePositions[pIdx * 3] = x;
        livePositions[pIdx * 3 + 1] = y;
        livePositions[pIdx * 3 + 2] = z;
        pointMeta[pIdx * 2] = s * 0.9 + t * 4.2;
        pointMeta[pIdx * 2 + 1] = 0.04 + t * 0.16;
        pIdx++;
      }
    }

    // Surrounding cyber data dust halo
    for (let h = 0; h < haloCount; h++) {
      const phi = Math.acos(1 - (2 * (h + 0.5)) / haloCount);
      const theta = Math.PI * (1 + Math.sqrt(5)) * h;
      const rad = 1.9 + ((h * 37) % 100) * 0.015;
      const x = rad * Math.sin(phi) * Math.cos(theta);
      const y = rad * Math.cos(phi) * 0.95;
      const z = rad * Math.sin(phi) * Math.sin(theta) * 0.85;

      basePositions[pIdx * 3] = x;
      basePositions[pIdx * 3 + 1] = y;
      basePositions[pIdx * 3 + 2] = z;
      livePositions[pIdx * 3] = x;
      livePositions[pIdx * 3 + 1] = y;
      livePositions[pIdx * 3 + 2] = z;
      pointMeta[pIdx * 2] = h * 0.31;
      pointMeta[pIdx * 2 + 1] = 0.04;
      pIdx++;
    }

    const particlesGeo = trackGeo(new THREE.BufferGeometry());
    particlesGeo.setAttribute('position', new THREE.BufferAttribute(livePositions, 3));

    const particlesMat = trackMat(
      new THREE.PointsMaterial({
        size: isDark ? 0.13 : 0.095,
        map: particleTex,
        transparent: true,
        opacity: isDark ? 0.92 : 0.65,
        blending: isDark ? THREE.AdditiveBlending : THREE.NormalBlending,
        depthWrite: false,
        color: new THREE.Color(isDark ? '#FF5E3A' : '#DC2626'),
      })
    );
    const particleSystem = new THREE.Points(particlesGeo, particlesMat);
    rootGroup.add(particleSystem);

    // Subtle pointer parallax target (dampened in loop)
    let pointerX = 0;
    let pointerY = 0;
    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;
      pointerX = (nx - 0.5) * 2;
      pointerY = (ny - 0.5) * 2;
    };
    const handlePointerLeave = () => {
      pointerX = 0;
      pointerY = 0;
    };
    container.addEventListener('pointermove', handlePointerMove);
    container.addEventListener('pointerleave', handlePointerLeave);

    // ResizeObserver for crisp responsive sizing
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(Math.floor(entry.contentRect.width), 1);
      const h = Math.max(Math.floor(entry.contentRect.height), 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      if (prefersReducedMotion) {
        renderer.render(scene, camera);
      }
    });
    resizeObserver.observe(container);

    // Software WebGL pacing helper to keep main thread responsive
    const afterDraw = (cb: () => void) => {
      const sync = (gl as WebGL2RenderingContext).fenceSync?.(
        (gl as WebGL2RenderingContext).SYNC_GPU_COMMANDS_COMPLETE,
        0
      );
      if (!sync) {
        setTimeout(cb, 16);
        return;
      }
      gl.flush();
      const poll = () => {
        if (disposed) {
          (gl as WebGL2RenderingContext).deleteSync(sync);
          return;
        }
        const status = (gl as WebGL2RenderingContext).getSyncParameter(
          sync,
          (gl as WebGL2RenderingContext).SYNC_STATUS
        );
        if (status === (gl as WebGL2RenderingContext).SIGNALED) {
          (gl as WebGL2RenderingContext).deleteSync(sync);
          rafId = requestAnimationFrame(cb);
        } else {
          setTimeout(poll, 16);
        }
      };
      setTimeout(poll, 16);
    };

    let disposed = false;
    let rafId = 0;
    let elapsed = 0;
    let lastTime = performance.now();
    const posAttr = particlesGeo.getAttribute('position') as THREE.BufferAttribute;

    const updateFrame = (dt: number) => {
      elapsed += dt;

      // Subtle breathing bob & pointer parallax
      rootGroup.position.y = 0.25 + Math.sin(elapsed * 0.9) * 0.08;
      rootGroup.rotation.y = THREE.MathUtils.damp(
        rootGroup.rotation.y,
        pointerX * 0.42 + Math.sin(elapsed * 0.35) * 0.14,
        3.2,
        dt
      );
      rootGroup.rotation.x = THREE.MathUtils.damp(
        rootGroup.rotation.x,
        pointerY * 0.2 + Math.cos(elapsed * 0.4) * 0.05,
        3.2,
        dt
      );

      // Inner core & lattice counter-rotation
      innerCore.rotation.y = elapsed * 0.55;
      innerCore.rotation.x = elapsed * 0.22;
      const corePulse = 1 + Math.sin(elapsed * 1.9) * 0.04;
      innerCore.scale.setScalar(corePulse);

      latticeCage.rotation.y = -elapsed * 0.28;
      latticeCage.rotation.z = elapsed * 0.14;
      domeMesh.rotation.y = -elapsed * 0.15;

      // Gimbal scanner rings
      orbitRings[0].rotation.z += dt * 0.48;
      orbitRings[1].rotation.z -= dt * 0.32;
      orbitRings[2].rotation.y += dt * 0.22;

      // Animate organic crimson tendril drift
      const arr = posAttr.array as Float32Array;
      for (let i = 0; i < totalPoints; i++) {
        const phase = pointMeta[i * 2];
        const amp = pointMeta[i * 2 + 1];
        const idx3 = i * 3;
        arr[idx3] = basePositions[idx3] + Math.sin(elapsed * 1.15 + phase) * amp;
        arr[idx3 + 1] = basePositions[idx3 + 1] + Math.cos(elapsed * 0.78 + phase * 0.7) * (amp * 0.45);
        arr[idx3 + 2] = basePositions[idx3 + 2] + Math.cos(elapsed * 1.05 + phase) * (amp * 0.7);
      }
      posAttr.needsUpdate = true;

      underGlow.intensity = (isDark ? 14 : 6) + Math.sin(elapsed * 2.1) * (isDark ? 2.8 : 1.1);
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      updateFrame(dt);
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    if (prefersReducedMotion) {
      updateFrame(0.016);
      renderer.render(scene, camera);
    } else {
      renderer.render(scene, camera);
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        rafId = requestAnimationFrame(tick);
      }
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      container.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerleave', handlePointerLeave);
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      particleTex.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, [isDark]);

  return (
    <div
      ref={containerRef}
      className="h-full w-full select-none"
      aria-hidden="true"
    />
  );
}
