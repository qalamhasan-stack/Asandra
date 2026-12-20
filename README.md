# AsandraMD website, final version (Next.js)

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

## Deploy on GitHub Pages (automatic)

This project deploys itself. The workflow in `.github/workflows/deploy.yml` builds the site and publishes it on every push to `main`.

1. Create a new repository on GitHub (any name).
2. Push this folder to it:
   ```bash
   git init
   git add .
   git commit -m "AsandraMD website"
   git branch -M main
   git remote add origin https://github.com/USER/REPO.git
   git push -u origin main
   ```
   Use git for this. The GitHub web uploader will not take the video files.
3. In the repository: **Settings > Pages > Build and deployment > Source: GitHub Actions**.
4. Open the **Actions** tab. When "Deploy to GitHub Pages" turns green, the site is live at `https://USER.github.io/REPO/`.

Nothing needs configuring for the sub-folder address: the workflow passes it to the build, and all links, images and videos inside the pages are relative.

## Deploy on Cloudflare Pages

**Option A: connect the repository (recommended)**
1. Push this folder to a GitHub or GitLab repository.
2. In the Cloudflare dashboard: Workers & Pages > Create > Pages > Connect to Git, and pick the repository.
3. Framework preset: **Next.js (Static HTML Export)**. Build command: `npm run build`. Build output directory: `out`.
4. Add the environment variable `NODE_VERSION` = `22`.
5. Save and deploy. Every push redeploys.

**Option B: from your computer with Wrangler**
```bash
npm install
npm run build
npx wrangler pages deploy out --project-name asandramd-website
```
Wrangler opens a browser window to sign in the first time. `wrangler.toml` already points at `out`.

**Option C: drag and drop**
Workers & Pages > Create > Pages > Upload assets, then upload the ready-built `AsandraMD-cloudflare-nextjs-out.zip` (or the `out` folder after `npm run build`).

Notes: every file is under Cloudflare's 25 MB per-file limit. `public/_headers` is copied into `out` and keeps the site out of search engines until launch.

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

URLs are clean (`/women-menopause`, not `women-menopause.html`). Links between pages are ordinary relative `<a href>` links (`women-menopause`, `./` for home), so the site works on a root domain and in a sub-folder.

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
