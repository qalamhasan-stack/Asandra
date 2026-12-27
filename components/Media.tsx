// Server component. Only the URLs a page actually uses are sent to the browser.
import type { ImgHTMLAttributes } from 'react'
import manifest from '@/content/media.generated.json'

type Renditions = Record<string, string>
type Asset = {
  src: string
  width?: number
  height?: number
  avif?: Renditions
  webp?: Renditions
}
const files: Record<string, Asset> = manifest
const base = process.env.NEXT_PUBLIC_BASE_PATH || ''

export function mediaURL(path: string) {
  return base + files[path].src
}

function candidates(set: Renditions = {}) {
  return Object.entries(set)
    .map(([width, url]) => base + url + ' ' + width + 'w')
    .join(', ')
}

type PhotoProps = ImgHTMLAttributes<HTMLImageElement> & {
  src: string
  mobileSrc?: string
  alt: string
  sizes: string
}
const narrow = '(width <= 760px)'
export function Photo({ src, mobileSrc, sizes, alt, loading = 'lazy', ...props }: PhotoProps) {
  const asset = files[src]
  const mobile = mobileSrc && files[mobileSrc]
  return (
    <picture>
      {mobile && (
        <>
          <source media={narrow} type="image/avif" srcSet={candidates(mobile.avif)} sizes={sizes} />
          <source media={narrow} type="image/webp" srcSet={candidates(mobile.webp)} sizes={sizes} />
        </>
      )}
      <source type="image/avif" srcSet={candidates(asset.avif)} sizes={sizes} />
      <img
        src={mediaURL(src)}
        srcSet={candidates(asset.webp)}
        sizes={sizes}
        width={asset.width}
        height={asset.height}
        loading={loading}
        decoding={loading === 'eager' ? 'sync' : 'async'}
        alt={alt}
        {...props}
      />
    </picture>
  )
}

const portrait = '/banners/portrait.webp'
// A wide image covers a taller viewport by its height, even on a narrow phone.
const coverSize = '(orientation: portrait) 170vh, max(100vw, 235vh)'
export function PortraitPreload() {
  return (
    <link
      rel="preload"
      as="image"
      type="image/avif"
      fetchPriority="high"
      imageSrcSet={candidates(files[portrait].avif)}
      imageSizes={coverSize}
    />
  )
}
export function Portrait() {
  return (
    <Photo
      className="portrait"
      src={portrait}
      sizes={coverSize}
      alt="Dr. Christopher Asandra in sunlight on a terrace"
      loading="eager"
      fetchPriority="high"
    />
  )
}
