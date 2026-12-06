# Digital Library & Information Hub — AB English Program

A static, front-end-only digital library for the AB English Program. The site is
built with plain HTML5, CSS3, and vanilla JavaScript. No frameworks, backend,
database, accounts, or payments are used.

## Current status

| Stage | Scope | Status |
| --- | --- | --- |
| Stage 1 | Project structure and homepage visual design | Complete |
| Stage 2 | Homepage data, search, browsing, and book details modal | Complete |
| Stage 3 | Catalogue page with search, filters, sorting, and shared modal | Complete |
| Stage 4 | Collections, Resources, About, Contact, Help, Privacy, and book detail pages | Complete |
| Stage 5 | Expanded catalogue records, custom SVG covers, local reading copies, and MLA citation helper | Complete |
| Stage 6 | Print stylesheet, accessibility polish, and cross-page QA (`http://` and `file://`) | Complete |

All primary pages, local reading copies, and interactive features are complete, and every internal link in the header, footer, and catalogue resolves to a real page.

## Open the site

No local server is required. Open `index.html` in a browser by double-clicking
it, or use VS Code Live Server if you prefer.

To serve it locally with Python instead:

```powershell
cd C:\Users\NEC\ab-english-digital-library
python -m http.server 8123
```

Then open <http://localhost:8123/>.

The library records live in `data/library-data.js`, which is loaded with a normal
`<script>` tag. This is why the site also works through `file://`; browsers block
`fetch()` requests for local JSON files, but ordinary script files load normally.

## What works

### Homepage

- Featured books are rendered from `data/library-data.js` instead of being
  hard-coded in the HTML.
- The hero search matches titles, authors, categories, resource types,
  descriptions, keywords, and publication years, and shows results on the page.
- `Browse Library`, `View All`, and the category cards lead to the catalogue.
- Clicking a book opens a details modal with its cover, description, formats,
  availability, and rights note. The modal closes with the close button, the
  backdrop, or the Escape key, and returns focus to the book that opened it.
- The header mobile menu, skip link, focus states, and dynamic copyright year
  work site-wide.

### Catalogue

- Displays every resource in the shared data file, with a total count.
- Live search with a short debounce, plus a submit action that scrolls to results.
- Category, resource-type, and format filters generated from the data, so new
  records automatically add new filter options.
- Active-filter chips with individual remove buttons and a "Clear all" action.
- Sorting by title A–Z/Z–A, author A–Z, and recently/earliest added.
- A shareable URL keeps `q`, `category`, `type`, `format`, and `sort` values.
- Empty states appear when nothing matches, with a one-click reset.
- The same book-details modal is reused through `js/book-modal.js`.

### Interior pages

- **Collections** groups the catalogue into six reading paths and fills each
  card with a live count from the shared data.
- **Resources & Guides** provides three starting guides, a four-part study
  toolkit, and quick links to filtered catalogue views.
- **About** explains the library's purpose, record standards, and open-access
  model.
- **Contact** validates a message in the browser and prepares a `mailto:` draft;
  it does not post to a server. The displayed contact details are clearly marked
  as samples to replace before publishing.
- **Help Center** includes 25 searchable questions across six topics, expand and
  collapse controls, Escape-to-close behavior, and MLA-style citation examples.
- **Privacy Policy** documents the static site's data practices, including the
  Google Fonts request and the `mailto:` contact flow.
- **Book details** (`pages/book-details.html?id=...`) renders a full record with
  metadata, formats, availability, rights, access actions, related titles, and a
  not-found state for missing or unknown ids.

## Project structure

