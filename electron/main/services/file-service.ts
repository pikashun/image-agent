import { readFile, copyFile, mkdir } from 'fs/promises'
import { existsSync } from 'fs'
import { dirname, join, extname, basename } from 'path'
import { app } from 'electron'
import type { ImageCollectionType, ImageItem } from '../../../src/types'

const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.bmp'])

export function getOutputDir(): string {
  if (!app.isPackaged) {
    return join(process.cwd(), 'output')
  }
  return join(app.getPath('userData'), 'output')
}

export function isImageFile(filePath: string): boolean {
  return IMAGE_EXTENSIONS.has(extname(filePath).toLowerCase())
}

export async function ensureOutputDir(): Promise<string> {
  const outputDir = getOutputDir()
  if (!existsSync(outputDir)) {
    await mkdir(outputDir, { recursive: true })
  }
  return outputDir
}

export function getOutputPath(sourcePath: string): string {
  const outputDir = getOutputDir()
  return join(outputDir, basename(sourcePath))
}

export async function createImageItem(filePath: string): Promise<ImageItem> {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
  const name = basename(filePath)
  let thumbnail: string | undefined

  try {
    const buffer = await readFile(filePath)
    const base64 = buffer.toString('base64')
    const ext = extname(filePath).toLowerCase()
    const mime = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg'
    thumbnail = `data:${mime};base64,${base64}`
  } catch {
    thumbnail = undefined
  }

  return { id, name, path: filePath, thumbnail }
}

export async function copyToOutput(sourcePath: string, outputPath: string): Promise<void> {
  const dir = dirname(outputPath)
  if (!existsSync(dir)) {
    await mkdir(dir, { recursive: true })
  }
  await copyFile(sourcePath, outputPath)
}

export type ImageCollectionStore = Record<ImageCollectionType, ImageItem[]>

export function createEmptyCollections(): ImageCollectionStore {
  return { reference: [], source: [] }
}
