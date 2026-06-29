import type { ImageProvider } from '../types'
import type { EditRequest, EditResult } from '../../../src/types'

/** Placeholder - Gemini Image integration pending */
export class GeminiProvider implements ImageProvider {
  readonly id = 'gemini'
  readonly name = 'Gemini'

  async edit(_request: EditRequest, _onProgress: (progress: number) => void): Promise<EditResult> {
    return {
      success: false,
      outputPath: _request.outputPath,
      error: 'Gemini provider not implemented yet'
    }
  }
}
