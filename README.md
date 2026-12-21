# Folio

Folio is a small website for sharing notes. Write each note in its own file. Folio puts the newest notes first, gives each one a link and groups them by topic.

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

Folio uses the first part of your note as a short preview for search results. To write your own, add a line such as `description: A quiet ride to the lake.` just below the date.

## Find your way around

| Address | What opens |
| --- | --- |
| `/` or `/page/1` | The newest notes |
| `/page/2` | The next six notes, if available |
| `/tag` | All topics and their note counts |
| `/notes/my-first-ride` | Your example note |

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

| Setting | Value |
| --- | --- |
| Build command | `pnpm build` |
| Build output directory | `dist` |
| NODE_VERSION | `24` |
| SITE_URL | Your full website address starting with https:// |

After you publish, open a note and refresh the page to check its link. Future changes you save to the connected GitHub branch will start a new build.

- For github pages refer `.github` folder

## If something goes wrong

- **A note is missing.** Check that the file ends in `.mdx` and sits directly inside **notes**. Check the date and both lines of dashes.
- **Two notes have the same link.** Give one file a different name. Spaces and dashes can produce the same link.
- **A page says 404.** Open **Back to home**. That page may no longer exist after you removed a note.
- **The live site still shows old notes.** Make sure the latest build finished and you uploaded the new **dist** folder.

## License

Folio uses the [MIT License](LICENSE). You can use, change and share the project. Keep the copyright and license text with copies you share.

