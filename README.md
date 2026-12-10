# Continuum

A hidden, standalone image viewer for an art project. Plain HTML/CSS/JS, no build step.

Images are hosted in a Cloudflare R2 bucket and loaded from its public URL. The
repository holds only the site code.

## Run locally

Open `index.html` in a browser, or serve the folder from the project root:

```sh
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Adding images

1. Upload the image to the R2 bucket, under `Continuum/`.
2. Add an entry to `images.js` with its full public URL:

   ```js
   { src: "https://<public-bucket-url>/Continuum/my-piece.avif", title: "My Piece", alt: "Short description" },
   ```

Each entry's `src` must be the full public URL. Relative paths like `images/…`
no longer exist in this project.

The list order in `images.js` is only the starting order. The page shows the
images in a random order on every load (see **Shuffle** below).

## Controls

- **White / Silver / Black** buttons: change the background. The choice is saved in the browser.
- **Shuffle**: reorder the images. Works on the light table and in the lightbox.
- **Full screen**: make the page (or the open image) full screen. The `F` key also toggles full screen in the lightbox.
- Click a thumbnail to open it large.
- `←` / `→` or the arrows: previous / next.
- `Esc` or **Close** or click the backdrop: close.

## Privacy

Pages are marked `noindex`, and `robots.txt` disallows crawling. Nothing here links
to or from the main georittenmyer.com site. Note that `noindex` and `robots.txt` only
ask crawlers to stay away; they don't restrict anyone who has the URL. The image
bucket is public, so anyone with an image's URL can open it.
