# Landscapes

Static photo site, no build step.

    python3 -m http.server 8000   # then open http://localhost:8000

- Photos go in `public/images/`.
- List them in `public/photos.json`: `{ "file": "name.jpg", "title": "optional", "tags": ["optional"] }`.
- A photo only shows up if it is listed in `photos.json`.
