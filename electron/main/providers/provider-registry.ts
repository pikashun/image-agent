import type { ImageProvider } from './types'
import type { ProviderId } from '../../../src/types'
import { MockProvider } from './mock/mock-provider'
import { OpenAIProvider } from './openai/openai-provider'
import { GeminiProvider } from './gemini/gemini-provider'
import { QwenProvider } from './qwen/qwen-provider'
import { FluxProvider } from './flux/flux-provider'

export class ProviderRegistry {
  private providers: Map<ProviderId, ImageProvider> = new Map()

  constructor() {
    this.register(new MockProvider())
    this.register(new OpenAIProvider())
    this.register(new GeminiProvider())
    this.register(new QwenProvider())
    this.register(new FluxProvider())
  }

  register(provider: ImageProvider): void {
    this.providers.set(provider.id as ProviderId, provider)
  }

  get(providerId: ProviderId): ImageProvider | undefined {
    return this.providers.get(providerId)
  }

  getAll(): ImageProvider[] {
    return Array.from(this.providers.values())
  }
}
