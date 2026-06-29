import { useEffect } from 'react'
import { useImageStore } from '@/stores/image-store'
import { useTaskStore } from '@/stores/task-store'
import { useSettingsStore } from '@/stores/settings-store'
import { useLogStore } from '@/stores/log-store'

export function useAppInit(): void {
  const setReferenceImages = useImageStore((s) => s.setReferenceImages)
  const setSourceImages = useImageStore((s) => s.setSourceImages)
  const setTasks = useTaskStore((s) => s.setTasks)
  const upsertTask = useTaskStore((s) => s.upsertTask)
  const setSettings = useSettingsStore((s) => s.setSettings)
  const setEntries = useLogStore((s) => s.setEntries)
  const addEntry = useLogStore((s) => s.addEntry)

  useEffect(() => {
    const init = async (): Promise<void> => {
      const [reference, source, tasks, settings, logs] = await Promise.all([
        window.api.images.getAll('reference'),
        window.api.images.getAll('source'),
        window.api.tasks.getAll(),
        window.api.settings.get(),
        window.api.logs.getAll()
      ])

      setReferenceImages(reference)
      setSourceImages(source)
      setTasks(tasks)
      setSettings(settings)
      setEntries(logs)
    }

    void init()

    const unsubTask = window.api.onTaskUpdate((task) => {
      upsertTask(task)
    })

    const unsubLog = window.api.onLogEntry((entry) => {
      addEntry(entry)
    })

    return () => {
      unsubTask()
      unsubLog()
    }
  }, [setReferenceImages, setSourceImages, setTasks, upsertTask, setSettings, setEntries, addEntry])
}
