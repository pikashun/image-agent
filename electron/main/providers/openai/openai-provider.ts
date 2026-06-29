import type { ImageProvider } from '../types'
import type { EditRequest, EditResult } from '../../../src/types'

/** Placeholder - OpenAI Image API integration pending */
export class OpenAIProvider implements ImageProvider {
  readonly id = 'openai'
  readonly name = 'OpenAI'

  async edit(_request: EditRequest, _onProgress: (progress: number) => void): Promise<EditResult> {
    return {
      success: false,
      outputPath: _request.outputPath,
      error: 'OpenAI provider not implemented yet'
    }
  }
}
