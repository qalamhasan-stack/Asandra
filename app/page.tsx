import { mediaURL, Photo, Portrait, PortraitPreload } from '@/components/Media'
import Experience from '@/components/Experience'
import Editorial from '@/components/Editorial'
import HomeMotion from '@/components/HomeMotion'
import './experience.css'
import './home.css'

const stories = [
  ['f214', 'care-pulse', 'care-breathe'],
  ['f238', 'care-lab', 'care-stride'],
  ['f222', 'care-plan', 'care-distance'],
]

export default function Home() {
  return (
    <main id="main">
      <PortraitPreload />
      <Experience
        filmURL={mediaURL('/assets/video/film.mp4')}
        filmCover={<Photo src="/covers/film.webp" alt="" sizes="100px" />}
        stories={stories.map((story) =>
          story.map((name, beat) => (
            <Photo
              key={name}
              src={`/banners/${name}.webp`}
              mobileSrc={beat === 2 ? `/banners/${name}-center.webp` : undefined}
              alt=""
              sizes="100vw"
              fetchPriority="low"
            />
          )),
        )}
      >
        <Portrait />
      </Experience>
      <HomeMotion>
        <Editorial slug="index" />
      </HomeMotion>
    </main>
  )
}
