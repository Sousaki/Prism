import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { DEFAULT_PARAMS, PARAM_KEYS } from '../presets';

export const useAuraStore = create(
  persist(
    (set, get) => ({
      ...DEFAULT_PARAMS,
      shape: 'blob',
      autopilot: false,
      activePresetId: 'default',
      customPresets: [],
      panelOpen: true,

      setParam: (key, value) => set({ [key]: value, activePresetId: null }),

      setParams: (params, presetId = null) =>
        set({
          ...params,
          activePresetId: presetId,
        }),

      setShape: (shape) => set({ shape }),

      togglePanel: () => set((s) => ({ panelOpen: !s.panelOpen })),

      reset: () =>
        set({
          ...DEFAULT_PARAMS,
          shape: 'blob',
          activePresetId: 'default',
          autopilot: false,
        }),

      toggleAutopilot: () => set((s) => ({ autopilot: !s.autopilot })),

      saveCustomPreset: (name) => {
        const trimmed = name.trim();
        if (!trimmed) return false;

        const snapshot = {};
        for (const key of PARAM_KEYS) snapshot[key] = get()[key];

        set((state) => ({
          customPresets: [
            ...state.customPresets.filter((p) => p.name !== trimmed),
            { id: `custom-${Date.now()}`, name: trimmed, ...snapshot },
          ],
        }));
        return true;
      },

      removeCustomPreset: (id) =>
        set((state) => ({
          customPresets: state.customPresets.filter((p) => p.id !== id),
        })),
    }),
    {
      name: 'prism-lab-v2',
      partialize: (state) => ({
        customPresets: state.customPresets,
      }),
    },
  ),
);
