# AsandraMD website (Next.js)

The approved prototype as a Next.js project: 52 pages, all images, logos, fonts and 12 videos.
Built and tested with Next.js 16.5, React 19 and Node 22 (Node 20.9 or newer is required).

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
```

## Build and deploy

```bash
npm run build      # writes the finished site to ./out
npm run start      # previews ./out locally
```

`next.config.mjs` uses `output: 'export'`, so the build is plain static files in `out/`.

| Host | How |
|---|---|
| Vercel | Import the repository or run `vercel`. No settings needed; it detects Next.js. |
| Cloudflare Pages | Build command `npm run build`, output directory `out`. Or upload the `out` folder directly. |
| Netlify | Build command `npm run build`, publish directory `out`. |
| Any static host | Upload the contents of `out/`. The host must serve `/women` from `women.html` (most do). |

To run it as a Node server instead (`next start`), delete the `output: 'export'` line in `next.config.mjs`.

## Where things are

| Path | What |
|---|---|
| `app/layout.jsx` | Page shell: fonts, stylesheet, site script, noindex setting |
| `app/[[...slug]]/page.jsx` | One route that renders every page (`/`, `/women`, `/journal`, `/video-summit` …) |
| `content/pages/*.html` | The markup of each page. Edit copy here. |
| `content/pages.json` | Page list and browser titles. Add a page here and add its `.html` file. |
| `public/assets/site.css` | All styles |
| `public/assets/site.js` | Menu, animations, video players, journal search, request form |
| `public/assets/video/` | 12 MP4 files, served as static files |
| `public/assets/img/`, `logos/`, `fonts/` | Photos, media logos, font files |

URLs are clean (`/women-menopause`, not `women-menopause.html`). Links between pages are ordinary `<a href>` links.

## Videos

All videos are H.264/AAC MP4 with fast-start, served from `public/assets/video/` with no external player or service.
Every file is under 25 MB, the per-file limit on Cloudflare Pages. The four long podcasts were re-encoded to fit.
The hero film plays on hover; browsers only allow sound after the visitor's first click.

## Before launch

- **Search engines are blocked.** Remove `robots` in `app/layout.jsx`, and the `X-Robots-Tag` lines in `vercel.json` and `public/_headers`.
- **Fonts are trial files** (Klim "Test" Financier Display and Söhne). Replace the five files in `public/assets/fonts/` with licensed web fonts, keeping the file names or updating the top of `site.css`.
- **The request form does not send anywhere yet.** It shows its confirmation in the browser only. Connect it to a form service or an API route.
- Set `NEXT_PUBLIC_SITE_URL` to the live address.
- Open content items are listed in "AsandraMD website - unfinished items.docx".
