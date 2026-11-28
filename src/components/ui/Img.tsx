import { useState, type CSSProperties } from 'react'
import { imageSrcSet, imageUrl, media, type MediaKey } from '@/data/media'
import { cn } from '@/lib/cn'

type Props = {
  /** key from the media library */
  name: MediaKey
  className?: string
  imgClassName?: string
  sizes?: string
  priority?: boolean
  /** Fallback width for the src attribute */
  width?: number
  style?: CSSProperties
  alt?: string
}

/**
 * Responsive, lazy image. Fills its parent (object-cover); the parent sets
 * the aspect ratio so nothing shifts while loading.
 */
export function Img({ name, className, imgClassName, sizes = '100vw', priority, width = 1440, style, alt }: Props) {
  const m = media[name]
  const [loaded, setLoaded] = useState(false)
  return (
    <span className={cn('relative block h-full w-full overflow-hidden bg-bg-3', className)} style={style}>
      <img
        src={imageUrl(m.src, width)}
        srcSet={imageSrcSet(m.src)}
        sizes={sizes}
        alt={alt ?? m.alt}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding="async"
        draggable={false}
        onLoad={() => setLoaded(true)}
        ref={(el) => {
          // cached images may finish before React attaches onLoad
          if (el?.complete && el.naturalWidth > 0 && !loaded) setLoaded(true)
        }}
        className={cn(
          'h-full w-full object-cover transition-opacity duration-1000 ease-[var(--ease-out-expo)]',
          loaded ? 'opacity-100' : 'opacity-0',
          imgClassName,
        )}
        style={{ objectPosition: m.focus }}
      />
    </span>
  )
}
