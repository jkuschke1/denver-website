# Denver Protective Service website, version 2

Static HTML, CSS and JavaScript. No build step. Deploys to Vercel the same way as the Artista site.

## Pages

Each page lives in its own folder, so the address never needs `.html`:

| URL | File | Notes |
|---|---|---|
| `/` | `index.html` | Home: full-screen video hero, value line, 24/7 tap-to-call, Get a Free Quote, Need Fire Watch Now?, trust strip |
| `/roving-patrols/` | `roving-patrols/index.html` | Service page |
| `/fire-watch/` | `fire-watch/index.html` | Service page, includes Denver Fire Department rules with a link to the official page |
| `/on-site-security/` | `on-site-security/index.html` | Service page (On-Site Agents) |
| `/alarm-response/` | `alarm-response/index.html` | Service page (24/7 Alarm Response) |
| `/about/` | `about/index.html` | History, Lynn Kuschke (President), Jeffrey Kuschke (Operations Officer), credentials |
| `/quote/` | `quote/index.html` | Three-step lead screening form |
| `/brand-kit/` | `brand-kit/index.html` | Brand guidelines. Not linked anywhere, `noindex`, blocked in robots.txt |
| (any missing URL) | `404.html` | Custom not-found page |

All internal links end with a slash (`/about/`, `/quote/?service=fire-watch`). That is what lets the same files work on VS Code Live Server, `npx serve` and Vercel.

`vercel.json` turns on clean URLs and trailing slashes, and adds redirects: `/services` and `/industries` go to the home page sections, `/contact` goes to `/quote/`.

## Preview locally

Open the folder through a local server, not by double-clicking a file (links are root-relative):

- **VS Code Live Server**: right-click `index.html`, Open with Live Server. Every page and link works.
- **Or** run `npx serve .` in this folder.

## Before launch

1. **Quote form endpoint.** In `quote/index.html`, the form posts to `https://formspree.io/f/YOUR_FORM_ID`. Create a new Formspree form for Denver Protective Service (do not reuse the Artista endpoint), then replace `YOUR_FORM_ID`. Until then, the form shows "Online requests are not connected yet. Please call us 24/7 at 303-766-7233." The first real submission triggers a Formspree confirmation email.
2. **Domain.** Replace `https://YOUR-DOMAIN.com` in `sitemap.xml` and `robots.txt`. Once the domain is known, consider absolute `og:image` and canonical URLs, and submit the sitemap in Google Search Console.
3. **Photos.** Stock photos load from Unsplash's CDN (free Unsplash license). See `IMAGES.md`. Swap in real photos of your officers, vehicles and properties when you have them.

## License number

License No. 20021626-004-LIC appears in the home trust strip, the footer on every page, the About page, the Quote page and the closing contact card. Each one is wrapped in `<span data-license>`. To change it, search the project for `20021626-004-LIC` and replace each one.

## Hero video

The home hero plays your footage full screen behind the text. Two compressed loops are made from `videos/hero.mp4` (3840 x 2160, 60 s, 183 MB):

- `videos/hero-desktop.mp4` 1920 x 1080, 16 s seamless loop, 3.2 MB (screens 768px and wider)
- `videos/hero-mobile.mp4` 720 x 1280 portrait center crop, 16 s seamless loop, 0.9 MB (phones)
- `images/hero-poster-desktop.webp` / `.jpg` and `images/hero-poster-mobile.webp` / `.jpg`, the first frame of each loop, sitting under the video so the hero is never blank while the video loads

The video always plays: muted, looping, inline on phones, with no controls or pause button. `js/site.js` starts it on load, starts it again on the first tap, click, key press or scroll and whenever the tab comes back into view (for browsers that hold back autoplay), and reloads it if it ever stops advancing. Keep the poster `<picture>` before the `<video>` in `index.html`: the later element is drawn on top, and a poster drawn over the video makes it look frozen.

