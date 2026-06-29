import React, { useMemo, Suspense, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  MeshDistortMaterial,
  Icosahedron,
  Sphere,
  TorusKnot,
  Sparkles,
  Float,
  Environment,
  Html,
  OrbitControls,
} from '@react-three/drei';
import { EffectComposer, Bloom, Noise, Vignette } from '@react-three/postprocessing';
import { useImageTexture } from '../hooks/useImageTexture';
import { useAuraStore } from '../store/useAuraStore';

function AbstractMaterial({ intensity, distortion, noise, decay, resonance }) {
  const baseColor = useMemo(() => new THREE.Color('#1a100c'), []);
  const targetColor = useMemo(() => new THREE.Color('#1a3b4d'), []);
  const voidColor = useMemo(() => new THREE.Color('#000000'), []);
  const glowColor = useMemo(() => new THREE.Color('#d1c8ba'), []);

  const color = useMemo(
    () => new THREE.Color().lerpColors(baseColor, targetColor, resonance),
    [resonance, baseColor, targetColor],
  );
  const emissive = useMemo(
    () => new THREE.Color().lerpColors(voidColor, glowColor, intensity * 0.6),
    [intensity, voidColor, glowColor],
  );

  return (
    <MeshDistortMaterial
      color={color}
      emissive={emissive}
      distort={distortion * 1.2}
      speed={intensity * 10}
      roughness={noise}
      metalness={1 - decay * 0.5}
      envMapIntensity={2 + resonance * 3}
      clearcoat={decay}
      clearcoatRoughness={0.1}
      wireframe={noise > 0.85}
    />
  );
}

function PhotoMaterial({ map, intensity, distortion, noise, decay }) {
  return (
    <MeshDistortMaterial
      key={map.uuid}
      map={map}
      color="#ffffff"
      emissive="#000000"
      emissiveIntensity={0}
      distort={distortion * 1.2}
      speed={intensity * 10}
      roughness={0.15 + noise * 0.5}
      metalness={0.1 + (1 - decay) * 0.3}
      envMapIntensity={0.05}
      clearcoat={decay * 0.5}
      clearcoatRoughness={0.2}
    />
  );
}

function ShapeMesh({ shape, children }) {
  switch (shape) {
    case 'crystal':
      return <Icosahedron args={[1.8, 1]}>{children}</Icosahedron>;
    case 'sphere':
      return <Sphere args={[1.8, 64, 64]}>{children}</Sphere>;
    case 'ring':
      return <TorusKnot args={[1.2, 0.35, 128, 32]}>{children}</TorusKnot>;
    default:
      return <Icosahedron args={[1.8, 64]}>{children}</Icosahedron>;
  }
}

function MorphCore({ textureUrl, shape, intensity, distortion, noise, decay, resonance }) {
  const { map, loading, hasImage } = useImageTexture(textureUrl);

  const material = hasImage ? (
    <PhotoMaterial
      map={map}
      intensity={intensity}
      distortion={distortion}
      noise={noise}
      decay={decay}
    />
  ) : (
    <AbstractMaterial
      intensity={intensity}
      distortion={distortion}
      noise={noise}
      decay={decay}
      resonance={resonance}
    />
  );

  return (
    <Float speed={intensity * 4} rotationIntensity={distortion * 3} floatIntensity={2}>
      <ShapeMesh shape={shape}>
        {loading ? (
          <meshStandardMaterial color="#111111" wireframe />
        ) : (
          material
        )}
      </ShapeMesh>
    </Float>
  );
}

function AutopilotDriver() {
  const autopilot = useAuraStore((s) => s.autopilot);
  const setParams = useAuraStore((s) => s.setParams);
  const lastTick = useRef(0);

  useFrame(({ clock }) => {
    if (!autopilot) return;

    const now = clock.elapsedTime;
    if (now - lastTick.current < 0.05) return;
    lastTick.current = now;

    setParams({
      intensity: 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(now * 0.6)),
      distortion: 0.2 + 0.55 * (0.5 + 0.5 * Math.sin(now * 0.45 + 1.2)),
      noise: 0.1 + 0.6 * (0.5 + 0.5 * Math.sin(now * 0.35 + 2.4)),
      decay: 0.3 + 0.55 * (0.5 + 0.5 * Math.sin(now * 0.28 + 0.8)),
      resonance: 0.15 + 0.7 * (0.5 + 0.5 * Math.sin(now * 0.52 + 3.1)),
    });
  });

  return null;
}

