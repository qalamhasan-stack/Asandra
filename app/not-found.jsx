export const metadata = { title: 'Page not found | AsandraMD' };

export default function NotFound() {
  return (
    <main style={{ minHeight: '70vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20, padding: 40, textAlign: 'center' }}>
      <h1 style={{ fontFamily: "'Financier Display','Newsreader',Georgia,serif", fontWeight: 300, fontSize: 'clamp(34px,4.4vw,64px)', margin: 0, color: '#0A2540' }}>Page not found</h1>
      <a href={(process.env.NEXT_PUBLIC_BASE_PATH || '') + '/'} style={{ fontFamily: "'Soehne','Hanken Grotesk',system-ui,sans-serif", fontSize: 14, letterSpacing: '.04em', borderBottom: '1px solid #8FBFA3', paddingBottom: 6 }}>Back to the home page →</a>
    </main>
  );
}
