#!/usr/bin/env python3
"""Port the static prototype screens (canvas-source/project/*.dc.html) to Angular components.

Run from the repo root or from frontend/:
    python3 frontend/scripts/port-screens.py

For each prototype screen it writes src/app/screens/<slug>.component.ts with:
- the screen markup as an inline Angular template (bindings and events converted),
- the screen CSS as inline component styles,
- the screen's renderVals() logic copied as is (it returns the values and handlers the template uses).

It also writes src/app/screens/screen-routes.ts, which maps the clean URLs to the screens.

Generated files are marked. Do not edit them by hand: change the prototype and run this again.
"""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
APP_ROOT = os.path.abspath(os.path.join(HERE, ".."))
REPO_ROOT = os.path.abspath(os.path.join(APP_ROOT, ".."))
SRC = os.path.join(REPO_ROOT, "canvas-source", "project")
OUT = os.path.join(APP_ROOT, "src", "app", "screens")

# Clean URL for each prototype screen (file name without .dc.html)
ROUTES = {
    "Main": "home",
    "Directory": "directory",
    "Join": "join",
    "Done": "done",
    "My-Requests": "my-requests",
    "Request": "request",
    "Request-Medicine": "request-medicine",
    "Request-Medicine-Search": "request-medicine-search",
    "Track-0371": "track/0371",
    "Track-0388": "track/0388",
    "Track-0412": "track/0412",
    "Track-Medicine": "track/medicine",
}
for n in range(1, 24):
    if n != 6:
        ROUTES["Profile-s%d" % n] = "profile/%d" % n

# Event attributes in the prototype and the Angular event binding they become
EVENTS = {"onClick": "click", "onInput": "input", "onFocus": "focus"}

# Screens written by hand instead of generated. Each maps to its own file and class.
HAND_WRITTEN = {
    "My-Requests": ("../requests/my-requests-list.component", "MyRequestsListComponent"),
}

# Medicine request screens also send the request to the API, through requests/request-store.ts.
# The prototype keeps its localStorage save (Track-Medicine reads it), and the API call is added after it.
REQUEST_SCREENS = ("Request-Medicine", "Request-Medicine-Search")
# Links to screens written by hand, kept as router links
HAND_LINKS = ("/aushadhi",)
# Screens with a logout item: they import signOut from the auth store
AUTH_SCREENS = ("Main",)
SAVE_LOCAL = 'try { localStorage.setItem("sadhuSevaRequest", JSON.stringify(data)); } catch (e) {}'
SAVE_API = "saveRequest(data).catch((e) => console.error(e));"

BINDING = re.compile(r"\{\{\s*(.*?)\s*\}\}", re.S)
IDENT = re.compile(r"^[A-Za-z_][A-Za-z0-9_]*$")
GENERATED_NOTE = (
    "// GENERATED from canvas-source/project/%s.dc.html by frontend/scripts/port-screens.py.\n"
    "// Do not edit by hand: change the prototype and run the script again.\n"
)


def slug_of(name):
    return ROUTES[name].replace("/", "-")


def pascal_of(name):
    return "Screen" + "".join(part.capitalize() for part in slug_of(name).split("-"))


def find_matching_brace(text, open_index):
    """Return the index of the } that closes the { at open_index. Skips JS strings and comments."""
    depth = 0
    i = open_index
    n = len(text)
    while i < n:
        c = text[i]
        if c in "\"'`":
            quote = c
            i += 1
            while i < n and text[i] != quote:
                if text[i] == "\\":
                    i += 1
                i += 1
        elif text.startswith("//", i):
            i = text.index("\n", i)
            continue
        elif text.startswith("/*", i):
            i = text.index("*/", i) + 1
        elif c == "{":
            depth += 1
        elif c == "}":
            depth -= 1
            if depth == 0:
                return i
        i += 1
    raise ValueError("unbalanced braces")


def method_body(script, name):
    """Body text of a class method, without the outer braces. None if the method is not there."""
    m = re.search(r"^  " + re.escape(name) + r"\(\) \{", script, re.M)
    if not m:
        return None
    open_index = m.end() - 1
    close_index = find_matching_brace(script, open_index)
    return script[open_index + 1:close_index]


