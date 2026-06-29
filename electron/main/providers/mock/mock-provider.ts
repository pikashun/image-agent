import type { ImageProvider } from '../types'
import type { EditRequest, EditResult } from '../../../src/types'
import { copyToOutput } from '../../services/file-service'

export class MockProvider implements ImageProvider {
  readonly id = 'mock'
  readonly name = 'Mock Provider'

  async edit(request: EditRequest, onProgress: (progress: number) => void): Promise<EditResult> {
    onProgress(10)
    await delay(500)
    onProgress(50)
    await delay(1000)
    onProgress(80)

    try {
      await copyToOutput(request.sourceImagePath, request.outputPath)
      onProgress(100)
      return { success: true, outputPath: request.outputPath }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error'
      return { success: false, outputPath: request.outputPath, error: message }
    }
  }
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
