# Continuum

A hidden, standalone image viewer for an art project. Plain HTML/CSS/JS, no build step.

## Run locally

Open `index.html` in a browser, or serve the folder:

```sh
cd /Users/georittenmyer/Documents/github/continuum
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Adding images

1. Put image files in `images/`.
2. Add an entry to `images.js`:

   ```js
   { src: "images/my-piece.jpg", title: "My Piece", alt: "Short description" },
   ```

Order in `images.js` is the order on the light table.

## Controls

- Click a thumbnail to open it large.
- `←` / `→` or the arrows: previous / next.
- `F` or the **Full screen** button: toggle full screen.
- `Esc` or **Close** or click the backdrop: close.

## Privacy

Pages are marked `noindex`, and `robots.txt` disallows crawling. Nothing here links
to or from the main georittenmyer.com site. Note that `noindex` and `robots.txt` only
ask crawlers to stay away; they don't restrict anyone who has the URL.
