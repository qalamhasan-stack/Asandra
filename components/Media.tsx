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
  poster?: string
  focus?: number
}
const files: Record<string, Asset> = manifest
const base = process.env.NEXT_PUBLIC_BASE_PATH || ''

export function mediaURL(path: string) {
  return base + files[path].src
}
export function posterURL(path: string) {
  return base + (files[path].poster || files[path].src)
}

function candidates(set: Renditions = {}) {
  return Object.entries(set)
    .map(([width, url]) => base + url + ' ' + width + 'w')
    .join(', ')
}

type PhotoProps = ImgHTMLAttributes<HTMLImageElement> & { src: string; alt: string; sizes: string }
export function Photo({ src, sizes, alt, loading = 'lazy', ...props }: PhotoProps) {
  const asset = files[src]
  return (
    <picture>
      <source type="image/avif" srcSet={candidates(asset.avif)} sizes={sizes} />
      <img
        src={mediaURL(src)}
        srcSet={candidates(asset.webp)}
        sizes={sizes}
        width={asset.width}
        height={asset.height}
        style={asset.focus === undefined ? undefined : { objectPosition: 'center ' + asset.focus + '%' }}
        loading={loading}
        decoding={loading === 'eager' ? 'sync' : 'async'}
        alt={alt}
        {...props}
      />
    </picture>
  )
}

const portrait = '/images/portrait-blue.png'
const portraitSize = '100vw'
export function PortraitPreload() {
  return (
    <link
      rel="preload"
      as="image"
      type="image/avif"
      fetchPriority="high"
      imageSrcSet={candidates(files[portrait].avif)}
      imageSizes={portraitSize}
    />
  )
}

export function Portrait() {
  return (
    <div className="intro-art" role="img" aria-label="Dr. Christopher Asandra in a white coat">
      <Photo
        className="portrait"
        src={portrait}
        sizes={portraitSize}
        alt=""
        loading="eager"
        fetchPriority="high"
      />
    </div>
  )
}
