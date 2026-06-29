import { app, BrowserWindow, shell } from 'electron'
import { join } from 'path'
import { ProviderRegistry } from './providers/provider-registry'
import { SettingsService } from './services/settings-service'
import { LogService } from './services/log-service'
import { TaskManager } from './task-manager/task-manager'
import { registerIpcHandlers } from './ipc/handlers'
import { ensureOutputDir } from './services/file-service'

let mainWindow: BrowserWindow | null = null

const providerRegistry = new ProviderRegistry()
const settingsService = new SettingsService()
const logService = new LogService()
const taskManager = new TaskManager(providerRegistry, settingsService, logService)

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 960,
    minHeight: 600,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    },
    title: 'AI Wedding Photo Editor'
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow?.show()
  })

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })

  if (process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

app.whenReady().then(async () => {
  await settingsService.load()
  await ensureOutputDir()
  registerIpcHandlers(taskManager, settingsService, logService)
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
