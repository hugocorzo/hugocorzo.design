# hugocorzo.design — portfolio site

Personal portfolio of Hugo Corzo (product design leader), migrated from Adobe Portfolio.
Hosted on GitHub Pages, custom domain hugocorzo.design.

## About the owner
Hugo is a designer with basic technical knowledge. Explain steps in plain language,
avoid jargon, and say exactly what to click in VS Code / GitHub.

## How the site is built
- Plain HTML + CSS. No build step, no framework. What's in the folder is what goes live.
- One stylesheet: `css/style.css` (colours, fonts and spacing are variables at the top).
- Each page is a folder with an `index.html`, so URLs match the old Adobe site
  (e.g. `/budgets-pleo/`, `/about-me/`). Keep the folder names.
- Home page (`index.html`) holds the Work grid. `work/` and `contact/` just redirect to home
  (kept so old links still work).
- There is no contact form: the "Email me" link in the header is `mailto:hello@hugocorzo.design`.
  `js/site.js` (loaded on every page: scroll animations, image zoom, header) stops it opening an email app:
  clicking only copies the address and shows an "Email address copied" message below the link. New pages need the same `<script>` line in `<head>`.
- Project pages: `<slug>/index.html`; their images go in `<slug>/images/`.
  Grid cover image: `<slug>/images/cover.jpg`.
- Grey `<div class="ph">` boxes are placeholders, to be replaced by `<img>` tags.
- Look: minimal, Apple-inspired (system font, #f5f5f7 tiles, rounded corners, sticky frosted header,
  content fades up on scroll, click an image to enlarge). All of it is in `css/style.css` + `js/site.js`.
- Project content building blocks (inside `<div class="project-body">`):
  `.project-text` (text), `<figure>` (one image), `.gallery.cols-2|3|4` (grid of similar images),
  `.project-row` (image beside text), `.features` > `.feature` (icon tiles, support.apple.com style),
  `.carousel` > `.step-card` (the process steps: swipeable cards; the "+" shows the full text in the card in place of the picture), `.scroll-frame` (very tall screenshot, scrolls inside a frame).
- Generic images (label cards, process strips, "CLIENT"-style icon headings) were replaced by real
  text; their image files are still in each `images/` folder but unused. `illus-NN.jpg` are cropped
  illustrations. Project pages were generated from the old site by `_archive/build_pages.py`.
- Links are relative (`../about-me/`) so the site also works on the github.io address.

## Rules when editing
- No pop-ups for text: "More"/"+" buttons show the extra text in place (`.is-open`), and only exist where
  there is more to read. Image zoom (click an image) is the only overlay.
- The header and footer are copied in every page. A change to them must be made in ALL pages.
- Project order is set in two places: the grid in `index.html` and the
  Previous/Next links at the bottom of each project page. Keep them in step.
- Optimise images before adding them (max ~2400px wide, JPG/WebP, under ~500 KB).
- Every `<img>` needs a meaningful `alt` text.

## Still to do
- `direction-pleo` was password-protected on Adobe; decide public / hidden / on request.
- Custom domain: set it in GitHub → Settings → Pages only once the site is ready (that creates the CNAME file).

## Preview locally
Run `python3 -m http.server 8000` in this folder and open http://localhost:8000
