import { FolderOpen, FileImage } from 'lucide-react'
import { useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { ImageThumbnail } from '@/components/ImageThumbnail'
import { useImageStore } from '@/stores/image-store'
import { useImageActions } from '@/hooks/use-actions'
import type { ImageCollectionType } from '@/types'

interface ImagePanelProps {
  collection: ImageCollectionType
  title: string
}

export function ImagePanel({ collection, title }: ImagePanelProps) {
  const images =
    collection === 'reference'
      ? useImageStore((s) => s.referenceImages)
      : useImageStore((s) => s.sourceImages)

  const { importFiles, importFolder, importPaths, removeImage } = useImageActions()

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      const files = Array.from(e.dataTransfer.files)
      const paths = files
        .map((f) => (f as File & { path?: string }).path)
        .filter((p): p is string => !!p)
      if (paths.length > 0) {
        void importPaths(collection, paths)
      }
    },
    [collection, importPaths]
  )

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }, [])

  return (
    <Card
      className="flex h-full flex-col"
      onDrop={handleDrop}
      onDragOver={handleDragOver}
    >
      <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle>{title}</CardTitle>
        <div className="flex gap-1">
          <Button variant="outline" size="sm" onClick={() => void importFiles(collection)}>
            <FileImage className="h-3 w-3" />
            文件
          </Button>
          <Button variant="outline" size="sm" onClick={() => void importFolder(collection)}>
            <FolderOpen className="h-3 w-3" />
            文件夹
          </Button>
        </div>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden">
        <ScrollArea className="h-full">
          {images.length === 0 ? (
            <div className="flex h-32 items-center justify-center text-sm text-muted-foreground">
              拖拽或点击导入图片
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {images.map((image) => (
                <ImageThumbnail
                  key={image.id}
                  image={image}
                  onRemove={(id) => void removeImage(collection, id)}
                />
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
