# Skylark

[Read Issue 01](https://skylark-tech-journal.puniyaldev.chatgpt.site)

Skylark is a mobile-first magazine about women in technology. The first issue includes eight articles across AI, technology, careers and culture. Readers can search the full text, filter by topic and bookmark stories in their browser.

## Preview locally

Run this command from the repository root with Python 3 installed.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Open [the local homepage](http://127.0.0.1:8000/). There is no build step or package installation.

## Edit the issue

- `dist/index.html` contains the page structure, navigation icons and responsive styles.
- `dist/stories.js` contains the articles. Each entry starts with its topic, title and introduction, followed by the body paragraphs. Only use trusted HTML in these fields.
- `dist/app.js` renders the cover, article pages, topic lists, search and bookmarks. Update the homepage headline here if you change the cover story.
- `dist/0.jpg` through `dist/7.jpg` are the article photographs. The number matches the article’s array index, starting with the cover at zero.

Keep the story order stable to preserve links and bookmarks. When adding stories, update the route range, next-story calculation and search prompt in `dist/app.js`.

## Check changes

Open the cover story, save it, reload and open the bookmark icon in the header. Search for “Gebru” to find the cover story again. Check that each topic shows its own articles and that the cover stacks vertically on a narrow screen.

## Publishing

The public demo is hosted separately on Sites. Pushing to this private repository does not automatically update the demo. The complete static website is in `dist/`.

## Photography

The issue uses [Unsplash](https://unsplash.com/license) photographs. The current cover is provisional.

[Cover](https://images.unsplash.com/photo-1534528741775-53994a69daeb) ·
[Chip design](https://images.unsplash.com/photo-1518770660439-4636190af475) ·
[Mentoring](https://images.unsplash.com/photo-1497366754035-f200968a6e72) ·
[Privacy](https://images.unsplash.com/photo-1550751827-4bd374c3f58b) ·
[Wearables](https://images.unsplash.com/photo-1581091226825-a6a2a5aee158) ·
[Meeting notes](https://images.unsplash.com/photo-1516321318423-f06f85e504b3) ·
[Career breaks](https://images.unsplash.com/photo-1515378791036-0648a3ef77b2) ·
[Astronomy](https://images.unsplash.com/photo-1451187580459-43490279c0fa)
