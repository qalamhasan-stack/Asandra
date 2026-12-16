import { notFound } from 'next/navigation';
import { allSlugs, getPage } from '../../lib/pages';

// Only the pages listed in content/pages.json exist.
export const dynamicParams = false;

export function generateStaticParams() {
  return allSlugs().map((slug) => ({ slug: slug === 'index' ? [] : [slug] }));
}

function slugOf(params) {
  const parts = params.slug || [];
  if (parts.length > 1) return null;
  return parts[0] || 'index';
}

export async function generateMetadata({ params }) {
  const slug = slugOf(await params);
  const page = slug && getPage(slug);
  return page ? { title: page.title } : {};
}

export default async function Page({ params }) {
  const slug = slugOf(await params);
  const page = slug && getPage(slug);
  if (!page) notFound();
  return (
    <div
      style={{ display: 'contents' }}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: page.html }}
    />
  );
}
