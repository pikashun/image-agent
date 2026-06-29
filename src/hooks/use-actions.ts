import { useCallback } from 'react'
import { useImageStore } from '@/stores/image-store'
import { useTaskStore } from '@/stores/task-store'
import { useSettingsStore } from '@/stores/settings-store'
import type { ImageCollectionType } from '@/types'

export function useImageActions() {
  const addReferenceImages = useImageStore((s) => s.addReferenceImages)
  const addSourceImages = useImageStore((s) => s.addSourceImages)
  const removeReferenceImage = useImageStore((s) => s.removeReferenceImage)
  const removeSourceImage = useImageStore((s) => s.removeSourceImage)

  const importPaths = useCallback(
    async (collection: ImageCollectionType, paths: string[]) => {
      const items = await window.api.images.importPaths(collection, paths)
      if (collection === 'reference') {
        addReferenceImages(items)
      } else {
        addSourceImages(items)
      }
      return items
    },
    [addReferenceImages, addSourceImages]
  )

  const importFiles = useCallback(async (collection: ImageCollectionType) => {
    const items = await window.api.images.importFiles(collection)
    if (collection === 'reference') {
      addReferenceImages(items)
    } else {
      addSourceImages(items)
    }
    return items
  }, [addReferenceImages, addSourceImages])

  const importFolder = useCallback(async (collection: ImageCollectionType) => {
    const items = await window.api.images.importFolder(collection)
    if (collection === 'reference') {
      addReferenceImages(items)
    } else {
      addSourceImages(items)
    }
    return items
  }, [addReferenceImages, addSourceImages])

  const removeImage = useCallback(
    async (collection: ImageCollectionType, id: string) => {
      await window.api.images.remove(collection, id)
      if (collection === 'reference') {
        removeReferenceImage(id)
      } else {
        removeSourceImage(id)
      }
    },
    [removeReferenceImage, removeSourceImage]
  )

  return { importFiles, importFolder, importPaths, removeImage }
}

export function useTaskActions() {
  const sourceImages = useImageStore((s) => s.sourceImages)
  const referenceImages = useImageStore((s) => s.referenceImages)
  const activeProviderId = useSettingsStore((s) => s.settings.activeProviderId)
  const upsertTask = useTaskStore((s) => s.upsertTask)
  const setIsRunning = useTaskStore((s) => s.setIsRunning)

  const createAndStart = useCallback(async () => {
    if (sourceImages.length === 0) return

    const payloads = sourceImages.map((source) => ({
      sourceImage: source,
      referenceImages,
      providerId: activeProviderId
    }))

    const tasks = await window.api.tasks.createBatch(payloads)
    tasks.forEach((task) => upsertTask(task))

    setIsRunning(true)
    await window.api.tasks.start()
    setIsRunning(false)
  }, [sourceImages, referenceImages, activeProviderId, upsertTask, setIsRunning])

  const cancel = useCallback(async () => {
    await window.api.tasks.cancel()
    setIsRunning(false)
  }, [setIsRunning])

  const retryFailed = useCallback(async () => {
    setIsRunning(true)
    await window.api.tasks.retryFailed()
    setIsRunning(false)
  }, [setIsRunning])

  return { createAndStart, cancel, retryFailed }
}
