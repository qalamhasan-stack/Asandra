import Script from 'next/script';

const base = process.env.NEXT_PUBLIC_BASE_PATH || '';
// Changes on every build, so browsers never keep an old stylesheet or script after a deploy.
const ver = Date.now().toString(36);

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: 'AsandraMD',
  // The site is a prototype awaiting approval. Remove this block at launch.
  robots: { index: false, follow: false },
};

export const viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        {/* Fallback faces, used only if the licensed fonts in /assets/fonts fail to load */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,300;1,6..72,300&family=Hanken+Grotesk:wght@300;400;500&display=swap"
        />
        <link rel="stylesheet" href={`${base}/assets/site.css?v=${ver}`} />
      </head>
      <body suppressHydrationWarning>
        {children}
        {/* Menu, animations, video players, journal search and the request form */}
        <Script src={`${base}/assets/site.js?v=${ver}`} strategy="afterInteractive" />
      </body>
    </html>
  );
}
