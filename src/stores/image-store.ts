import { create } from 'zustand'
import type { ImageItem } from '@/types'

interface ImageStore {
  referenceImages: ImageItem[]
  sourceImages: ImageItem[]
  setReferenceImages: (images: ImageItem[]) => void
  setSourceImages: (images: ImageItem[]) => void
  addReferenceImages: (images: ImageItem[]) => void
  addSourceImages: (images: ImageItem[]) => void
  removeReferenceImage: (id: string) => void
  removeSourceImage: (id: string) => void
}

export const useImageStore = create<ImageStore>((set) => ({
  referenceImages: [],
  sourceImages: [],
  setReferenceImages: (images) => set({ referenceImages: images }),
  setSourceImages: (images) => set({ sourceImages: images }),
  addReferenceImages: (images) =>
    set((state) => ({ referenceImages: [...state.referenceImages, ...images] })),
  addSourceImages: (images) =>
    set((state) => ({ sourceImages: [...state.sourceImages, ...images] })),
  removeReferenceImage: (id) =>
    set((state) => ({
      referenceImages: state.referenceImages.filter((img) => img.id !== id)
    })),
  removeSourceImage: (id) =>
    set((state) => ({
      sourceImages: state.sourceImages.filter((img) => img.id !== id)
    }))
}))
