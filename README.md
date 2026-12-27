# AsandraMD

A Next.js website with 52 routes, a searchable Journal, video library, and a reversible 3D particle sequence. The [GitHub Pages preview](https://qalamhasan-stack.github.io/Asandra/) runs under the repository subpath.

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

- `media/banners` holds 65 AI-generated editorial images. These include separate desktop and mobile compositions for Dr. Asandra and the three treatment scenes. The portraits and clinic views use project references. Review likenesses and locations before publishing. The lifestyle scenes illustrate personal goals and do not document patient outcomes. `media/photos` and `media/art` retain the earlier source material outside the published site.
- `media/covers` holds 13 illustrated covers featuring Dr. Asandra. The interviews, keynote, patient accounts and homepage film use the 12 original recordings in `media/video`. The cover scenes are promotional artwork.
- The homepage uses still portraits on desktop and mobile. The earlier loops in `media/motion` are archived and excluded from the published site. If either portrait changes, update its outline in `components/portraitMatte.ts` and light path in `components/portraitScene.ts` together.
- `media/brand` holds Inter with its license, the new navy background, and wordmarks traced from the brand guide. The single variable Inter file is self-hosted through Next.js.
- `scripts/prepare-media.mjs` generates AVIF and WebP sizes with Sharp. Only generated assets are served. The originals, generated catalog and published derivatives are kept separate. To replace a picture, replace its master, run `npm run media` and rebuild. The content and encoding settings determine the new URL.
- Banners and video covers use 2.35:1 framing. Set the vertical focus in `content/photo-focus.json` by source filename without the extension. Zero anchors the top, 100 anchors the bottom and the default is 50. Videos retain their original proportions during playback. Portrait stories open in a tall player.
- The shared `--type-scale` in `app/globals.css` applies the 15% reduction to fixed and fluid font sizes. Leave inherited sizes unscaled to avoid applying it twice.
- The Next.js server and the static `_headers` configuration use one-year immutable caching for fingerprinted media. GitHub Pages controls its own HTTP cache lifetime. Films and interviews have fast-start metadata and use on-demand playback. No consultation data is cached.
- The photo stays in place as it fades into the care paths. Tabbing into the homepage reveals a text button that pauses the pointer light and ambient particle motion. Both particle renderers use the same silhouette to keep particles behind the doctor.
- The homepage prioritizes the portrait. Other photos load lazily, links do not download all their targets in advance, and the full-width particle wave runs only while its scene is visible. For reduced motion and short screens, the care paths are laid out vertically.
- In each care path, the 3D model resolves into a point portrait and then a photograph. `components/treatmentScene.ts` samples contours and highlights when each image loads. The GPU and Canvas fallback use the same coordinates. Keep desktop subjects near 73% of the frame width and mobile subjects centered when replacing these images.
- The renderer in `components/ParticleField.ts` assembles a ribbon, two hormone models and a double helix from the same points. The [estradiol](https://pubchem.ncbi.nlm.nih.gov/compound/5757) and [testosterone](https://pubchem.ncbi.nlm.nih.gov/compound/6013) illustrations use PubChem coordinates, omit hydrogen atoms and do not distinguish bond orders. The helix is symbolic. Browsers without WebGL use a Canvas 2D projection.

## Content

The six menu chapters and footer groups are in `components/navigation.ts`. The full-screen menu switches from desktop previews to mobile accordions at 980px. The homepage sequence lives in `components/Experience.tsx` and `components/HomeMotion.tsx`. The editorial pages render from `content/pages.json`. Keep `content/search.json` in sync when editing titles and FAQs. The migration script is a one-time importer and overwrites the editorial catalog if run manually.

The previous site included pending reviews, planned article labels, items awaiting medical review and a patient count marked for confirmation. These remain in the copy. Andy and Joe have editorial images of their locations' desks because reference headshots were unavailable. Ali's story has a still cover without a play control because the original site supplied no recording. Footer policy labels remain text pending destinations.

## Verification

- `npm run typecheck` checks TypeScript.
- `npm run audit:content` after a standard build compares rendered content, citations, incoming links and anchors against [the original site](https://asandramd-website.pages.dev/) or saved HTML in `scratch/original`. Use `node scripts/audit-content.mjs out` for a static build.
- `npm run test:browser -- http://127.0.0.1:3000` checks the running production server in installed Google Chrome at four viewport sizes. It covers forward and reverse scrolling, video playback, menus, search, form validation and reduced motion.
- `node scripts/check-particles.mjs http://127.0.0.1:3000/` checks the rim light, pause control, still portrait, occlusion and wave coverage in Chrome. It compares desktop and mobile frames before scrolling and after returning, with WebGL, Canvas 2D and reduced motion.
- `npm run test:pages` after a Pages build serves the local export under its subpath and checks each page, image candidates, links, rendering, and the absence of automatic film or interview downloads.