def extract_parts(html, name):
    m = re.search(r'<script type="text/x-dc"[^>]*>(.*?)</script>', html, re.S)
    script = m.group(1) if m else ""
    x = re.search(r"<x-dc>(.*)</x-dc>", html, re.S)
    if not x:
        raise ValueError("%s: no <x-dc> body" % name)
    body = x.group(1)

    styles = ""
    h = re.search(r"<helmet>(.*?)</helmet>", body, re.S)
    if h:
        style_m = re.search(r"<style>(.*?)</style>", h.group(1), re.S)
        styles = style_m.group(1) if style_m else ""
        body = body.replace(h.group(0), "")
    # Font imports: browsers only honour @import rules that come before every other rule.
    # A prototype screen with an @import after its other rules (Join) renders with the
    # system fonts, so only the leading @imports are loaded. Any other @import is dropped.
    leading = re.match(r'\s*((?:@import url\("[^"]+"\);\s*)*)', styles)
    font_urls = re.findall(r'@import url\("([^"]+)"\)', leading.group(1)) if leading else []
    styles = re.sub(r'@import url\("[^"]+"\);?', "", styles)

    render = method_body(script, "renderVals")
    if render is None:
        raise ValueError("%s: no renderVals()" % name)
    did_mount = method_body(script, "componentDidMount")

    # Refuse methods we do not know how to port
    known = {"renderVals", "componentDidMount"}
    extra = set(re.findall(r"^  (\w+)\(\) \{", script, re.M)) - known
    if extra:
        raise ValueError("%s: unknown methods %s" % (name, sorted(extra)))
    return body, styles, render, did_mount, font_urls


def convert_template(body, name):
    if "`" in body or "${" in body:
        raise ValueError("%s: backtick in template" % name)
    if "@" in body:
        raise ValueError("%s: @ in template (Angular syntax)" % name)

    # Links between screens become router links
    def link(m):
        target = m.group(1)
        stem = target[:-len(".dc.html")] if target.endswith(".dc.html") else None
        if stem is None or stem not in ROUTES:
            raise ValueError("%s: link to unknown screen %r" % (name, target))
        return 'routerLink="/%s"' % ROUTES[stem]

    # Routes written by hand (not prototype screens) become router links as they are
    def hand_link(m):
        return 'routerLink="%s"' % m.group(1)

    body = re.sub(r'href="([^"]+)"', lambda m: link(m) if m.group(1).endswith(".dc.html") else (hand_link(m) if m.group(1) in HAND_LINKS else m.group(0)), body)
    # External links open in a new tab, as the prototype did
    body = re.sub(r'href="(https?://[^"]+)"', r'href="\1" target="_blank" rel="noopener"', body)

    # Event handlers: onClick="{{ fn }}" -> (click)="vm().fn($event)"
    for attr, event in EVENTS.items():
        body = re.sub(
            r'\s%s="\{\{\s*(\w+)\s*\}\}"' % attr,
            lambda m, event=event: ' (%s)="vm().%s($event)"' % (event, m.group(1)),
            body,
        )

    # Values: {{ name }} -> {{ vm().name }}. Only plain names are expected in the prototype.
    def bind(m):
        expr = m.group(1)
        if not IDENT.match(expr):
            raise ValueError("%s: complex binding %r" % (name, expr))
        return "{{ vm().%s }}" % expr

    parts = re.split(r"(\{\{.*?\}\})", body, flags=re.S)
    out = []
    for part in parts:
        if part.startswith("{{") and part.endswith("}}"):
            out.append(BINDING.sub(bind, part))
        else:
            # Literal braces in text would be read as Angular syntax: escape them
            out.append(part.replace("{", "&#123;").replace("}", "&#125;"))
    body = "".join(out)

    # Event bindings were written as attributes without {{ }}; double check none are left
    if re.search(r"\son(Click|Input|Focus)=", body):
        raise ValueError("%s: unconverted event attribute" % name)
    return body.strip() + "\n"


def write_component(name, body, styles, render, did_mount, font_urls):
    slug = slug_of(name)
    cls = pascal_of(name)
    template = convert_template(body, name)
    mount_hook = ""
    implements = ""
    imports_hook = ""
    if did_mount is not None:
        implements = " implements AfterViewInit"
        imports_hook = "import { AfterViewInit } from '@angular/core';\n"
        mount_hook = (
            "\n  ngAfterViewInit(): void {\n"
            "    // Prototype componentDidMount: animations and interactions after the first render\n"
            "    this.componentDidMount();\n  }\n\n"
            "  componentDidMount(): void {%s  }\n" % did_mount
        )

    ts = (
        "// @ts-nocheck\n"
        + GENERATED_NOTE % name
        + imports_hook
        + "import { Component, computed, signal } from '@angular/core';\n"
        + "import { RouterLink } from '@angular/router';\n"
        + "import { loadFonts } from './load-fonts';\n"
        + ("import { saveRequest } from '../requests/request-store';\n" if name in REQUEST_SCREENS else "")
        + ("import { signOut } from '../auth/auth-store';\n" if name in AUTH_SCREENS else "")
        + "\n"
        + "@Component({\n"
        + "  selector: 'app-screen-%s',\n" % slug
        + "  imports: [RouterLink],\n"
        + "  template: `\n" + template + "`,\n"
        + "  styles: [`\n" + styles.strip() + "\n`],\n"
        + "})\n"
        + "export class %s%s {\n" % (cls, implements)
        + "  // Screen state, same as the prototype's setState / this.state\n"
        + "  private readonly _state = signal<any>({});\n"
        + "  get state(): any { return this._state(); }\n"
        + "  setState(patch: any): void { this._state.update((s) => ({ ...s, ...patch })); }\n\n"
        + "  // Prototype logic: returns the values and handlers the template uses\n"
        + "  renderVals(): any {%s  }\n\n" % render
        + "  // Fonts this screen uses in the prototype (its own @import list)\n"
        + "  readonly fontUrls: string[] = %s;\n" % json.dumps(font_urls)
        + "  constructor() { loadFonts(this.fontUrls); }\n\n"
        + "  readonly vm = computed(() => this.renderVals());\n"
        + mount_hook
        + "}\n"
    )
    path = os.path.join(OUT, slug + ".component.ts")
    with open(path, "w", encoding="utf-8") as f:
        f.write(ts)
    return path


