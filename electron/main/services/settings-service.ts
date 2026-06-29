import { readFile, writeFile, mkdir } from 'fs/promises'
import { existsSync } from 'fs'
import { join } from 'path'
import { app } from 'electron'
import type { AppSettings, ProviderConfig, ProviderId } from '../../../src/types'
import { DEFAULT_PROVIDER_CONFIGS } from '../../../src/types'
import { getOutputDir } from './file-service'

const SETTINGS_FILE = 'settings.json'

function getSettingsPath(): string {
  return join(app.getPath('userData'), SETTINGS_FILE)
}

function createDefaultSettings(): AppSettings {
  return {
    activeProviderId: 'mock',
    providers: { ...DEFAULT_PROVIDER_CONFIGS },
    outputDir: getOutputDir()
  }
}

export class SettingsService {
  private settings: AppSettings = createDefaultSettings()

  async load(): Promise<AppSettings> {
    const path = getSettingsPath()
    if (existsSync(path)) {
      try {
        const raw = await readFile(path, 'utf-8')
        const parsed = JSON.parse(raw) as Partial<AppSettings>
        this.settings = {
          ...createDefaultSettings(),
          ...parsed,
          providers: {
            ...DEFAULT_PROVIDER_CONFIGS,
            ...parsed.providers
          }
        }
      } catch {
        this.settings = createDefaultSettings()
      }
    }
    return this.settings
  }

  async save(): Promise<void> {
    const path = getSettingsPath()
    const dir = join(app.getPath('userData'))
    if (!existsSync(dir)) {
      await mkdir(dir, { recursive: true })
    }
    await writeFile(path, JSON.stringify(this.settings, null, 2), 'utf-8')
  }

  getSettings(): AppSettings {
    return this.settings
  }

  async update(partial: Partial<AppSettings>): Promise<AppSettings> {
    this.settings = { ...this.settings, ...partial }
    await this.save()
    return this.settings
  }

  async updateProvider(config: ProviderConfig): Promise<AppSettings> {
    this.settings.providers[config.providerId] = config
    await this.save()
    return this.settings
  }

  async setActiveProvider(providerId: ProviderId): Promise<AppSettings> {
    this.settings.activeProviderId = providerId
    await this.save()
    return this.settings
  }
}
