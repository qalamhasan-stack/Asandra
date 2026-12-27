# AsandraMD

A Next.js website with 52 routes, a searchable Journal, video library, and a reversible, scroll-controlled treatment sequence. The [GitHub Pages preview](https://qalamhasan-stack.github.io/Asandra/) runs under the repository subpath.

## Development

Use Node.js 24 and npm. From a fresh checkout run `npm ci` and then `npm run dev`. The startup step creates the responsive media catalog. Only the first run needs to encode every image.

| Command | Result |
| --- | --- |
| `npm run build` | Production Next.js build with a server-side consultation route |
| `npm run start` | Serve the production build |
| `npm run build:pages` | Static export in `out/` with the `/Asandra` prefix and a `.nojekyll` marker |
| `npm run build:static` | Static export for a root domain |
| `npm run media` | Regenerate missing or changed image sizes and the media catalog |

The `main` branch holds source files. The `gh-pages` branch holds the complete contents of `out/` from the Pages build. A Pages release replaces that branch's file tree with the verified export. Git history remains available. Static builds offer phone contact and do not send or store form data. For online requests, deploy the Next.js server with the [consultation delivery settings](app/request/README.md). Static export is selected automatically in a Cloudflare Pages build.

## Button size and motion

Native `<button>` elements and controls with `role="button"` use the header's square-cornered 225 × 40 px size, uppercase label, hover fill, keyboard focus, press scale and ripple. Use `className="button"` for links styled as actions. The existing `pill` and `text-link` variants share the same dimensions. Groups can narrow together to fit a small screen. Use `data-icon-button=""` on icon-only buttons for a 40 × 40 px square and supply an accessible name. For a custom control, put `data-button` on its visible surface and keep its native keyboard behavior.

The styles live in `app/buttons.css`. Reserve `::before` for the fill and use `--button-fill` to adjust contrast on a colored surface. `components/ButtonMotion.tsx` handles ripples through one set of document listeners, including controls added after navigation. Reduced motion keeps the color feedback without the sweep, scale or ripple.

## Media and caching

- `media/banners` holds 68 AI-generated editorial images. These include separate desktop and mobile compositions for Dr. Asandra and the three lifestyle scenes. The portraits and clinic views use project references. Low viewpoints, high angles and reflections frame the subjects throughout the site. Review likenesses and locations before publishing. The lifestyle scenes illustrate personal goals and do not document patient outcomes. `media/photos` and `media/art` retain the earlier source material outside the published site.
- `media/covers` holds 13 wide cover images. Each playable recording has a high-resolution AI interpretation of an extracted frame from the matching original in `media/video`. The covers change the camera angle and simplify the background. Ali’s card uses an editorial image from the existing still because there is no source recording. The 12 original videos play unchanged.
- The homepage opens with the terrace portrait and moves into the treatment room from the original practice film. The women’s, men’s and longevity shots use silent Kling 2.5 footage created in Magnific from the site’s editorial stills. Only the trimmed PNG and WebP derivatives are used for scrolling. The source clips and earlier portrait loops in `media/motion` remain outside the published site.
- `media/brand` holds Inter with its license, the new navy background, and wordmarks traced from the brand guide. The single variable Inter file is self-hosted through Next.js.
- `scripts/prepare-media.mjs` generates AVIF and WebP sizes with Sharp. Only generated assets are served. The originals, generated catalog and published derivatives are kept separate. To replace a picture, replace its master, run `npm run media` and rebuild. The content and encoding settings determine the new URL.
- Banners and video covers use 2.35:1 framing. Set the vertical focus in `content/photo-focus.json` by source filename without the extension. Zero anchors the top, 100 anchors the bottom and the default is 50. Videos retain their original proportions during playback. Portrait stories open in a tall player.
- The shared `--type-scale` in `app/globals.css` applies the 15% reduction to fixed and fluid font sizes. Leave inherited sizes unscaled to avoid applying it twice.
- The Next.js server and the static `_headers` configuration use one-year immutable caching for fingerprinted media. GitHub Pages controls its own HTTP cache lifetime. Films and interviews have fast-start metadata and use on-demand playback. No consultation data is cached.
- The opening portrait has priority. The film strip follows scroll position, including on reverse. The five chapter controls jump to the doctor, the visit, women, men and longevity. Drag the line or use its arrow keys for finer movement. Short screens and reduced motion show the sections in reading order.
- The 364-frame sequence is ready to serve from `public/sequence`. The website loads groups of four frames at either phone or desktop resolution, with a PNG still per shot as fallback. The player in `components/sequence.ts` decodes a moving window around the current frame. Timing and masks are independent of elapsed time.
- To edit the shots, install FFmpeg, change the inputs in `scripts/prepare-sequence.mjs`, then run `node scripts/prepare-sequence.mjs` from the project root. This writes full-resolution frames to the ignored `Homepage PNG sequence/` directory and generates the web assets and `content/sequence.json`. Review any obsolete files in `public/sequence` when replacing clips. Routine builds use the checked-in web assets.
- The six photographs in How it works follow the reading position of the timeline. Keyboard users can pause the moving press logos using the first motion control on the homepage.

## Content

The six menu chapters and footer groups are in `components/navigation.ts`. The full-screen menu switches from desktop previews to mobile accordions at 980px. The opening sequence uses `components/Experience.tsx` and `components/sequence.ts`. `components/HomeMotion.tsx` handles the editorial sections below it. The editorial pages render from `content/pages.json`. Keep `content/search.json` in sync when editing titles and FAQs. The migration script is a one-time importer and overwrites the editorial catalog if run manually.

The previous site included pending reviews, planned article labels, items awaiting medical review and a patient count marked for confirmation. These remain in the copy. Andy and Joe have editorial images of their locations' desks because reference headshots were unavailable. Ali's story has a still cover without a play control because the original site supplied no recording. Footer policy labels remain text pending destinations.

## Verification

- `npm run typecheck` checks TypeScript.
- `npm run audit:content` after a standard build compares rendered content, citations, incoming links and anchors against [the original site](https://asandramd-website.pages.dev/) or saved HTML in `scratch/original`. Use `node scripts/audit-content.mjs out` for a static build.
- `npm run test:browser -- http://127.0.0.1:3000` checks the running production server in installed Google Chrome at four viewport sizes. It covers forward and reverse scrolling, video playback, menus, search, form validation and reduced motion.
- `node scripts/check-treatment.mjs http://127.0.0.1:3000/` compares 24 desktop and phone frames in both directions, checks the aspect ratio and exercises dragging, keyboard controls and the static reduced-motion layout.
- `npm run test:pages` after a Pages build serves the local export under its subpath and checks each page, image candidates, links, rendering, and the absence of automatic film or interview downloads.
