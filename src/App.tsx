import { useState } from 'react'
import { Toolbar } from '@/features/settings/Toolbar'
import { SettingsDialog } from '@/features/settings/SettingsDialog'
import { ImagePanel } from '@/features/images/ImagePanel'
import { TaskQueuePanel } from '@/features/tasks/TaskQueuePanel'
import { LogPanel } from '@/features/logs/LogPanel'
import { useAppInit } from '@/hooks/use-app-init'

export function App() {
  useAppInit()
  const [settingsOpen, setSettingsOpen] = useState(false)

  return (
    <div className="flex h-screen flex-col bg-background text-foreground">
      <Toolbar onOpenSettings={() => setSettingsOpen(true)} />
      <SettingsDialog open={settingsOpen} onClose={() => setSettingsOpen(false)} />

      <div className="grid min-h-0 flex-1 grid-cols-12 gap-2 p-2">
        <div className="col-span-3 min-h-0">
          <ImagePanel collection="reference" title="参考图 Reference" />
        </div>
        <div className="col-span-5 min-h-0">
          <ImagePanel collection="source" title="源图 Source" />
        </div>
        <div className="col-span-4 min-h-0">
          <TaskQueuePanel />
        </div>
      </div>

      <div className="h-36 shrink-0 p-2 pt-0">
        <LogPanel />
      </div>
    </div>
  )
}
