import type {
  AppSettings,
  CreateTaskPayload,
  ImageCollectionType,
  ImageItem,
  LogEntry,
  ProviderConfig,
  ProviderId,
  TaskItem
} from './index'

export interface IpcApi {
  images: {
    importPaths: (collection: ImageCollectionType, paths: string[]) => Promise<ImageItem[]>
    importFiles: (collection: ImageCollectionType) => Promise<ImageItem[]>
    importFolder: (collection: ImageCollectionType) => Promise<ImageItem[]>
    remove: (collection: ImageCollectionType, id: string) => Promise<void>
    getAll: (collection: ImageCollectionType) => Promise<ImageItem[]>
  }
  tasks: {
    createBatch: (payloads: CreateTaskPayload[]) => Promise<TaskItem[]>
    start: () => Promise<void>
    cancel: () => Promise<void>
    retryFailed: () => Promise<void>
    getAll: () => Promise<TaskItem[]>
  }
  settings: {
    get: () => Promise<AppSettings>
    update: (settings: Partial<AppSettings>) => Promise<AppSettings>
    updateProvider: (config: ProviderConfig) => Promise<AppSettings>
    setActiveProvider: (providerId: ProviderId) => Promise<AppSettings>
  }
  logs: {
    getAll: () => Promise<LogEntry[]>
    clear: () => Promise<void>
  }
  onTaskUpdate: (callback: (task: TaskItem) => void) => () => void
  onLogEntry: (callback: (entry: LogEntry) => void) => () => void
}

declare global {
  interface Window {
    api: IpcApi
  }
}

export const IPC_CHANNELS = {
  IMAGES_IMPORT_PATHS: 'images:import-paths',
  IMAGES_IMPORT_FILES: 'images:import-files',
  IMAGES_IMPORT_FOLDER: 'images:import-folder',
  IMAGES_REMOVE: 'images:remove',
  IMAGES_GET_ALL: 'images:get-all',
  TASKS_CREATE_BATCH: 'tasks:create-batch',
  TASKS_START: 'tasks:start',
  TASKS_CANCEL: 'tasks:cancel',
  TASKS_RETRY_FAILED: 'tasks:retry-failed',
  TASKS_GET_ALL: 'tasks:get-all',
  SETTINGS_GET: 'settings:get',
  SETTINGS_UPDATE: 'settings:update',
  SETTINGS_UPDATE_PROVIDER: 'settings:update-provider',
  SETTINGS_SET_ACTIVE_PROVIDER: 'settings:set-active-provider',
  LOGS_GET_ALL: 'logs:get-all',
  LOGS_CLEAR: 'logs:clear',
  TASK_UPDATE: 'task:update',
  LOG_ENTRY: 'log:entry'
} as const
