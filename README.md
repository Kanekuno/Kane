# Anime Archive

A complete personal anime ratings and reviews website that works without Hostinger, a paid server, a database, or a build step.

## Open it

1. Extract the ZIP.
2. Open `index.html` in a browser.

Everything works locally, including search, filtering, review popups, favorites, and the collection editor.

## Main features

- Responsive poster grid inspired by modern anime streaming catalogs
- Anime name and personal rating below every poster
- Search, status filters, genre filters, and sorting
- Automatic collection statistics
- Top-rated section
- Full review modal
- Favorites view
- Browser-local collection editor
- Add, edit, and delete anime
- JSON import and export
- Missing-poster fallback
- Mobile navigation and responsive two-column mobile grid
- No external libraries or paid services

## Add anime by editing the file

Open `data.js`, copy an existing anime object, and change its values.

```js
{
  id: "unique-anime-id",
  title: "Anime Name",
  poster: "assets/posters/anime-name.jpg",
  rating: 8.7,
  status: "Completed",
  favorite: false,
  year: 2026,
  genres: ["Fantasy", "Action"],
  review: "Write your personal review here.",
  recommended: true,
  pros: ["Strong animation"],
  cons: ["Slow beginning"],
  dateAdded: "2026-07-12"
}
```

The page creates cards automatically from this list.

## Change a poster

1. Put a JPG, PNG, WEBP, or SVG file inside `assets/posters/`.
2. Open `data.js`.
3. Change the anime's `poster` value:

```js
poster: "assets/posters/your-poster.jpg"
```

## Use the visual editor

Click **Edit Collection** on the website.

Changes made there are saved in your browser with `localStorage`. They do not rewrite `data.js`, so use **Export JSON** to make a backup.

Use **Reset Sample Data** to discard browser edits and restore the original `data.js` collection.

## Change the site name

Search these files for `Anime Archive`:

- `index.html`
- `README.md`

Change the visible text and the page `<title>`.

## Change the accent color

Open `styles.css` and edit:

```css
--accent: #8b7cff;
--accent-2: #6a5cf2;
```

## Put it online without paying

This is a static website, so it can be deployed on static hosting platforms. Common options include GitHub Pages, Netlify, Cloudflare Pages, or Vercel. Current free-plan limits can change, so review the platform's current terms before choosing one.

For GitHub Pages:

1. Create a GitHub repository.
2. Upload all extracted files.
3. Open the repository's **Settings → Pages**.
4. Select the main branch and root folder.
5. Save and wait for the Pages link.

No backend is required.
