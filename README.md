# Skylark by her

[Read The Heights Issue](https://skylarkbyher.vercel.app/)

Skylark is an independent digital magazine about women reaching new heights. Issue 02 features eight stories across adventure, culture, sport, society and the natural world. Readers can browse by topic, switch between grid and list views, search both issues and save articles locally.

## Preview locally

Run this command from the repository root with Python 3 installed.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Open [the local homepage](http://127.0.0.1:8000/). There is no build step or package installation.

## Edit the magazine

- `dist/issue.js` holds the current stories, illustrations and source links. Keep each article ID stable so links and bookmarks continue to work.
- `dist/stories.js` and the numbered JPEGs contain Issue 01. Its numeric links and saved stories depend on the original array order.
- `dist/app.js` handles navigation, cover selection, search, bookmarks and the grid/list switch. The first story is the cover. The features array determines the carousel order.
- `dist/index.html` and `dist/style.css` define the masthead, icon set, typography and responsive layout. The script renders trusted editorial HTML.
- `dist/dm-sans.woff2` is the locally hosted DM Sans variable font. Its SIL Open Font License is in `dist/OFL.txt`.

## Check changes

Open the homepage on desktop and mobile. Use the arrow buttons or swipe to move between features. Open a story, save it and reload. Verify it appears in the saved list. Search for “Junko” and “Gebru” to check both issues. Test the previous issue at `/#Archive` and the original cover at `/#0`.

## Publishing

Publish only the contents of `dist/` as static files. Vercel production and the [Sites demo](https://skylark-tech-journal.puniyaldev.chatgpt.site) are deployed separately from GitHub. Browser bookmarks are specific to a device, browser and domain.

## Images

Issue 02 uses AI-generated editorial illustrations. These are visual interpretations of the stories and do not establish the appearance of any historical subject.

Issue 01 uses [Unsplash](https://unsplash.com/license) photographs.

[Cover](https://images.unsplash.com/photo-1534528741775-53994a69daeb) ·
[Chip design](https://images.unsplash.com/photo-1518770660439-4636190af475) ·
[Mentoring](https://images.unsplash.com/photo-1497366754035-f200968a6e72) ·
[Privacy](https://images.unsplash.com/photo-1550751827-4bd374c3f58b) ·
[Wearables](https://images.unsplash.com/photo-1581091226825-a6a2a5aee158) ·
[Meeting notes](https://images.unsplash.com/photo-1516321318423-f06f85e504b3) ·
[Career breaks](https://images.unsplash.com/photo-1515378791036-0648a3ef77b2) ·
[Astronomy](https://images.unsplash.com/photo-1451187580459-43490279c0fa)
