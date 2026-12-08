# Landscapes

Static photo site, no build step.

    python3 -m http.server 8000   # then open http://localhost:8000

- Photos go in `public/images/`.
- List them in `public/photos.json`: `{ "file": "name.jpg", "title": "optional", "tags": ["optional"] }`.
- A photo only shows up if it is listed in `photos.json`.
- After adding photos run `./make-thumbs.sh` (macOS) and commit `public/thumbs/`; the gallery shows those small copies and falls back to the full file if one is missing.

## License

[MIT](LICENSE) © [alexhendel](https://github.com/alexhendel). You may use and change the code as long as the copyright notice stays with it.

The license covers the site's code. The images in `public/images/` are game screenshots; the artwork in them belongs to the game's publisher and is not licensed here.
