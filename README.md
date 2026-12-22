# Folio

Folio is a static notes site built with React, Vite and MDX. Publish technical notes, command-line examples and tutorials on GitHub Pages or Cloudflare Pages.

Each note has its own HTML page, title, description, canonical link and BlogPosting structured data. Readers can open an article before JavaScript loads. Folio loads each note’s interactive code separately.

Folio now features a custom static generation pipeline with React hydration, SEO-ready HTML, build-generated article loaders, metadata splitting, optimized JavaScript delivery and improved content validation.

Tested with 150 MDX notes, 208 generated HTML documents and 25 listing pages, with all 12 automated tests passing.

Designed for lightweight static hosting on GitHub Pages and Cloudflare Pages without a production database or application server.

---

## 🚀 Folio Architecture

Folio is a custom static site generator built with React, TypeScript,
Vite and MDX. It combines build-time HTML generation with React
hydration, lazy loading and optimized metadata delivery.

```mermaid
flowchart TD
    A[MDX Notes] --> B[Content Processing]
    B --> C[Frontmatter Validation]
    C --> D{Valid Content?}

    D -->|No| E[Build Error]
    D -->|Yes| F[Catalog Generation]

    F --> G[Slug Generation]
    F --> H[Metadata Processing]
    F --> I[Tag Classification]

    G --> J[Build Generated Slug Loaders]
    H --> K[Metadata Splitting]
    I --> L[Pagination Generation]

    J --> M[Vite Production Build]
    K --> M
    L --> M

    M --> N[React Static Rendering]
    M --> O[JavaScript Code Splitting]
    M --> P[CSS Optimization]

    N --> Q[SEO Ready HTML]
    O --> R[Lazy Loaded Modules]
    P --> S[Optimized Stylesheets]

    Q --> T[Static Output]
    R --> T
    S --> T

    T --> U[GitHub Pages]
    T --> V[Cloudflare Pages]

    U --> W[Browser Request]
    V --> W

    W --> X{Page Exists?}

    X -->|No| Y[Static 404 Page]
    X -->|Yes| Z[Display Static HTML]

    Z --> AA[Load Required JavaScript]
    AA --> AB{Hydration Compatible?}

    AB -->|Yes| AC[React hydrateRoot]
    AB -->|No| AD[Client Rendering Fallback]

    AC --> AE[Reuse Existing DOM]
    AE --> AF[Interactive Website]
    AD --> AF

    AF --> AG[Client Side Navigation]

    AG --> AH[Load Requested Metadata]
    AG --> AI[Load Requested Article]
    AG --> AJ[Load Tag Directory]

    AH --> AK[Runtime Validation]
    AI --> AK
    AJ --> AK

    AK --> AL[Render Requested Content]

    style A fill:#2563eb,color:#fff,stroke:#1d4ed8
    style B fill:#2563eb,color:#fff,stroke:#1d4ed8
    style F fill:#2563eb,color:#fff,stroke:#1d4ed8
    style M fill:#2563eb,color:#fff,stroke:#1d4ed8
    style T fill:#2563eb,color:#fff,stroke:#1d4ed8
    style W fill:#2563eb,color:#fff,stroke:#1d4ed8
    style AC fill:#7c3aed,color:#fff,stroke:#6d28d9
    style AF fill:#16a34a,color:#fff,stroke:#15803d
    style AL fill:#16a34a,color:#fff,stroke:#15803d
    style E fill:#dc2626,color:#fff,stroke:#b91c1c
    style Y fill:#dc2626,color:#fff,stroke:#b91c1c
```

[See the changelog](CHANGELOG.md)

---

Visitors can browse six notes at a time or open **Tags** to find a topic. A number beside each tag shows how many notes it has. A tag with zero notes becomes a link when you add its first note.

The four buttons at the top let readers follow their device settings or choose Light, Dark or AMOLED. AMOLED uses a black background. The browser remembers the choice when it can.

## Install and Setup Folio 

1. install via `npx` or `pnpm`

```sh
npx giget@latest github:mskian/folio folio

(or)

pnpm dlx giget@latest gh:mskian/folio folio
```
- Open folio folder

```sh
cd folio
```

- Install dependencies

```sh
pnpm install
```
- Test

```sh
pnpm dev
```
- Add Notes: Open notes folder and create `mdx` notes

```sh
cd notes
```

- Build a Production site

```sh
pnpm build
```
- Update Folio (core)

```sh
git pull
pnpm install
pnpm build
```

## Write your first note

