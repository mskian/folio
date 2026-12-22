# Folio

Folio is a static notes site built with React, Vite and MDX. Publish technical notes, command-line examples and tutorials on GitHub Pages or Cloudflare Pages.

Each note has its own HTML page, title, description, canonical link and BlogPosting structured data. Readers can open an article before JavaScript loads. Folio loads each note’s interactive code separately.

---

## How Folio Works

Implemented React hydration for Folio to reuse pre-rendered HTML, reduce unnecessary DOM reconstruction and improve visual consistency during initial page loads. Includes shared routing, hydration validation, error recovery and static SEO compatibility.

```mermaid
flowchart TD
    A[MDX Notes] --> B[Content Validation]
    B --> C[Vite Production Build]
    C --> D[React Static Rendering]
    C --> E[JavaScript Code Splitting]
    D --> F[HTML and SEO Metadata]
    F --> G[Static Hosting]
    E --> G
    G --> H[Browser Request]
    H --> I[Display Static HTML]
    I --> J[Load JavaScript]
    J --> K{Hydration Compatible?}
    K -->|Yes| L[React hydrateRoot]
    K -->|No| M[Client Rendering Fallback]
    L --> N[Reuse Existing DOM]
    N --> O[Interactive Website]
    M --> O
    O --> P[Client Side Navigation]
    P --> Q[Load Required Modules]
```

[See the changelog](CHANGELOG.md)

---

Visitors can browse six notes at a time or open **Tags** to find a topic. A number beside each tag shows how many notes it has. A tag with zero notes becomes a link when you add its first note.

The four buttons at the top let readers follow their device settings or choose Light, Dark or AMOLED. AMOLED uses a black background. The browser remembers the choice when it can.

## Try Folio on your computer

1. Unzip the download and open the **folio** folder. You should see this guide and a folder called **notes**.
2. Install [Node.js 24](https://nodejs.org/en/download) and [pnpm](https://pnpm.io/installation) if you do not already have them.
3. Open a terminal in the **folio** folder. A terminal is the window where you type commands.
4. Run these two lines, one at a time.

```sh
pnpm install
pnpm dev
```

Open the address shown in the terminal. Leave the window open while you write. Press **Ctrl+C** when you are done. Next time, just run `pnpm dev`.

## Write your first note

Open the [notes folder](notes/). Make a copy of a sample note and name it **My First Ride.mdx**. Open it in a text editor, replace everything with the example below and save it.

```mdx
---
title: My first ride
tag: Cycling
date: 2026-12-21
---

I left home before sunrise and rode to the lake.

## What I want to remember

We stopped for tea on the way back.
```

Keep both lines of three dashes. Write one topic beside `tag`. Enter the year, month and day in that order. If the title contains a colon, put the whole title in double quotes.

Your note now appears under **Cycling**. Its address ends in `/notes/my-first-ride`. You can change the title and keep the same link. Renaming the file changes the link.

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

## 🚀 Performance Benchmark

Folio was tested with 150 MDX notes containing headings, paragraphs,
code blocks and multiple tags using the hydration-enabled static generator.

```mermaid
flowchart TD
    A[Performance Benchmark] --> B[9 Original Notes]
    A --> C[150 MDX Notes]

    B --> D[Production Build]
    C --> E[Production Build]

    D --> F["Build Time: 10.98s<br/>Peak Memory: 402 MB<br/>Output Size: 605 KB"]
    E --> G["Build Time: 9.21s<br/>Peak Memory: 436 MB<br/>Output Size: 3.4 MB"]

    F --> H["20 HTML Files<br/>2 Listing Pages<br/>107 KB Gzip JS"]
    G --> I["208 HTML Files<br/>25 Listing Pages<br/>115 KB Gzip JS"]

    H --> J[Validation]
    I --> J

    J --> K[Static HTML Generation]
    J --> L[Canonical URL Validation]
    J --> M[Pagination Integrity]
    J --> N[Automated Tests]

    K --> O[All Checks Passed]
    L --> O
    M --> O
    N --> O

    style A fill:#2563eb,color:#fff,stroke:#1d4ed8
    style O fill:#16a34a,color:#fff,stroke:#15803d
```

### Benchmark Results

| Metric | 9 Notes | 150 Notes |
|---|---:|---:|
| Build Time | 10.98s | 9.21s |
| Peak Build Memory | 402 MB | 436 MB |
| Generated HTML Files | 20 | 208 |
| Listing Pages | 2 | 25 |
| Total Output Size | 605 KB | 3.4 MB |
| Initial JavaScript (Gzip) | 107 KB | 115 KB |
| Build Status | ✅ Passed | ✅ Passed |

### Validation

- ✅ All 150 MDX articles generated successfully
- ✅ All 150 canonical URLs verified
- ✅ All 25 listing pages generated successfully
- ✅ No duplicate or missing notes
- ✅ All seven automated tests passed

### Performance Highlights

- 16.7× more notes with approximately 8.5% higher peak build memory.
- Approximately 7.3% increase in compressed initial JavaScript.
- Individual MDX modules loaded on demand.
- Static HTML generation with React hydration.
- No production application server or database required.

> **Note:** Benchmarks were performed using Node.js 24 with
> preinstalled dependencies, nine original notes and 141 synthetic
> MDX notes. Build times may vary depending on hardware, caching
> and execution environment.

## Checking page source

Publish the entire `dist` directory from `pnpm build`. Avoid a wildcard rewrite to the home page. If using Nginx, use `try_files $uri $uri/ =404` in the site location. The static files use directory URLs ending in a slash. New topic links use paths such as `/topic/linux/1/`. Old query filters still work in the browser but a static server cannot select HTML by query string.

Run `node --test tests/source.mjs` after building with the same environment variables to compare HTTP responses against the files in `dist`.

## Error pages and browser bundles

Run `pnpm build` followed by `pnpm test` with the same environment. Publish the complete output including `404.html`. GitHub Pages and Cloudflare Pages can serve this file for unmatched paths. For Nginx at the domain root add `error_page 404 /404.html;` alongside the site location. Preserve the HTTP 404 status and avoid redirects to the home page.

The production error document includes CSS and the small theme script. It works without the React app. It has no canonical URL and requests no indexing. The browser build separates React and the router into hashed chunks. The renderer uses the temporary Vite manifest to preload the matching MDX or tag module on direct visits. Keep old hashed assets available during a deployment if your hosting setup supports it.

## License

Folio is available under the [MIT License](LICENSE).
