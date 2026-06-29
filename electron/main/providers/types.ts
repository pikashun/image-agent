import type { EditRequest, EditResult } from '../../../src/types'

export interface ImageProvider {
  readonly id: string
  readonly name: string
  edit(request: EditRequest, onProgress: (progress: number) => void): Promise<EditResult>
}

export type { EditRequest, EditResult }
