export type ImageCollectionType = 'reference' | 'source'

export type TaskStatus = 'waiting' | 'running' | 'completed' | 'failed' | 'cancelled'

export type ProviderId = 'mock' | 'openai' | 'gemini' | 'qwen' | 'flux'

export interface ImageItem {
  id: string
  name: string
  path: string
  thumbnail?: string
}

export interface EditRequest {
  sourceImagePath: string
  referenceImagePaths: string[]
  outputPath: string
  providerId: ProviderId
  model?: string
  baseUrl?: string
  apiKey?: string
}

export interface EditResult {
  success: boolean
  outputPath: string
  error?: string
}

export interface ProviderConfig {
  providerId: ProviderId
  baseUrl: string
  apiKey: string
  model: string
}

export interface TaskItem {
  id: string
  sourceImage: ImageItem
  referenceImages: ImageItem[]
  providerId: ProviderId
  status: TaskStatus
  progress: number
  outputPath?: string
  error?: string
  createdAt: number
}

export interface LogEntry {
  id: string
  timestamp: number
  message: string
  level: 'info' | 'warn' | 'error'
}

export interface CreateTaskPayload {
  sourceImage: ImageItem
  referenceImages: ImageItem[]
  providerId: ProviderId
}

export interface AppSettings {
  activeProviderId: ProviderId
  providers: Record<ProviderId, ProviderConfig>
  outputDir: string
}

export const DEFAULT_PROVIDER_CONFIGS: Record<ProviderId, ProviderConfig> = {
  mock: {
    providerId: 'mock',
    baseUrl: '',
    apiKey: '',
    model: 'mock'
  },
  openai: {
    providerId: 'openai',
    baseUrl: 'https://api.openai.com/v1',
    apiKey: '',
    model: 'dall-e-3'
  },
  gemini: {
    providerId: 'gemini',
    baseUrl: 'https://generativelanguage.googleapis.com',
    apiKey: '',
    model: 'gemini-pro-vision'
  },
  qwen: {
    providerId: 'qwen',
    baseUrl: 'https://dashscope.aliyuncs.com/api/v1',
    apiKey: '',
    model: 'qwen-vl-plus'
  },
  flux: {
    providerId: 'flux',
    baseUrl: 'https://api.bfl.ml',
    apiKey: '',
    model: 'flux-pro'
  }
}

export const PROVIDER_LABELS: Record<ProviderId, string> = {
  mock: 'Mock Provider',
  openai: 'OpenAI',
  gemini: 'Gemini',
  qwen: 'Qwen',
  flux: 'FLUX'
}
