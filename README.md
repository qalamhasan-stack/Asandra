# AsandraMD

Three standalone presentation sites share one GitHub Pages project. Each has 52 routes and its own navigation, media, and JavaScript.

| Preview | Direction | Built from |
| --- | --- | --- |
| [Version 1](https://qalamhasan-stack.github.io/Asandra/v1/) | Original site | `3f22ba0`, matched to `Version one.zip` |
| [Version 2](https://qalamhasan-stack.github.io/Asandra/v2/) | Full-screen cinematic scroll | `ed76982`, the last published film |
| [Version 3](https://qalamhasan-stack.github.io/Asandra/v3/) | Full-screen background film, direct navigation and on-demand interviews | Current source |

Version 3 is the default for local development. Its homepage, menus, practice locations and styling live in `components/v3`. Existing unversioned links redirect to the corresponding Version 2 page and retain the query and fragment.

## Version 3 motion and navigation

On a direct homepage visit, the white SVG wordmark appears over the supplied presentation gradient, then settles into the center of the header. Select the logo at the top of the homepage to replay it. Scrolling, tapping, or using the keyboard dismisses the opening. Deep links and reduced-motion settings bypass it. The content remains visible when a browser does not support scroll timelines.

The homepage film stays in view for the first part of the scroll. Scrolling back reverses the framing and moving a mouse changes the viewpoint slightly. Neither affects playback time. Reduced motion and short windows use normal scrolling. Run `node scripts/check-practice-motion.mjs <homepage-url>` to verify pointer movement, reversal and the keyboard shortcut to treatments.

Across Version 3, `components/v3/scroll.css` uses the browser’s scroll position for the header progress line, photo framing, section entrances and quotation rules. Browsers without CSS scroll timelines use `scrollFallback.ts` for the photos, headings and progress line. Reduced motion disables both paths. No animation controls the scroll position or the original video’s playback. Run `node scripts/check-site-scroll.mjs <version-3-url> --all` to check all 52 pages on desktop and phone.

The Menu button opens a full-screen dialog on every page. Keyboard focus and pointer hover change the preview photograph on larger screens. Women, Men and Longevity link directly to each overview. Use the plus beside a section to reveal its services. Treatments and How it works are separate shortcuts. The consultation action stays in the header. The motion and menu styles are in `components/v3/signature.css`. The background source is `media/brand/signature.jpg`.

## Development

Use Node.js 24 and npm. From a fresh checkout run `npm ci` and then `npm run dev`. The startup step creates the responsive media catalog. Only the first run needs to encode every image.

| Command | Result |
| --- | --- |
| `npm run build` | Production Next.js build with a server-side consultation route |
| `npm run start` | Serve the production build |
| `npm run build:pages` | Build all three exports in `out/` from a full Git checkout |
| `npm run build:v3` | Rebuild Version 3 and reuse the two previously built exports |
| `npm run build:static` | Standalone Version 3 static export for a root domain |
| `npm run media` | Regenerate missing or changed image sizes and the media catalog |

Run the Pages build from a full clone so Git can read the two pinned commits. `scripts/build-prior-versions.mjs` builds their sources separately in `scratch/editions` and leaves the original ZIP alone. `scripts/assemble-editions.mjs` combines the sites, omits unused film frames in Version 3, and creates the legacy redirects. The old `v2` tag predates the final film edit.

The `main` branch holds source files. The `gh-pages` branch holds the complete contents of `out/` from the Pages build. A Pages release replaces that branch's file tree with the verified export. Git history remains available. Static builds offer phone contact and do not send or store form data. For online requests, deploy the Next.js server with the [consultation delivery settings](app/request/README.md). Static export is selected automatically in a Cloudflare Pages build.

## Button size and motion

The Version 3 header and homepage have dedicated controls in `components/v3/practice.css`. In the cinematic layout, native `<button>` elements and controls with `role="button"` use the header's square-cornered 225 × 40 px size, uppercase label, hover fill, keyboard focus, press scale and ripple. Use `className="button"` for links styled as actions. The existing `pill` and `text-link` variants share the same dimensions. Groups can narrow together to fit a small screen. Use `data-icon-button=""` on icon-only buttons for a 40 × 40 px square and supply an accessible name. For a custom control, put `data-button` on its visible surface and keep its native keyboard behavior.

The shared styles live in `app/buttons.css`. Reserve `::before` for the fill and use `--button-fill` to adjust contrast on a colored surface. `components/ButtonMotion.tsx` handles ripples through one set of document listeners, including controls added after navigation. Reduced motion keeps the color feedback without the sweep, scale or ripple.

## Version 3 background video

The homepage background and “Watch the film” player both use the original 3:12 film, `media/video/film.mp4` (1280 × 720, 29.97 fps). The background is muted and fills the viewport. On narrow screens, `Film.tsx` adjusts the visible crop to follow the speakers. The dialog shows the entire frame and plays the original audio.

- `npm run media` copies the original MP4 unchanged into `public/media/video`. Only the stills from `media/hero` are published. The previous 25-second edit and `scripts/prepare-hero.mjs` remain available in the source for reference.
- Playback pauses when the page is hidden, offscreen, or behind a dialog. Reduced motion and data saver start with a still and a play button.
- In production on HTTPS or localhost, `public/hero-cache.js` streams and caches the fingerprinted practice film for both players. It retires obsolete background edits, supports byte ranges and leaves other videos to the browser. If the cache is unavailable, playback uses normal HTTP. Storage is subject to browser quotas and eviction.

## Media and caching

- Version 3 uses 71 alternate photographs in `media/v3`. Each WebP shares its group and basename with an existing asset. The two film posters have independent horizontal and vertical compositions. The film itself remains unchanged. The portraits, locations and lifestyle scenes are AI reconstructions for design review. Confirm likenesses and details with the practice before using them as factual representations. The covers use 11 original recordings and the existing still for Ali. Descriptions of changed scenes are in `content/v3-photo-alts.json`.
- `media/banners` holds 68 AI-generated editorial images. These include separate desktop and mobile compositions for Dr. Asandra and the three lifestyle scenes. The portraits and clinic views use project references. Low viewpoints, high angles and reflections frame the subjects throughout the site. Review likenesses and locations before publishing. The lifestyle scenes illustrate personal goals and do not document patient outcomes.
- `media/covers` holds 13 wide cover images. Each playable recording has a high-resolution AI interpretation of an extracted frame from the matching original in `media/video`. The covers change the camera angle and simplify the background. Ali’s card uses an editorial image from the existing still because there is no source recording. The 12 original videos play unchanged.
- The camera pulls back from Dr. Asandra’s portrait to reveal a framed print in an illustrated consultation room rendered in Blender. It travels through a desk lens into the coastal footage. Two silent Kling 2.5 shots created in Magnific connect the cliff, running path and beach using matched endpoints. The master clips in `media/motion` stay outside the published site. The room and lifestyle scenes are illustrative.
- `media/brand` holds Inter with its license, the new navy background, and wordmarks traced from the brand guide. The single variable Inter file is self-hosted through Next.js.
- `scripts/prepare-media.mjs` generates AVIF and WebP sizes with Sharp. Only generated assets are served. The originals, generated catalog and published derivatives are kept separate. To replace a picture, replace its master, run `npm run media` and rebuild. The content and encoding settings determine the new URL.
- Banners and video covers use 2.35:1 framing. Set the vertical focus in `content/photo-focus.json` by source filename without the extension. Zero anchors the top, 100 anchors the bottom and the default is 50. Videos retain their original proportions during playback. Portrait stories open in a tall player.
- The shared `--type-scale` in `app/globals.css` applies the 15% reduction to fixed and fluid font sizes. Leave inherited sizes unscaled to avoid applying it twice.
- The Next.js server and the static `_headers` configuration use one-year immutable caching for fingerprinted media. GitHub Pages controls its own HTTP cache lifetime. Films and interviews have fast-start metadata and use on-demand playback. No consultation data is cached.
- The Version 2 opening portrait has priority. The cinematic homepage shares one native scroll timeline. Twelve chapters include 21 reading stops, from the doctor and the coast to the studio, care process, reviews, Journal, offices and consultation. The controls sit over the full viewport. Visitors can use the chapter index, arrows or scrubber. Interviews and articles open in collections with their own links. Reduced motion and very small windows use stills with all steps, reviews and locations in reading order.
- The Version 2 homepage has 897 distinct positions. Frame 400 is both the last beach shot and the image on the studio wall. A single canvas draws responsive 752 × 320 or 1504 × 640 WebP sheets from `public/journey`. Lightweight previews sample every eighth frame. The player keeps nearby sheets and releases distant ones. At each reading stop the camera resolves to a separate WebP in `public/focus` at up to 3760 × 1600 for the studio and gallery, or the source 2200 × 936 for the coast. CSS crops the frame around the subject without stretching it. Routine builds use the checked-in assets and `content/journey.json`, `content/studio.json` and `content/details.json`.

## Rebuilding the camera sequence

Run these commands from the project root after changing the source materials. The render uses Blender 5.2 with Cycles and Metal on macOS. The first step requires FFmpeg.

```sh
node scripts/prepare-sequence.mjs
blender --background --factory-startup --python scripts/render-gallery.py -- 0:132 1504 18
node scripts/prepare-sequence.mjs --edit
node scripts/pack-journey.mjs scratch/journey-edit.json
blender --background --factory-startup --python scripts/render-studio.py -- 0:496 1504 10
node scripts/prepare-studio.mjs
blender --background --factory-startup --python scripts/render-gallery.py -- 0,72 3760 16
blender --background --factory-startup --python scripts/render-studio.py -- 56,96,128,152,176,200,224,248,280,296,312,344,392,416,440,496 3760 16
node scripts/pack-details.mjs
```

The lens uses the opening 43 frames of the clifftop footage. The edit weights both elapsed time and changes in luminance, includes each shared endpoint once and writes the selected masters to the ignored `Homepage PNG sequence/journey/` folder. The second render traces a spline through an illustrative practice with props from the local Python modules. Its first image comes from the last frame of the previous edit. The web encoder fingerprints the resulting sheets and posters. Review obsolete files in `public/journey` and `public/focus` before publishing a new edit.

## Content

The six menu chapters and footer groups are in `components/navigation.ts`. In Version 2, the full-screen menu switches from desktop previews to mobile accordions at 980px. The cinematic homepage uses `components/Experience.tsx` and `components/sequence.ts`. `components/HomeMotion.tsx` presents the practice chapters and collections on the same stage. The editorial pages render from `content/pages.json`. Keep `content/search.json` in sync when editing titles and FAQs. The migration script is a one-time importer and overwrites the editorial catalog if run manually.

The previous site included pending reviews, planned article labels, items awaiting medical review and a patient count marked for confirmation. These remain in the copy. Andy and Joe have editorial images of their locations' desks because reference headshots were unavailable. Ali's story has a still cover without a play control because the original site supplied no recording. Version 3 links to office hours and directions in the footer.

## Verification

- `npm run typecheck` checks TypeScript.
- `npm run test:hero -- http://127.0.0.1:3000/ --cache` checks desktop and phone framing, playback controls, pauses, reduced motion, and offline video byte ranges on the production build. Omit `--cache` for development.
- `npm run test:pages` after a Pages build validates all 156 routes, local links, image candidates, and anchors, then checks the three homepages, consultation pages, Journal and biography in desktop and phone Chrome.
- `npm run test:practice -- http://127.0.0.1:3000/` checks Version 3 logo replay, menu navigation, film playback, treatments, reviews, phone links and reduced motion. The published Version 3 URL also works.

For the older cinematic checks, use `ASANDRA_VERSION=2 npm run build` and start the server.

- `npm run audit:content` after a cinematic build compares rendered content, citations, incoming links and anchors against [the original site](https://asandramd-website.pages.dev/) or saved HTML in `scratch/original`. Use `node scripts/audit-content.mjs out/v2` for a Pages build.
- `npm run test:browser -- http://127.0.0.1:3000` checks the running production server in installed Google Chrome at four viewport sizes. It covers forward and reverse scrolling, video playback, menus, search, form validation and reduced motion.
- `node scripts/check-treatment.mjs http://127.0.0.1:3000/` compares the pixels at 63 scroll positions on desktop and phone in both directions, checks the aspect ratio and exercises dragging, keyboard controls and the static reduced-motion layout.
