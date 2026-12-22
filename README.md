# Victoria Ihotu Abah: B2B SDR & Lead Generation Specialist

A static portfolio site (HTML, CSS and vanilla JS) with no build step and no backend.

## Files
- `index.html`: all content and copy
- `style.css`: design system, layout, animation and responsive rules
- `script.js`: nav, scroll reveals, counters, résumé preview toggle, "Book a Call" button and lightbox
- `assets/img/`: portrait, certificates and work samples (prospect names and contact details are pixelated)
- `assets/docs/Victoria-Ihotu-Abah-Resume.pdf`: the downloadable résumé
- `assets/favicon.svg`

## Deploy on GitHub Pages
1. Create a repository and upload every file and folder here, keeping the structure, to the root.
2. Go to **Settings → Pages → Build and deployment**, and choose **Deploy from a branch** with `main` / `root`.
3. Once it's live, change the `og:image` meta tag in `index.html` to the full URL
   (e.g. `https://<username>.github.io/<repo>/assets/img/victoria-ihotu-abah.jpg`) so link previews show the photo.

## Updating the résumé
Replace `assets/docs/Victoria-Ihotu-Abah-Resume.pdf` with a new PDF of the same name, and update the preview text in the `#resume` section of `index.html`.

## Preview locally
```
python -m http.server 5517
```
Then open http://localhost:5517.