Open the [notes folder](notes/). Make a copy of a sample note and name it **cloudflared.mdx**. Open it in a text editor, replace everything with the example below and save it.

```mdx

---
title: Install Cloudflared
tag: Linux
date: 2026-12-21
---

- Install Cloudflare Package

curl -fsSL https://pkg.cloudflare.com/cloudflare-main.gpg | sudo tee /usr/share/keyrings/cloudflare-main.gpg >/dev/null
 1658  echo "deb [signed-by=/usr/share/keyrings/cloudflare-main.gpg] https://pkg.cloudflare.com/cloudflared any main" | sudo tee /etc/apt/sources.list.d/cloudflared.list
 
 - install cloudflared
 
 sudo apt-get update && sudo apt-get install cloudflared
 
 - Activate Tunnel
 
 sudo cloudflared service install <Your Tunnel Token>

```

Keep both lines of three dashes. Write one topic beside `tag`. Enter the year, month and day in that order. If the title contains a colon, put the whole title in double quotes.

Your note now appears under **Linux**. Its address ends in `/notes/cloudflared`. You can change the title and keep the same link. Renaming the file changes the link.

## Write a search description

Add an optional plain-text description below the date in your note’s frontmatter.

```yaml
description: "Install Zepp’s Zeus CLI and sign in to start building apps and watch faces."
```

Folio uses your description first. If it is missing, blank or a non-string value, Folio extracts text from the note. It skips fenced code and headings, removes list markers and keeps link labels. A code-only note falls back to its title.

Folio keeps up to **160 whitespace-separated words** and adds a full stop when the last sentence needs one. It preserves existing sentence punctuation. The static HTML, article microdata and browser navigation use the same description.