def write_routes():
    lines = [
        "// GENERATED by frontend/scripts/port-screens.py. Do not edit by hand.",
        "// Clean URLs for the ported prototype screens. Each screen loads on demand.",
        "import { Routes } from '@angular/router';",
        "",
        "export const screenRoutes: Routes = [",
    ]
    for name in ROUTES:
        slug = slug_of(name)
        if name in HAND_WRITTEN:
            module, cls = HAND_WRITTEN[name]
            lines.append(
                "  { path: '%s', loadComponent: () => import('%s').then((m) => m.%s) }," % (ROUTES[name], module, cls)
            )
            continue
        lines.append(
            "  { path: '%s', loadComponent: () => import('./%s.component').then((m) => m.%s) },"
            % (ROUTES[name], slug, pascal_of(name))
        )
    lines += [
        "  { path: '', pathMatch: 'full', redirectTo: 'home' },",
        "  { path: '**', redirectTo: 'home' },",
        "];",
        "",
    ]
    path = os.path.join(OUT, "screen-routes.ts")
    with open(path, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))
    return path


def runtime_css():
    """Global CSS that support.js injects into every prototype screen (reset, placeholders, utility classes)."""
    text = open(os.path.join(SRC, "support.js"), encoding="utf-8").read()
    parts = []
    for name in ("rn", "Xe", "So"):
        m = re.search(r"[,;\s]" + name + r"\s*=\s*([`\"'])", text)
        if not m:
            raise ValueError("runtime CSS %s not found in support.js" % name)
        quote = m.group(1)
        i = m.end()
        j = i
        while True:
            j = text.index(quote, j)
            if text[j - 1] != "\\":
                break
            j += 1
        value = text[i:j]
        if "\\" in value:
            raise ValueError("escapes in runtime CSS %s; decode before use" % name)
        parts.append(value)
    path = os.path.join(APP_ROOT, "src", "dc-runtime.css")
    with open(path, "w", encoding="utf-8") as f:
        f.write("/* GENERATED from canvas-source/project/support.js by frontend/scripts/port-screens.py. */\n")
        f.write("/* Global styles the prototype runtime adds to every screen. */\n")
        f.write("\n".join(parts) + "\n")
    return path


LOAD_FONTS_TS = """// GENERATED by frontend/scripts/port-screens.py. Do not edit by hand.
// Adds a screen's font stylesheets to the page once, the same way the prototype's screen did.
export function loadFonts(urls: string[]): void {
  for (const url of urls) {
    if (!document.querySelector('link[href="' + url + '"]')) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = url;
      document.head.appendChild(link);
    }
  }
}
"""


def main():
    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, "load-fonts.ts"), "w", encoding="utf-8") as f:
        f.write(LOAD_FONTS_TS)
    runtime_css()
    # Remove screens from earlier runs so renamed or removed prototypes do not linger
    for old in os.listdir(OUT):
        if old.endswith(".component.ts"):
            os.remove(os.path.join(OUT, old))

    count = 0
    for name in ROUTES:
        src_path = os.path.join(SRC, name + ".dc.html")
        if not os.path.exists(src_path):
            print("missing prototype screen: %s" % src_path, file=sys.stderr)
            return 1
        if name in HAND_WRITTEN:
            continue
        html = open(src_path, encoding="utf-8").read()
        body, styles, render, did_mount, font_urls = extract_parts(html, name)
        if name in REQUEST_SCREENS:
            assert render.count(SAVE_LOCAL) == 1, "save line changed in " + name
            render = render.replace(SAVE_LOCAL, SAVE_LOCAL + "\n      " + SAVE_API, 1)
        write_component(name, body, styles, render, did_mount, font_urls)
        count += 1

    # Every prototype screen must be in the route table
    proto = {f[:-len(".dc.html")] for f in os.listdir(SRC) if f.endswith(".dc.html")}
    if proto - set(ROUTES):
        print("prototype screens without a route: %s" % sorted(proto - set(ROUTES)), file=sys.stderr)
        return 1

    write_routes()
    print("ported %d screens to %s" % (count, os.path.relpath(OUT, REPO_ROOT)))
    return 0


if __name__ == "__main__":
    sys.exit(main())
