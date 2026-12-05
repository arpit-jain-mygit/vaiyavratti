#!/usr/bin/env python3
"""Build one self-contained HTML file from the standalone sadhu-seva-app folder.

- Every *.dc.html screen is stored as base64 (so no escaping is needed).
- support.js (the DC runtime) is inlined once and injected into each screen.
- photos/* are inlined as data URIs wherever a screen references them.
- The parent page shows one screen at a time in an iframe (srcdoc), driven by
  the URL hash, and turns in-app links (X.dc.html) into hash navigation.
"""
import base64
import json
import os
import re
import sys

SRC = sys.argv[1]
OUT = sys.argv[2]

def read_text(p):
    with open(p, encoding="utf-8") as f:
        return f.read()

def read_bytes(p):
    with open(p, "rb") as f:
        return f.read()

runtime = read_text(os.path.join(SRC, "support.js"))
assert "</script" not in runtime.lower(), "runtime would break inline script"

screens = sorted(f for f in os.listdir(SRC) if f.endswith(".dc.html"))

photo_dir = os.path.join(SRC, "photos")
MIME = {".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".jpeg": "image/jpeg"}
photos = {}
for name in sorted(os.listdir(photo_dir)):
    ext = os.path.splitext(name)[1].lower()
    if ext not in MIME:
        continue
    b64 = base64.b64encode(read_bytes(os.path.join(photo_dir, name))).decode("ascii")
    photos["photos/" + name] = "data:%s;base64,%s" % (MIME[ext], b64)

SUPPORT_TAG = '<script src="./support.js"></script>'

screen_map = {}
for name in screens:
    html = read_text(os.path.join(SRC, name))
    assert html.count(SUPPORT_TAG) == 1, "unexpected support.js include in " + name
    screen_map[name] = base64.b64encode(html.encode("utf-8")).decode("ascii")

# Third-party libraries in vendor/ (Three.js, GSAP). A screen uses one by
# referencing "./vendor/<file>"; only libraries some screen uses are inlined.
vendor_dir = os.path.join(SRC, "vendor")
vendor = {}
if os.path.isdir(vendor_dir):
    all_html = "".join(read_text(os.path.join(SRC, n)) for n in screens)
    for name in sorted(os.listdir(vendor_dir)):
        if not name.endswith(".js") or ("./vendor/" + name) not in all_html:
            continue
        code = read_text(os.path.join(vendor_dir, name))
        assert "</script" not in code.lower(), "vendor file would break inline script: " + name
        vendor["./vendor/" + name] = base64.b64encode(code.encode("utf-8")).decode("ascii")

screens_js = json.dumps(screen_map, ensure_ascii=False)
names_js = json.dumps(screens)
runtime_js = json.dumps(base64.b64encode(runtime.encode("utf-8")).decode("ascii"))
photos_js = json.dumps(photos)
vendor_js = json.dumps(vendor)

PAGE = """<!doctype html>
<html lang="hi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>वैयावृत्य</title>
<style>
  html, body { margin: 0; height: 100%; background: #e9e7e1; overflow: hidden; }
  #app { position: fixed; inset: 0; }
  #app iframe { position: absolute; left: 0; top: 0; width: 390px; height: 844px; border: 0; background: #fff; transform-origin: 0 0; box-shadow: 0 4px 24px rgba(0,0,0,0.12); }
</style>
</head>
<body>
<div id="app"><iframe id="screen" title="वैयावृत्य" scrolling="no"></iframe></div>
<script>
(function () {
  var SCREENS = __SCREENS__;
  var NAMES = __NAMES__;
  var HOME = "Main.dc.html";
  var frame = document.getElementById("screen");
  var current = null;
  var screenUrl = null;

  function decode(b64) {
    var bin = atob(b64);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder("utf-8").decode(bytes);
  }

  function screenFromHash() {
    var name = decodeURIComponent((location.hash || "").replace(/^#/, ""));
    return NAMES.indexOf(name) >= 0 ? name : HOME;
  }

  var RUNTIME = decode(__RUNTIME__);
  var RUNTIME_URL = URL.createObjectURL(new Blob([RUNTIME], { type: "text/javascript" }));
  var PHOTOS = __PHOTOS__;
  var SUPPORT_TAG = '<script src="./support.js"><\\/script>';
  var VENDOR = __VENDOR__;
  var VENDOR_URLS = {};
  Object.keys(VENDOR).forEach(function (path) {
    VENDOR_URLS[path] = URL.createObjectURL(new Blob([decode(VENDOR[path])], { type: "text/javascript" }));
  });

  function buildDoc(name) {
    var html = decode(SCREENS[name]);
    html = html.split(SUPPORT_TAG).join('<script src="' + RUNTIME_URL + '"><\\/script>');
    Object.keys(VENDOR_URLS).forEach(function (path) {
      html = html.split(path).join(VENDOR_URLS[path]);
    });
    // Screens are authored at 390x844; let the root fill whatever size the frame has
    html = html.split("width: 390px; height: 844px;").join("width: 100%; height: 100dvh;");
    // Screens that show photos read them from window.SS_PHOTOS (set before their scripts run)
    var extra = "<style>html,body{overflow:hidden !important}</style>";
    if (html.indexOf("window.SS_PHOTOS") >= 0) {
      extra = "<script>window.SS_PHOTOS=" + JSON.stringify(PHOTOS) + ";<\\/script>" + extra;
    }
    html = html.replace("<head>", "<head>" + extra);
    return html.replace(/photos\\/[A-Za-z0-9._-]+/g, function (m) { return PHOTOS[m] || m; });
  }

  function show(name) {
    if (name === current) return;
    current = name;
    var url = URL.createObjectURL(new Blob([buildDoc(name)], { type: "text/html" }));
    if (screenUrl) URL.revokeObjectURL(screenUrl);
    screenUrl = url;
    frame.src = url;
  }

  function onInnerClick(e) {
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (!a) return;
    var href = a.getAttribute("href");
    if (/\\.dc\\.html$/.test(href) && NAMES.indexOf(href) >= 0) {
      e.preventDefault();
      if (location.hash === "#" + href) show(href);
      else location.hash = href;
    } else if (/^https?:\\/\\//.test(href)) {
      e.preventDefault();
      window.open(href, "_blank", "noopener");
    }
  }

  frame.addEventListener("load", function () {
    try {
      frame.contentDocument.addEventListener("click", onInnerClick);
    } catch (err) {
      console.warn("cannot attach link handler", err);
    }
  });

  function fit() {
    var w = window.innerWidth, h = window.innerHeight;
    if (w <= 600) {
      // Phone: fill the whole screen, no scaling, no side space
      frame.style.transform = "none";
      frame.style.left = "0px";
      frame.style.top = "0px";
      frame.style.width = w + "px";
      frame.style.height = h + "px";
      frame.style.boxShadow = "none";
      return;
    }
    frame.style.width = "390px";
    frame.style.height = "844px";
    frame.style.boxShadow = "";
    var s = Math.min(w / 390, h / 844, 1);
    frame.style.transform = "scale(" + s + ")";
    frame.style.left = Math.max(0, (window.innerWidth - 390 * s) / 2) + "px";
    frame.style.top = Math.max(0, (window.innerHeight - 844 * s) / 2) + "px";
  }
  window.addEventListener("resize", fit);
  fit();

  window.addEventListener("hashchange", function () { show(screenFromHash()); });
  show(screenFromHash());
})();
</script>
</body>
</html>
"""

out = PAGE.replace("__SCREENS__", screens_js).replace("__NAMES__", names_js).replace("__RUNTIME__", runtime_js).replace("__PHOTOS__", photos_js).replace("__VENDOR__", vendor_js)
with open(OUT, "w", encoding="utf-8") as f:
    f.write(out)
print("wrote", OUT, "bytes:", os.path.getsize(OUT), "screens:", len(screens), "photos:", len(photos), "vendor:", sorted(vendor))