The limit is a Folio setting. [Google’s snippet guidance](https://developers.google.com/search/docs/appearance/snippet) explains how search results can use page text and shorten previews to fit a device. Put the most useful detail first.

To customize the homepage summary, edit `homeDescription` in [src/data/notes.ts](src/data/notes.ts).

## Find your way around

| Address                | What opens                            |
| ---------------------- | ------------------------------------- |
| `/` or `/page/1`       | The newest notes                      |
| `/page/2`              | The next six notes, if available      |
| `/tag`                 | First 12 topics and their note counts |
| `/tag/page/2`          | Next 12 topics                        |
| `/topic/linux/1/`      | The first page of Linux notes         |
| `/notes/my-first-ride` | Your example note                     |

Folio includes 30 topic icons. A new topic appears automatically with a general tag icon. You can change the pictures in [the icon list](src/data/tags.ts). Counts such as **1.2K** mean about 1,200. On a computer, hold the pointer over a count to see the full number.

## Put your site online

Everything you publish is public. Remove any sample notes you do not want to share. Only use note files you trust because they can run code.

If you already know your website address, copy `.env.example` to a new file named `.env`. Enter your own address in place of the example below. Leave off anything after the website name.

```text
SITE_URL=https://notes.example.com
```

This tells search engines which address to use when the same note opens from different links. If you leave it blank, Folio uses the address in the browser.

Run the following command to make a fresh copy of the site.

```sh
pnpm build
```

Upload the contents of **dist** to your website. To check the copy on your computer first, run `pnpm preview` and open the address it shows.

Always edit the files in **notes**. Each time you run `pnpm build`, Folio replaces **dist**. Upload the new copy after each change.

### Publish from GitHub with Cloudflare Pages

Put the contents of the **folio** folder in your GitHub project. Keep **package.json** at the top level. Leave out **node_modules**, **dist** and **.env**.

if Cloudflare Pages and use these settings,

| Setting                | Value                                            |
| ---------------------- | ------------------------------------------------ |
| Build command          | `pnpm build`                                     |
| Build output directory | `dist`                                           |
| NODE_VERSION           | `24`                                             |
| SITE_URL               | Your full website address starting with https:// |

After you publish, open a note and refresh the page to check its link. Future changes you save to the connected GitHub branch will start a new build.

- For github pages refer `.github` folder

## If something goes wrong

- **A note is missing.** Check that the file ends in `.mdx` and sits directly inside **notes**. Check the date and both lines of dashes.
- **Two notes have the same link.** Give one file a different name. Spaces and dashes can produce the same link.
- **A page says 404.** Open **Back to home**. That page may no longer exist after you removed a note.
- **The live site still shows old notes.** Make sure the latest build finished and you uploaded the new **dist** folder.

## Static HTML

Use `pnpm build` to generate the note lists, tag directory and full MDX articles. The build renders trusted repository MDX in Node. Review contributions before running a build. Each article includes BlogPosting microdata. Set `SITE_URL` to your HTTPS origin for canonical links. GitHub Pages builds use `PAGES_URL` including the project path. Without either setting the static HTML uses a root-relative canonical. The browser resolves it against the current origin.

Markdown links and explicit MDX anchors open in a new tab with `nofollow noopener noreferrer`. Invalid destinations render as text. Navigation outside the article body stays in the same tab. Custom React components control their own links.

Run `node --test tests/validation.mjs` to check origin, count and URL handling.

## ⚡ Performance and Scalability

Folio has been tested with 150 MDX notes using its custom static
generation pipeline, React hydration and optimized article loaders.

```mermaid
flowchart TD
    A[Performance Benchmark] --> B[9 MDX Notes]
    A --> C[150 MDX Notes]

    B --> D[Static Generation]
    C --> E[Static Generation]

    D --> F["20 HTML Files<br/>2 Listing Pages"]
    E --> G["208 HTML Files<br/>25 Listing Pages"]

    F --> H["Initial JavaScript<br/>Approximately 107 KB Gzip"]
    G --> I["Initial JavaScript<br/>Approximately 107 KB Gzip"]

    H --> J["Article Loader<br/>667 Bytes Gzip"]
    I --> K["Article Loader<br/>3.5 KB Gzip"]

    J --> L[Automated Validation]
    K --> L

    L --> M[Metadata Validation]
    L --> N[Pagination Integrity]
    L --> O[Static HTML Validation]
    L --> P[Article Loader Validation]

    M --> Q[12 Tests Passed]
    N --> Q
    O --> Q
    P --> Q

    Q --> R[Successful Production Build]

    style A fill:#2563eb,color:#fff,stroke:#1d4ed8
    style B fill:#0284c7,color:#fff,stroke:#0369a1
    style C fill:#0284c7,color:#fff,stroke:#0369a1
    style L fill:#7c3aed,color:#fff,stroke:#6d28d9
    style Q fill:#16a34a,color:#fff,stroke:#15803d
    style R fill:#16a34a,color:#fff,stroke:#15803d
```

### Benchmark Results

| Metric | 9 Notes | 150 Notes |
|---|---:|---:|
| Generated HTML Files | 20 | 208 |
| Listing Pages | 2 | 25 |
| Initial JS Before Metadata Splitting | 107.1 KB | 114.8 KB |
| Initial JS After Metadata Splitting | 106.7 KB | 107.3 KB |
| Optimized Article Loader | 1,703 B | 18,204 B |
| Optimized Article Loader (Gzip) | 667 B | 3,506 B |
| Automated Tests | 12/12 | 12/12 |
| Production Build | ✅ Passed | ✅ Passed |

### Performance Highlights

- Metadata splitting reduced initial JavaScript growth to 654 bytes
  between the nine-note and 150-note benchmark builds.
- Build-generated slug loaders reduced article loader size by
  approximately 27% at 150 notes.
- Individual article modules load on demand.
- Pagination metadata loads in separate chunks.
- Static HTML remains readable without JavaScript.
- React hydration reuses existing page markup.
- No production database or application server required.

> Benchmarks were performed using Node.js 24, nine original notes
> and 141 synthetic MDX notes. Initial JavaScript measurements use
> gzip compression. Results may vary depending on content, hardware,
> dependency versions and build environment.

**[See the 500 mdx file benchmark test](benchmark/README.md)**  

## Checking page source

Publish the entire `dist` directory from `pnpm build`. Avoid a wildcard rewrite to the home page. If using Nginx, use `try_files $uri $uri/ =404` in the site location. The static files use directory URLs ending in a slash. New topic links use paths such as `/topic/linux/1/`. Old query filters still work in the browser but a static server cannot select HTML by query string.

Run `node --test tests/source.mjs` after building with the same environment variables to compare HTTP responses against the files in `dist`.

## Error pages and browser bundles

Run `pnpm build` followed by `pnpm test` with the same environment. Publish the complete output including `404.html`. GitHub Pages and Cloudflare Pages can serve this file for unmatched paths. For Nginx at the domain root add `error_page 404 /404.html;` alongside the site location. Preserve the HTTP 404 status and avoid redirects to the home page.

The production error document includes CSS and the small theme script. It works without the React app. It has no canonical URL and requests no indexing. The browser build separates React and the router into hashed chunks. The renderer uses the temporary Vite manifest to preload the matching MDX or tag module on direct visits. Keep old hashed assets available during a deployment if your hosting setup supports it.

## License

Folio is available under the [MIT License](LICENSE).