function SceneTracker({ onUpdate }) {
  const { camera } = useThree();
  const frameCount = useRef(0);
  const lastSample = useRef(performance.now());
  const lastEmit = useRef(0);
  const fpsRef = useRef(60);

  useFrame(() => {
    frameCount.current += 1;
    const now = performance.now();
    const elapsed = now - lastSample.current;

    if (elapsed >= 500) {
      fpsRef.current = Math.round((frameCount.current / elapsed) * 1000);
      frameCount.current = 0;
      lastSample.current = now;
    }

    if (now - lastEmit.current < 100) return;
    lastEmit.current = now;

    onUpdate({
      x: camera.position.x,
      y: camera.position.y,
      z: camera.position.z,
      fps: fpsRef.current,
    });
  });

  return null;
}

function ScreenshotBridge({ onReady }) {
  const { gl } = useThree();

  useEffect(() => {
    onReady(gl.domElement);
    return () => onReady(null);
  }, [gl, onReady]);

  return null;
}

function SystemLoader() {
  return (
    <Html center>
      <div className="loader-text">Loading scene…</div>
    </Html>
  );
}

export default function VisualCore({
  textureUrl,
  textureKey,
  onCanvasReady,
  onSceneUpdate,
}) {
  const intensity = useAuraStore((s) => s.intensity);
  const distortion = useAuraStore((s) => s.distortion);
  const noise = useAuraStore((s) => s.noise);
  const decay = useAuraStore((s) => s.decay);
  const resonance = useAuraStore((s) => s.resonance);
  const shape = useAuraStore((s) => s.shape);
  const autopilot = useAuraStore((s) => s.autopilot);

  return (
    <Canvas
      camera={{ position: [0, 0, 6], fov: 45 }}
      dpr={[1, 2]}
      gl={{ powerPreference: 'high-performance', antialias: true, preserveDrawingBuffer: true }}
    >
      <Suspense fallback={<SystemLoader />}>
        <ScreenshotBridge onReady={onCanvasReady} />
        <SceneTracker onUpdate={onSceneUpdate} />
        <AutopilotDriver />

        <color attach="background" args={['#030303']} />
        <Environment preset="studio" environmentIntensity={textureUrl ? 0.15 : 0.6} />
        <ambientLight intensity={0.15} />
        <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={6} color="#d1c8ba" />
        <spotLight position={[-10, -5, -8]} angle={0.3} penumbra={1} intensity={4} color="#1a3b4d" />

        <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={intensity * 2.5} />

        <MorphCore
          key={textureKey}
          textureUrl={textureUrl}
          shape={shape}
          intensity={intensity}
          distortion={distortion}
          noise={noise}
          decay={decay}
          resonance={resonance}
        />

        {!textureUrl && (
          <Sparkles
            count={200}
            scale={12}
            size={1.5}
            speed={intensity * 2}
            opacity={0.5}
            color="#d1c8ba"
          />
        )}

        <EffectComposer disableNormalPass multisampling={0}>
          <Bloom
            luminanceThreshold={textureUrl ? 0.4 : 0.2}
            mipmapBlur
            intensity={textureUrl ? 0.6 + intensity : 1.5 + intensity * 3}
          />
          <Noise opacity={0.02 + noise * 0.06} />
          <Vignette offset={0.1} darkness={1.1} />
        </EffectComposer>
      </Suspense>

      {autopilot && (
        <Html fullscreen>
          <div className="autopilot-badge">Autopilot</div>
        </Html>
      )}
    </Canvas>
  );
}
