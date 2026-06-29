import { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { useSettingsStore } from '@/stores/settings-store'
import { PROVIDER_LABELS, type ProviderConfig, type ProviderId } from '@/types'

interface SettingsDialogProps {
  open: boolean
  onClose: () => void
}

const PROVIDER_IDS: ProviderId[] = ['mock', 'openai', 'gemini', 'qwen', 'flux']

export function SettingsDialog({ open, onClose }: SettingsDialogProps) {
  const settings = useSettingsStore((s) => s.settings)
  const setSettings = useSettingsStore((s) => s.setSettings)

  const [activeProviderId, setActiveProviderIdLocal] = useState<ProviderId>(settings.activeProviderId)
  const [providerConfig, setProviderConfig] = useState<ProviderConfig>(
    settings.providers[settings.activeProviderId]
  )

  useEffect(() => {
    if (open) {
      setActiveProviderIdLocal(settings.activeProviderId)
      setProviderConfig(settings.providers[settings.activeProviderId])
    }
  }, [open, settings])

  const handleProviderChange = (providerId: ProviderId): void => {
    setActiveProviderIdLocal(providerId)
    setProviderConfig(settings.providers[providerId])
  }

  const handleSave = async (): Promise<void> => {
    await window.api.settings.setActiveProvider(activeProviderId)
    await window.api.settings.updateProvider(providerConfig)
    const updated = await window.api.settings.get()
    setSettings(updated)
    onClose()
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-md rounded-lg border bg-background p-6 shadow-lg">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">设置</h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="provider">Provider</Label>
            <Select
              id="provider"
              value={activeProviderId}
              onChange={(e) => handleProviderChange(e.target.value as ProviderId)}
            >
              {PROVIDER_IDS.map((id) => (
                <option key={id} value={id}>
                  {PROVIDER_LABELS[id]}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="baseUrl">Base URL</Label>
            <Input
              id="baseUrl"
              value={providerConfig.baseUrl}
              onChange={(e) => setProviderConfig({ ...providerConfig, baseUrl: e.target.value })}
              placeholder="https://api.example.com"
              disabled={activeProviderId === 'mock'}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="apiKey">API Key</Label>
            <Input
              id="apiKey"
              type="password"
              value={providerConfig.apiKey}
              onChange={(e) => setProviderConfig({ ...providerConfig, apiKey: e.target.value })}
              placeholder="sk-..."
              disabled={activeProviderId === 'mock'}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="model">Model</Label>
            <Input
              id="model"
              value={providerConfig.model}
              onChange={(e) => setProviderConfig({ ...providerConfig, model: e.target.value })}
              disabled={activeProviderId === 'mock'}
            />
          </div>

          <div className="space-y-2">
            <Label>输出目录</Label>
            <Input value={settings.outputDir} disabled />
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            取消
          </Button>
          <Button onClick={() => void handleSave()}>保存</Button>
        </div>
      </div>
    </div>
  )
}
