import type { ImageProvider } from '../types'
import type { EditRequest, EditResult } from '../../../src/types'

/** Placeholder - FLUX integration pending */
export class FluxProvider implements ImageProvider {
  readonly id = 'flux'
  readonly name = 'FLUX'

  async edit(_request: EditRequest, _onProgress: (progress: number) => void): Promise<EditResult> {
    return {
      success: false,
      outputPath: _request.outputPath,
      error: 'FLUX provider not implemented yet'
    }
  }
}
