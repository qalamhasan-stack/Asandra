/** @type {import('next').NextConfig} */
// When the site is served from a sub-folder (GitHub Pages project sites:
// https://USER.github.io/REPO/), NEXT_PUBLIC_BASE_PATH is "/REPO".
// The GitHub workflow sets it automatically. Leave it unset for a root domain.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

const nextConfig = {
  // Every page is pre-rendered to plain HTML in ./out at build time.
  output: 'export',
  basePath: basePath || undefined,
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default nextConfig;
