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

const portrait = '/banners/portrait-blue.webp'
const mobilePortrait = '/banners/portrait-center.webp'
const portraitSize = '100vw'
export function PortraitPreload() {
  return [mobilePortrait, portrait].map((src) => (
    <link
      key={src}
      rel="preload"
      as="image"
      type="image/avif"
      media={src === mobilePortrait ? narrow : '(width > 760px)'}
      fetchPriority="high"
      imageSrcSet={candidates(files[src].avif)}
      imageSizes={portraitSize}
    />
  ))
}

export function Portrait() {
  return (
    <div className="intro-art" role="img" aria-label="Dr. Christopher Asandra in a white coat">
      <div className="portrait-frame">
        <div className="portrait-plate">
          <Photo
            className="portrait"
            src={portrait}
            mobileSrc={mobilePortrait}
            sizes={portraitSize}
            alt=""
            loading="eager"
            fetchPriority="high"
          />
          <video
            className="portrait-motion"
            data-wide={mediaURL('/motion/blue.mp4')}
            data-mobile={mediaURL('/motion/center.mp4')}
            aria-hidden="true"
            tabIndex={-1}
            muted
            loop
            playsInline
            disablePictureInPicture
            preload="none"
          />
          <span className="portrait-light" aria-hidden="true" />
        </div>
      </div>
    </div>
  )
}
