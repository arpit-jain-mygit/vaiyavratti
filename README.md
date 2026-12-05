# वैयावृत्य (Sadhu Seva) prototype

Hindi-first prototype for a Jain community: directory of Munis and Aryikas, profile pages, and a medicine request flow with tracking.

## Layout

- `canvas-source/project/` - the screens (`*.dc.html`) and `canvas.json` (board layout). Each screen is a standalone page that loads `./support.js` (the Design runtime).
- `tools/build_single.py` - builds one self-contained `index.html` from a folder that has the screens, `support.js` and `photos/`.

## Build the single page

1. Make a folder `app/` with the contents of `canvas-source/project/`.
2. Add `support.js` (the Design runtime) and the `photos/` folder (sadhu photos) to `app/`.
3. Run:

```bash
python3 tools/build_single.py app index.html
```

The output is one HTML file (about 3.7 MB) with all screens, the runtime and the photos inside. Upload it to any static host as `index.html`.

## 3D and animation libraries

`canvas-source/project/vendor/` has Three.js 0.187.0 (bundled into one ES module) and GSAP 3.15.1 with ScrollTrigger. To use them in a screen:

```html
<script src="./vendor/gsap.min.js"></script>
<script type="module">
  import * as THREE from "./vendor/three.module.min.js";
  gsap.from(".card", { y: 20, opacity: 0, stagger: 0.05 });
</script>
```

The build inlines a library only if some screen references `./vendor/<file>`, so screens that don't use them add nothing to `index.html`. Three.js adds about 1 MB to the built file.

## Notes

- Photos and the runtime are not in this repo. Add them to `app/` before building.
- Form values are stored in the browser's `localStorage` (`sadhuSevaRequest`), so the tracking screen shows the last request on the same device.
