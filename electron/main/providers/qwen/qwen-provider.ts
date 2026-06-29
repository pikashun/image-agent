import type { ImageProvider } from '../types'
import type { EditRequest, EditResult } from '../../../src/types'

/** Placeholder - Qwen Image integration pending */
export class QwenProvider implements ImageProvider {
  readonly id = 'qwen'
  readonly name = 'Qwen'

  async edit(_request: EditRequest, _onProgress: (progress: number) => void): Promise<EditResult> {
    return {
      success: false,
      outputPath: _request.outputPath,
      error: 'Qwen provider not implemented yet'
    }
  }
}