On screens 1024px and wider the hero stays pinned under the header while the next section slides up over it, and the video blurs and dims as it is covered (the same handoff as the video section on the Artista site).

The 183 MB master is listed in `.gitignore` and `.vercelignore` because GitHub rejects files over 100 MB. Keep it locally.

To swap in new footage, put it at `videos/hero.mp4` and run from this folder. `-ss` is the start second of the 17 seconds you want:

```
ffmpeg -ss 1 -t 17 -i videos/hero.mp4 -filter_complex "[0:v]scale=1920:1080:flags=lanczos,split[a][b];[a]trim=start=1:end=17,setpts=PTS-STARTPTS[body];[b]trim=start=0:end=1,setpts=PTS-STARTPTS[head];[body][head]xfade=transition=fade:duration=1:offset=15,format=yuv420p[v]" -map "[v]" -an -c:v libx264 -preset veryfast -crf 28 -movflags +faststart videos/hero-desktop.mp4

ffmpeg -ss 1 -t 17 -i videos/hero.mp4 -filter_complex "[0:v]crop=ih*9/16:ih,scale=720:1280:flags=lanczos,split[a][b];[a]trim=start=1:end=17,setpts=PTS-STARTPTS[body];[b]trim=start=0:end=1,setpts=PTS-STARTPTS[head];[body][head]xfade=transition=fade:duration=1:offset=15,format=yuv420p[v]" -map "[v]" -an -c:v libx264 -preset veryfast -crf 29 -movflags +faststart videos/hero-mobile.mp4

ffmpeg -i videos/hero-desktop.mp4 -frames:v 1 -c:v libwebp -quality 72 images/hero-poster-desktop.webp
ffmpeg -i videos/hero-desktop.mp4 -frames:v 1 -q:v 4 images/hero-poster-desktop.jpg
ffmpeg -i videos/hero-mobile.mp4 -frames:v 1 -c:v libwebp -quality 72 images/hero-poster-mobile.webp
ffmpeg -i videos/hero-mobile.mp4 -frames:v 1 -q:v 4 images/hero-poster-mobile.jpg
```

The last second crossfades into the first, so the loop has no visible jump.

## Fonts and libraries

- **Headlines** use the same font setting as fr-inc.com: `Roboto, Arial, sans-serif`. Like fr-inc.com, Roboto is not downloaded, so computers without it (most Windows PCs and Macs, and iPhones) show Arial Bold, and Android phones show Roboto.
- **Open Sans** (text, navigation, labels, buttons) is self-hosted in `fonts/` under the SIL Open Font License (`fonts/OFL.txt`).
- **GSAP 3.15.1 + ScrollTrigger** and **Lenis 1.3.28** are self-hosted in `js/vendor/`.
- **Phosphor icons** (MIT) are inlined as an SVG sprite at the top of each page. Each page only carries the icons it uses.
- The logo wordmark is set in **Archivo** (SIL Open Font License) and converted to outlines.

## Editing

- Header, mobile menu and footer are repeated in every HTML file. Use project-wide find and replace in VS Code for changes like a new phone number.
- Styles: `css/site.css`. Colors, fonts and radii are at the top.
- Motion: `js/site.js`. Quote form: `js/quote.js`.
- Animations respect "reduce motion" settings: no smooth scroll, no reveals, and the hero shows a still frame with a play button.

## File structure

```
index.html, 404.html
about/ quote/ roving-patrols/ fire-watch/ on-site-security/ alarm-response/ brand-kit/   (each has index.html)
css/site.css
js/site.js, js/quote.js, js/vendor/(gsap, ScrollTrigger, lenis)
fonts/  Open Sans (woff2) and its license
brand/  logos (SVG), favicons, app icons
images/ og-image.jpg (link preview), hero posters
videos/ hero-desktop.mp4, hero-mobile.mp4 (and your 183 MB master, not deployed)
vercel.json, robots.txt, sitemap.xml, site.webmanifest
```
