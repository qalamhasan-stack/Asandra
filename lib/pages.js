import fs from 'node:fs';
import path from 'node:path';
import meta from '../content/pages.json';

const DIR = path.join(process.cwd(), 'content', 'pages');

/** All page slugs. "index" is the home page ("/"). */
export function allSlugs() {
  return Object.keys(meta);
}

/** Title and body markup for one page, or null if it does not exist. */
export function getPage(slug) {
  if (!Object.prototype.hasOwnProperty.call(meta, slug)) return null;
  const html = fs.readFileSync(path.join(DIR, `${slug}.html`), 'utf8');
  return { slug, title: meta[slug].title, html };
}
