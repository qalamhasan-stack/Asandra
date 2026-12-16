/** @type {import('next').NextConfig} */
const nextConfig = {
  // Every page is pre-rendered to plain HTML in ./out at build time.
  // Remove this line if you later add API routes or server features.
  output: 'export',
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default nextConfig;
