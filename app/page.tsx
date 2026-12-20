import { Glass, mediaURL, Portrait, PortraitPreload } from '@/components/Media'
import Experience from '@/components/Experience'
import Editorial from '@/components/Editorial'
import './experience.css'

export default function Home() {
  return (
    <main id="main">
      <PortraitPreload />
      <Experience placeholder={<Glass />} filmURL={mediaURL('/assets/video/film.mp4')}>
        <Portrait />
      </Experience>
      <Editorial slug="index" />
    </main>
  )
}
