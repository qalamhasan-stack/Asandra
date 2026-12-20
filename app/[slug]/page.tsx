import Editorial, { pages } from '@/components/Editorial'
import { notFound } from 'next/navigation'

type Props = { params: Promise<{ slug: string }> }
export const dynamicParams = false

export function generateStaticParams() {
  return Object.keys(pages)
    .filter((slug) => slug !== 'index')
    .map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  return { title: pages[slug]?.title }
}

export default async function Page({ params }: Props) {
  const { slug } = await params
  if (!Object.hasOwn(pages, slug) || slug === 'index') notFound()
  return (
    <main id="main">
      <Editorial slug={slug} />
    </main>
  )
}
