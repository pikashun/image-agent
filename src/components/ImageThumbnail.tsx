import { X, ImageIcon } from 'lucide-react'
import type { ImageItem } from '@/types'
import { Button } from '@/components/ui/button'
import { cn } from '@/utils/cn'

interface ImageThumbnailProps {
  image: ImageItem
  onRemove: (id: string) => void
  className?: string
}

export function ImageThumbnail({ image, onRemove, className }: ImageThumbnailProps) {
  return (
    <div
      className={cn(
        'group relative aspect-square overflow-hidden rounded-md border bg-muted',
        className
      )}
    >
      {image.thumbnail ? (
        <img src={image.thumbnail} alt={image.name} className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full w-full items-center justify-center">
          <ImageIcon className="h-8 w-8 text-muted-foreground" />
        </div>
      )}
      <div className="absolute inset-x-0 bottom-0 truncate bg-black/60 px-1 py-0.5 text-[10px] text-white">
        {image.name}
      </div>
      <Button
        variant="destructive"
        size="icon"
        className="absolute right-1 top-1 h-6 w-6 opacity-0 transition-opacity group-hover:opacity-100"
        onClick={() => onRemove(image.id)}
      >
        <X className="h-3 w-3" />
      </Button>
    </div>
  )
}
