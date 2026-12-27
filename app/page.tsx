import PracticeHome from '@/components/v3/PracticeHome'
import { mediaURL, Photo, Portrait, PortraitPreload } from '@/components/Media'
import Experience from '@/components/Experience'
import Editorial from '@/components/Editorial'
import './experience.css'
import './home.css'

export default function Home() {
  if (process.env.ASANDRA_VERSION !== '2') return <PracticeHome />
  return (
    <main id="main">
      <PortraitPreload />
      <Experience
        practice={<Editorial slug="index" />}
        filmURL={mediaURL('/assets/video/film.mp4')}
        filmCover={<Photo src="/covers/film.webp" alt="" sizes="100px" />}
      >
        <Portrait />
      </Experience>
    </main>
  )
}
