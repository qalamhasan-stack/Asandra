import { mediaURL, Photo, Portrait, PortraitPreload } from '@/components/Media'
import Experience from '@/components/Experience'
import Editorial from '@/components/Editorial'
import HomeMotion from '@/components/HomeMotion'
import { BackgroundMotion } from '@/components/Particles'
import './experience.css'
import './home.css'

export default function Home() {
  return (
    <main id="main">
      <PortraitPreload />
      <BackgroundMotion>
        <Experience
          filmURL={mediaURL('/assets/video/film.mp4')}
          filmCover={<Photo src="/covers/film.webp" alt="" sizes="100px" />}
          stills={['care-breathe', 'care-stride', 'care-distance'].map((name) => (
            <Photo
              key={name}
              src={`/banners/${name}.webp`}
              mobileSrc={`/banners/${name}-center.webp`}
              alt=""
              sizes="100vw"
              fetchPriority="low"
            />
          ))}
        >
          <Portrait />
        </Experience>
        <HomeMotion>
          <Editorial slug="index" />
        </HomeMotion>
      </BackgroundMotion>
    </main>
  )
}
