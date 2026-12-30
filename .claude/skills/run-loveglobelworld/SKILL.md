---
name: run-loveglobelworld
description: Run, test, screenshot and publish the Love Global World website. Use when asked to start the site, check a change in a browser, take screenshots, or put a change live.
---

A static website with no build step. Serve the folder, then drive it with
`.claude/skills/run-loveglobelworld/driver.mjs` (headless Chromium through a
globally installed Playwright). Paths are relative to the repository root.

## Run (agent path)

```bash
(python3 -m http.server 8080 >/tmp/http.log 2>&1 &)
node .claude/skills/run-loveglobelworld/driver.mjs
```

It opens nine pages and fills in a booking form, at desktop and phone size. It
prints `ok` or `FAIL` for each and exits 1 on a missing heading, sideways
scrolling, a script error or a missing site file. It never sends the booking.
Screenshots go to `/tmp/shots/`; look at them, because it can't judge the 3D scenes.

## Where things are

- `data.js`: all words, prices, services, offers, posts and social links.
- `app.js`: pages (hash routes such as `#shop`), forms and cart.
- `scene.js`: the 3D scenes. `vendor/three.min.js` is the 3D library.

## Publish

GitHub Pages serves the `main` branch at
https://loveglobalworld.com/ (set by the `CNAME` file; it needs the domain
registered and its DNS pointed at GitHub Pages). A push to `main` goes live.

## Gotchas

- Use `http.server`, and keep every link relative: without the custom domain
  the site sits under `/loveglobelworld/`, where a path starting with `/` breaks.
- `index.html` has the full live address in its `canonical` and `og:` tags.
  Change them with `CNAME` if the domain changes.
- Without a graphics chip the 3D scenes run slowly. That is the test machine, not a bug.