```text
ab-english-digital-library/
├── index.html                  Homepage
├── README.md
├── css/
│   ├── style.css               Design tokens, layout, components
│   └── responsive.css          Tablet and phone adjustments
├── js/
│   ├── main.js                 Site-wide navigation and copyright year
│   ├── search.js               Shared data loader and search helpers
│   ├── book-modal.js           Shared book details modal
│   ├── homepage.js             Homepage search and featured books
│   ├── catalogue.js            Catalogue search, filters, and sorting
│   ├── collections.js          Live collection counts
│   ├── contact.js              Contact form validation and mailto draft
│   ├── help.js                 Help search, sections, and expand controls
│   └── book-details.js         Standalone resource record renderer
├── data/
│   └── library-data.js         Sample library records
├── assets/
│   ├── book-covers/            Custom SVG cover placeholders
│   └── images/                 Logo and hero background
├── materials/
│   ├── ebooks/
│   ├── journals/
│   ├── literature/
│   ├── grammar/
│   └── study-guides/
└── pages/
    ├── catalogue.html          Library catalogue
    ├── collections.html        Curated reading paths
    ├── resources.html          Study guides and toolkit
    ├── about.html              About the library
    ├── contact.html            Contact form and library desk
    ├── help.html               Searchable Help Center
    ├── privacy.html            Privacy policy
    └── book-details.html       Standalone resource record
```

## Library data

`data/library-data.js` assigns a `window.LIBRARY_DATA` object with a `resources`
array. Each record uses this shape:

```js
{
  id: "pride-and-prejudice",
  title: "Pride and Prejudice",
  author: "Jane Austen",
  category: "Fiction",
  resourceType: "eBook",
  description: "Short summary...",
  cover: "assets/book-covers/pride-and-prejudice.svg",
  publicationYear: 1813,
  keywords: ["classic literature", "novel"],
  format: ["PDF", "ePUB"],
  availability: "Catalogue record available",
  rights: "Public domain",
  readUrl: null,
  downloadUrl: null,
  featured: true,
  dateAdded: "2026-11-18",
  placeholder: true
}
```

- Cover artwork is original placeholder art, not scanned book covers.
- Bibliographic details for public-domain classics are real; the remaining
  records are sample teaching content.
- `availability` describes the record, not a guaranteed reading copy.
  `readUrl` and `downloadUrl` are `null` for now, so the details modal and the
  standalone page show a "Reading copy coming soon" note instead of a dead
  action.
- `search.js` exposes `window.LibraryAPI` with `load()`, `search()`, and
  `resolvePath()`.
- `book-modal.js` exposes `window.BookModal` with `open(book, trigger)`,
  `close()`, and `isOpen()`.

## URLs

Catalogue filters can be linked directly:

```text
pages/catalogue.html?q=poetry
pages/catalogue.html?category=Poetry
pages/catalogue.html?type=Study%20Guide
pages/catalogue.html?format=ePUB
pages/catalogue.html?sort=title-desc
```

Multiple filter values can be supplied by repeating the parameter, for example
`?category=Poetry&category=Grammar`.

A standalone record uses the record id:

```text
pages/book-details.html?id=the-waste-land
```

The catalogue, homepage search results, and related-title cards all link to this
page. Missing or unknown ids produce a friendly not-found state.

## Design reference

The visual system follows the supplied homepage reference:

| Token | Value |
| --- | --- |
| Navy | `#123B68` |
| White | `#FFFFFF` |
| Beige | `#F5F3E8` |
| Green | `#EEF4E9` |
| Lavender | `#F0ECF8` |
| Blue | `#DCE6F5` |
| Text | `#14233D` |
| Muted gray | `#666666` |
| Footer | `#E9EDF1` |

Headings and navigation use Poppins; body copy uses Inter. The main content width
is approximately 1350px. The interior pages share one page-banner pattern, and
the layout remains desktop-first with tablet and phone adjustments.

## Before publishing

- Replace the sample contact details in `pages/contact.html` and the sample
  address in `js/contact.js` with the program's official information.
- Add real reading copies and set `readUrl` or `downloadUrl` in
  `data/library-data.js` before advertising downloads.
- Replace the placeholder cover art and sample records with final materials.
- Review the privacy policy if analytics, embedded media, or server-side forms
  are added later.
- Self-host the Google Fonts files if the deployment must avoid third-party
  requests.
