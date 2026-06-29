import { create } from 'zustand'
import type { AppSettings, ProviderConfig, ProviderId } from '@/types'
import { DEFAULT_PROVIDER_CONFIGS } from '@/types'

interface SettingsStore {
  settings: AppSettings
  isSettingsOpen: boolean
  setSettings: (settings: AppSettings) => void
  setActiveProvider: (providerId: ProviderId) => void
  updateProviderConfig: (config: ProviderConfig) => void
  setSettingsOpen: (open: boolean) => void
}

const defaultSettings: AppSettings = {
  activeProviderId: 'mock',
  providers: { ...DEFAULT_PROVIDER_CONFIGS },
  outputDir: 'output/'
}

export const useSettingsStore = create<SettingsStore>((set) => ({
  settings: defaultSettings,
  isSettingsOpen: false,
  setSettings: (settings) => set({ settings }),
  setActiveProvider: (providerId) =>
    set((state) => ({
      settings: { ...state.settings, activeProviderId: providerId }
    })),
  updateProviderConfig: (config) =>
    set((state) => ({
      settings: {
        ...state.settings,
        providers: { ...state.settings.providers, [config.providerId]: config }
      }
    })),
  setSettingsOpen: (isSettingsOpen) => set({ isSettingsOpen })
}))
