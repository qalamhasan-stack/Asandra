import { mediaURL, Photo, Portrait, PortraitPreload } from '@/components/Media'
import Experience from '@/components/Experience'
import Editorial from '@/components/Editorial'
import HomeMotion from '@/components/HomeMotion'
import './experience.css'
import './home.css'

export default function Home() {
  return (
    <main id="main">
      <PortraitPreload />
      <Experience
        filmURL={mediaURL('/assets/video/film.mp4')}
        filmCover={<Photo src="/covers/film.webp" alt="" sizes="100px" />}
      >
        <Portrait />
      </Experience>
      <HomeMotion>
        <Editorial slug="index" />
      </HomeMotion>
    </main>
  )
}
