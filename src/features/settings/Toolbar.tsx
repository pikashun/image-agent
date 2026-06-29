import { useState } from 'react'
import { Play, Square, RotateCcw, Settings } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useImageStore } from '@/stores/image-store'
import { useTaskStore } from '@/stores/task-store'
import { useSettingsStore } from '@/stores/settings-store'
import { useTaskActions } from '@/hooks/use-actions'
import { PROVIDER_LABELS } from '@/types'

interface ToolbarProps {
  onOpenSettings: () => void
}

export function Toolbar({ onOpenSettings }: ToolbarProps) {
  const sourceCount = useImageStore((s) => s.sourceImages.length)
  const isRunning = useTaskStore((s) => s.isRunning)
  const tasks = useTaskStore((s) => s.tasks)
  const activeProviderId = useSettingsStore((s) => s.settings.activeProviderId)

  const { createAndStart, cancel, retryFailed } = useTaskActions()

  const hasFailed = tasks.some((t) => t.status === 'failed' || t.status === 'cancelled')

  return (
    <div className="flex items-center justify-between border-b bg-card px-4 py-2">
      <div className="flex items-center gap-2">
        <h1 className="text-lg font-semibold">AI Wedding Photo Editor</h1>
        <span className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">
          {PROVIDER_LABELS[activeProviderId]}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <Button
          variant="default"
          size="sm"
          disabled={sourceCount === 0 || isRunning}
          onClick={() => void createAndStart()}
        >
          <Play className="h-4 w-4" />
          开始 ({sourceCount})
        </Button>
        <Button variant="outline" size="sm" disabled={!isRunning} onClick={() => void cancel()}>
          <Square className="h-4 w-4" />
          取消
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={!hasFailed || isRunning}
          onClick={() => void retryFailed()}
        >
          <RotateCcw className="h-4 w-4" />
          重试失败
        </Button>
        <Button variant="ghost" size="sm" onClick={onOpenSettings}>
          <Settings className="h-4 w-4" />
          设置
        </Button>
      </div>
    </div>
  )
}
