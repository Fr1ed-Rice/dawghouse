"# dawghouse 🐾

A front-end-only portfolio site with a **grunge / acid aesthetic**, anime.js-driven motion,
a WebGL fisheye background, and JSON-driven content — deployable to GitHub Pages with zero build steps.

---

## Pages

| File | Description |
|---|---|
| `index.html` | Home — Hero, Thoughts carousel, Education, Experience, Skills, CTA |
| `projects.html` | Projects grid, filterable by tech tag |
| `contact.html` | Contact links + quick-compose mailto |

---

## Run locally

All you need is a static file server (so `fetch()` can load the JSON files).

### Option A — Python (zero install)
```bash
cd dawghouse
python3 -m http.server 8080
# open http://localhost:8080
```

### Option B — Node.js (`npx`)
```bash
cd dawghouse
npx serve .
# open the URL printed in the terminal
```

### Option C — VS Code Live Server
Install the **Live Server** extension, right-click `index.html` → *Open with Live Server*.

> **Why not just open index.html directly?**
> Browsers block `fetch()` for `file://` URLs. A local server avoids that.

---

## Edit content

All user-facing content lives in two JSON files — no code changes needed.

### `data/thoughts.json`
Array of thought objects shown in the home-page carousel.

```json
[
  { "id": 1, "text": "Your thought here." },
  { "id": 2, "text": "Another thought." }
]
```

* Add, remove, or reorder entries freely.
* The carousel picks them up automatically on load.

### `data/projects.json`
Array of project objects rendered on the Projects page.

```json
[
  {
    "id": 1,
    "title": "Project Name",
    "description": "What it does.",
    "role": "Solo Build",
    "stack": ["Python", "React"],
    "impact": "One-line impact statement.",
    "github": "https://github.com/...",
    "demo": "https://...",
    "image": "assets/img/project-thumb.png"
  }
]
```

| Field | Required | Notes |
|---|---|---|
| `id` | yes | Unique integer |
| `title` | yes | — |
| `description` | yes | — |
| `role` | no | e.g. "Solo Build", "ML Engineer" |
| `stack` | no | Array of strings; used for filter tags |
| `impact` | no | Shown in a highlighted block |
| `github` | no | Leave `""` to hide the link |
| `demo` | no | Leave `""` to hide the link |
| `image` | no | Relative path to a thumbnail |

---

## Personal details

Update these placeholders directly in the HTML files:

| Placeholder | Where | What it represents |
|---|---|---|
| `Your Name` | `index.html` hero | Your full name |
| `you@example.com` | `index.html`, `contact.html` | Your email |
| `linkedin.com/in/yourprofile` | `index.html`, `contact.html` | Your LinkedIn URL |
| `Fr1ed-Rice` | nav logo + footer links | Your GitHub username |
| `assets/resume.pdf` | `contact.html` | Path to your résumé PDF |

---

## WebGL FX toggle

The navbar contains an **FX: ON / FX: OFF** button that toggles the WebGL fisheye background.
The effect is automatically disabled when the browser reports `prefers-reduced-motion: reduce`.

---

## Deploy to GitHub Pages

1. Push this repo to GitHub.
2. Go to **Settings → Pages → Source** and select `main` branch, root `/`.
3. Your site will be live at `https://<username>.github.io/dawghouse/`.

All asset paths are relative, so no base-URL configuration is needed." 
