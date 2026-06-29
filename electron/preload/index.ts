import { contextBridge, ipcRenderer } from 'electron'
import type {
  AppSettings,
  CreateTaskPayload,
  ImageCollectionType,
  ImageItem,
  LogEntry,
  ProviderConfig,
  ProviderId,
  TaskItem
} from '../../src/types'
import { IPC_CHANNELS } from '../../src/types/ipc'
import type { IpcApi } from '../../src/types/ipc'

const api: IpcApi = {
  images: {
    importPaths: (collection: ImageCollectionType, paths: string[]) =>
      ipcRenderer.invoke(IPC_CHANNELS.IMAGES_IMPORT_PATHS, collection, paths),
    importFiles: (collection: ImageCollectionType) =>
      ipcRenderer.invoke(IPC_CHANNELS.IMAGES_IMPORT_FILES, collection),
    importFolder: (collection: ImageCollectionType) =>
      ipcRenderer.invoke(IPC_CHANNELS.IMAGES_IMPORT_FOLDER, collection),
    remove: (collection: ImageCollectionType, id: string) =>
      ipcRenderer.invoke(IPC_CHANNELS.IMAGES_REMOVE, collection, id),
    getAll: (collection: ImageCollectionType) =>
      ipcRenderer.invoke(IPC_CHANNELS.IMAGES_GET_ALL, collection)
  },
  tasks: {
    createBatch: (payloads: CreateTaskPayload[]) =>
      ipcRenderer.invoke(IPC_CHANNELS.TASKS_CREATE_BATCH, payloads),
    start: () => ipcRenderer.invoke(IPC_CHANNELS.TASKS_START),
    cancel: () => ipcRenderer.invoke(IPC_CHANNELS.TASKS_CANCEL),
    retryFailed: () => ipcRenderer.invoke(IPC_CHANNELS.TASKS_RETRY_FAILED),
    getAll: () => ipcRenderer.invoke(IPC_CHANNELS.TASKS_GET_ALL)
  },
  settings: {
    get: () => ipcRenderer.invoke(IPC_CHANNELS.SETTINGS_GET),
    update: (settings: Partial<AppSettings>) =>
      ipcRenderer.invoke(IPC_CHANNELS.SETTINGS_UPDATE, settings),
    updateProvider: (config: ProviderConfig) =>
      ipcRenderer.invoke(IPC_CHANNELS.SETTINGS_UPDATE_PROVIDER, config),
    setActiveProvider: (providerId: ProviderId) =>
      ipcRenderer.invoke(IPC_CHANNELS.SETTINGS_SET_ACTIVE_PROVIDER, providerId)
  },
  logs: {
    getAll: () => ipcRenderer.invoke(IPC_CHANNELS.LOGS_GET_ALL),
    clear: () => ipcRenderer.invoke(IPC_CHANNELS.LOGS_CLEAR)
  },
  onTaskUpdate: (callback: (task: TaskItem) => void) => {
    const handler = (_event: Electron.IpcRendererEvent, task: TaskItem): void => {
      callback(task)
    }
    ipcRenderer.on(IPC_CHANNELS.TASK_UPDATE, handler)
    return () => {
      ipcRenderer.removeListener(IPC_CHANNELS.TASK_UPDATE, handler)
    }
  },
  onLogEntry: (callback: (entry: LogEntry) => void) => {
    const handler = (_event: Electron.IpcRendererEvent, entry: LogEntry): void => {
      callback(entry)
    }
    ipcRenderer.on(IPC_CHANNELS.LOG_ENTRY, handler)
    return () => {
      ipcRenderer.removeListener(IPC_CHANNELS.LOG_ENTRY, handler)
    }
  }
}

contextBridge.exposeInMainWorld('api', api)
