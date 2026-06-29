import { v4 as uuidv4 } from 'uuid'
import type {
  CreateTaskPayload,
  EditRequest,
  ProviderId,
  TaskItem,
  TaskStatus
} from '../../../src/types'
import { ProviderRegistry } from '../providers/provider-registry'
import { SettingsService } from '../services/settings-service'
import { LogService } from '../services/log-service'
import { ensureOutputDir, getOutputPath } from '../services/file-service'

type TaskUpdateListener = (task: TaskItem) => void

export class TaskManager {
  private tasks: TaskItem[] = []
  private isRunning = false
  private isCancelled = false
  private currentTaskId: string | null = null
  private listeners: TaskUpdateListener[] = []

  constructor(
    private providerRegistry: ProviderRegistry,
    private settingsService: SettingsService,
    private logService: LogService
  ) {}

  getAll(): TaskItem[] {
    return [...this.tasks]
  }

  createBatch(payloads: CreateTaskPayload[]): TaskItem[] {
    const newTasks: TaskItem[] = payloads.map((payload) => ({
      id: uuidv4(),
      sourceImage: payload.sourceImage,
      referenceImages: payload.referenceImages,
      providerId: payload.providerId,
      status: 'waiting' as TaskStatus,
      progress: 0,
      createdAt: Date.now()
    }))

    this.tasks.push(...newTasks)
    newTasks.forEach((task) => {
      this.logService.log(`Create task: ${task.sourceImage.name}`)
      this.notifyUpdate(task)
    })

    return newTasks
  }

  async start(): Promise<void> {
    if (this.isRunning) return

    this.isRunning = true
    this.isCancelled = false
    await ensureOutputDir()

    this.logService.log('Task queue started')

    while (!this.isCancelled) {
      const nextTask = this.tasks.find((t) => t.status === 'waiting')
      if (!nextTask) break

      await this.executeTask(nextTask)
    }

    this.isRunning = false
    this.currentTaskId = null
    this.logService.log('Task queue finished')
  }

  cancel(): void {
    this.isCancelled = true

    if (this.currentTaskId) {
      const task = this.tasks.find((t) => t.id === this.currentTaskId)
      if (task && task.status === 'running') {
        this.updateTask(task.id, { status: 'cancelled', progress: 0 })
        this.logService.log(`Cancelled: ${task.sourceImage.name}`, 'warn')
      }
    }

    this.tasks
      .filter((t) => t.status === 'waiting')
      .forEach((task) => {
        this.updateTask(task.id, { status: 'cancelled' })
        this.logService.log(`Cancelled: ${task.sourceImage.name}`, 'warn')
      })
  }

  retryFailed(): Promise<void> {
    const failedTasks = this.tasks.filter((t) => t.status === 'failed' || t.status === 'cancelled')
    failedTasks.forEach((task) => {
      this.updateTask(task.id, {
        status: 'waiting',
        progress: 0,
        error: undefined,
        outputPath: undefined
      })
      this.logService.log(`Retry task: ${task.sourceImage.name}`)
    })

    if (failedTasks.length > 0 && !this.isRunning) {
      return this.start()
    }
    return Promise.resolve()
  }

  subscribe(listener: TaskUpdateListener): () => void {
    this.listeners.push(listener)
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener)
    }
  }

  private async executeTask(task: TaskItem): Promise<void> {
    this.currentTaskId = task.id
    this.updateTask(task.id, { status: 'running', progress: 0 })

    const settings = this.settingsService.getSettings()
    const providerId = task.providerId || settings.activeProviderId
    const provider = this.providerRegistry.get(providerId)

    if (!provider) {
      this.updateTask(task.id, {
        status: 'failed',
        error: `Provider not found: ${providerId}`
      })
      this.logService.log(`Failed: provider not found (${providerId})`, 'error')
      return
    }

    this.logService.log(`Provider started: ${provider.name} -> ${task.sourceImage.name}`)

    const outputPath = getOutputPath(task.sourceImage.path)
    const providerConfig = settings.providers[providerId]

    const request: EditRequest = {
      sourceImagePath: task.sourceImage.path,
      referenceImagePaths: task.referenceImages.map((r) => r.path),
      outputPath,
      providerId,
      model: providerConfig?.model,
      baseUrl: providerConfig?.baseUrl,
      apiKey: providerConfig?.apiKey
    }

    if (this.isCancelled) {
      this.updateTask(task.id, { status: 'cancelled' })
      return
    }

    try {
      const result = await provider.edit(request, (progress) => {
        if (!this.isCancelled) {
          this.updateTask(task.id, { progress })
        }
      })

      if (this.isCancelled) {
        this.updateTask(task.id, { status: 'cancelled' })
        return
      }

      if (result.success) {
        this.updateTask(task.id, {
          status: 'completed',
          progress: 100,
          outputPath: result.outputPath
        })
        this.logService.log(`Completed: ${task.sourceImage.name}`)
      } else {
        this.updateTask(task.id, {
          status: 'failed',
          error: result.error ?? 'Unknown error'
        })
        this.logService.log(`Failed: ${task.sourceImage.name} - ${result.error}`, 'error')
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error'
      this.updateTask(task.id, { status: 'failed', error: message })
      this.logService.log(`Failed: ${task.sourceImage.name} - ${message}`, 'error')
    }
  }

  private updateTask(id: string, partial: Partial<TaskItem>): void {
    const index = this.tasks.findIndex((t) => t.id === id)
    if (index === -1) return

    this.tasks[index] = { ...this.tasks[index], ...partial }
    this.notifyUpdate(this.tasks[index])
  }

  private notifyUpdate(task: TaskItem): void {
    this.listeners.forEach((listener) => listener({ ...task }))
  }
}
