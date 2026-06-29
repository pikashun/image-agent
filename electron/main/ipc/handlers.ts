import { ipcMain, dialog, BrowserWindow } from 'electron'
import { readdir } from 'fs/promises'
import { join } from 'path'
import type { ImageCollectionType, CreateTaskPayload, ProviderConfig, ProviderId } from '../../../src/types'
import { IPC_CHANNELS } from '../../../src/types/ipc'
import {
  createImageItem,
  createEmptyCollections,
  isImageFile,
  type ImageCollectionStore
} from '../services/file-service'
import type { TaskManager } from '../task-manager/task-manager'
import type { SettingsService } from '../services/settings-service'
import type { LogService } from '../services/log-service'

export function registerIpcHandlers(
  taskManager: TaskManager,
  settingsService: SettingsService,
  logService: LogService
): void {
  const collections: ImageCollectionStore = createEmptyCollections()

  ipcMain.handle(
    IPC_CHANNELS.IMAGES_IMPORT_PATHS,
    async (_event, collection: ImageCollectionType, paths: string[]) => {
      const validPaths = paths.filter(isImageFile)
      const items = await Promise.all(validPaths.map(createImageItem))
      collections[collection].push(...items)
      items.forEach((item) => {
        logService.log(`Import image: ${item.name} (${collection})`)
      })
      return items
    }
  )

  ipcMain.handle(
    IPC_CHANNELS.IMAGES_IMPORT_FILES,
    async (_event, collection: ImageCollectionType) => {
      const result = await dialog.showOpenDialog({
        properties: ['openFile', 'multiSelections'],
        filters: [{ name: 'Images', extensions: ['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp'] }]
      })

      if (result.canceled || result.filePaths.length === 0) {
        return []
      }

      const items = await Promise.all(result.filePaths.map(createImageItem))
      collections[collection].push(...items)
      items.forEach((item) => {
        logService.log(`Import image: ${item.name} (${collection})`)
      })
      return items
    }
  )

  ipcMain.handle(
    IPC_CHANNELS.IMAGES_IMPORT_FOLDER,
    async (_event, collection: ImageCollectionType) => {
      const result = await dialog.showOpenDialog({
        properties: ['openDirectory']
      })

      if (result.canceled || result.filePaths.length === 0) {
        return []
      }

      const folderPath = result.filePaths[0]
      const entries = await readdir(folderPath, { withFileTypes: true })
      const imagePaths = entries
        .filter((e) => e.isFile())
        .map((e) => join(folderPath, e.name))
        .filter(isImageFile)

      const items = await Promise.all(imagePaths.map(createImageItem))
      collections[collection].push(...items)
      items.forEach((item) => {
        logService.log(`Import image: ${item.name} (${collection})`)
      })
      return items
    }
  )

  ipcMain.handle(
    IPC_CHANNELS.IMAGES_REMOVE,
    async (_event, collection: ImageCollectionType, id: string) => {
      const index = collections[collection].findIndex((item) => item.id === id)
      if (index !== -1) {
        const [removed] = collections[collection].splice(index, 1)
        logService.log(`Remove image: ${removed.name}`)
      }
    }
  )

  ipcMain.handle(
    IPC_CHANNELS.IMAGES_GET_ALL,
    async (_event, collection: ImageCollectionType) => {
      return collections[collection]
    }
  )

  ipcMain.handle(
    IPC_CHANNELS.TASKS_CREATE_BATCH,
    async (_event, payloads: CreateTaskPayload[]) => {
      return taskManager.createBatch(payloads)
    }
  )

  ipcMain.handle(IPC_CHANNELS.TASKS_START, async () => {
    await taskManager.start()
  })

  ipcMain.handle(IPC_CHANNELS.TASKS_CANCEL, async () => {
    taskManager.cancel()
  })

  ipcMain.handle(IPC_CHANNELS.TASKS_RETRY_FAILED, async () => {
    await taskManager.retryFailed()
  })

  ipcMain.handle(IPC_CHANNELS.TASKS_GET_ALL, async () => {
    return taskManager.getAll()
  })

  ipcMain.handle(IPC_CHANNELS.SETTINGS_GET, async () => {
    return settingsService.getSettings()
  })

  ipcMain.handle(IPC_CHANNELS.SETTINGS_UPDATE, async (_event, partial) => {
    return settingsService.update(partial)
  })

  ipcMain.handle(IPC_CHANNELS.SETTINGS_UPDATE_PROVIDER, async (_event, config: ProviderConfig) => {
    return settingsService.updateProvider(config)
  })

  ipcMain.handle(
    IPC_CHANNELS.SETTINGS_SET_ACTIVE_PROVIDER,
    async (_event, providerId: ProviderId) => {
      return settingsService.setActiveProvider(providerId)
    }
  )

  ipcMain.handle(IPC_CHANNELS.LOGS_GET_ALL, async () => {
    return logService.getAll()
  })

  ipcMain.handle(IPC_CHANNELS.LOGS_CLEAR, async () => {
    logService.clear()
  })

  taskManager.subscribe((task) => {
    BrowserWindow.getAllWindows().forEach((win) => {
      win.webContents.send(IPC_CHANNELS.TASK_UPDATE, task)
    })
  })

  logService.subscribe((entry) => {
    BrowserWindow.getAllWindows().forEach((win) => {
      win.webContents.send(IPC_CHANNELS.LOG_ENTRY, entry)
    })
  })
}
