export const DEFAULT_PARAMS = {
  intensity: 0.4,
  distortion: 0.5,
  noise: 0.2,
  decay: 0.6,
  resonance: 0.8,
};

export const SHAPES = [
  { id: 'blob', name: 'Blob', description: 'Organic liquid form' },
  { id: 'crystal', name: 'Crystal', description: 'Faceted gem' },
  { id: 'sphere', name: 'Orb', description: 'Smooth sphere' },
  { id: 'ring', name: 'Ring', description: 'Twisted torus' },
];

export const BUILT_IN_PRESETS = [
  { id: 'default', name: 'Default', ...DEFAULT_PARAMS },
  {
    id: 'calm',
    name: 'Calm',
    intensity: 0.15,
    distortion: 0.1,
    noise: 0.05,
    decay: 0.85,
    resonance: 0.3,
  },
  {
    id: 'storm',
    name: 'Storm',
    intensity: 0.85,
    distortion: 0.9,
    noise: 0.55,
    decay: 0.25,
    resonance: 0.95,
  },
  {
    id: 'dream',
    name: 'Dream',
    intensity: 0.5,
    distortion: 0.65,
    noise: 0.75,
    decay: 0.4,
    resonance: 0.6,
  },
  {
    id: 'glass',
    name: 'Glass',
    intensity: 0.35,
    distortion: 0.2,
    noise: 0.1,
    decay: 0.95,
    resonance: 0.7,
  },
  {
    id: 'portrait',
    name: 'Portrait',
    intensity: 0.25,
    distortion: 0.35,
    noise: 0.08,
    decay: 0.75,
    resonance: 0.5,
  },
  {
    id: 'poster',
    name: 'Poster',
    intensity: 0.55,
    distortion: 0.7,
    noise: 0.2,
    decay: 0.5,
    resonance: 0.85,
  },
];

export const PARAM_KEYS = ['intensity', 'distortion', 'noise', 'decay', 'resonance'];

export const PARAM_LABELS = {
  intensity: { label: 'Motion', hint: 'Animation speed & glow' },
  distortion: { label: 'Warp', hint: 'Surface deformation' },
  noise: { label: 'Grain', hint: 'Roughness & wireframe' },
  decay: { label: 'Shine', hint: 'Clearcoat & reflectivity' },
  resonance: { label: 'Color', hint: 'Hue shift & environment' },
};

export function randomParams() {
  return {
    intensity: 0.1 + Math.random() * 0.8,
    distortion: 0.1 + Math.random() * 0.85,
    noise: Math.random() * 0.9,
    decay: 0.2 + Math.random() * 0.75,
    resonance: Math.random(),
  };
}

export function getParamsSnapshot(state) {
  const snapshot = {};
  for (const key of PARAM_KEYS) snapshot[key] = state[key];
  return snapshot;
}
