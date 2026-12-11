# Portfolio: skeleton

A plain HTML/CSS/JS single-page portfolio. No frameworks, no build step.
**To view it, open `index.html` in a browser.**

This is a structural skeleton: the styling is intentionally minimal and neutral, ready for your own visual design.

## Structure

```
portfolio/
├── index.html          All page content (one page, 7 sections)
├── css/
│   ├── main.css        Entry point: imports the files below, base styles,
│   │                   and EMPTY marked sections for your visual design
│   ├── reset.css       Modern CSS reset (rarely needs editing)
│   ├── variables.css   Design tokens: colors, fonts, sizes, spacing
│   └── layout.css      Layout only: containers, grids, nav, breakpoints
├── js/
│   └── main.js         Mobile menu, smooth scroll, footer year, form stub
└── assets/
    ├── images/         Profile photo, project screenshots, OG image
    ├── icons/          Favicon and icons
    └── cv/             Your CV as cv.pdf
```

## Where to edit what

| I want to…                              | Edit                                       |
|-----------------------------------------|--------------------------------------------|
| Change text, projects, jobs, links      | `index.html`                               |
| Change colors, fonts, spacing           | `css/variables.css`                        |
| Add visual design (hover, shadows, etc.)| `css/main.css` → "YOUR VISUAL DESIGN STARTS HERE" |
| Change columns or breakpoints           | `css/layout.css`                           |
| Change page title, description, sharing | `<head>` in `index.html`                   |
| Make the contact form send email        | Comment above `<form>` in `index.html`, then delete block 4 in `js/main.js` |

## Replacing placeholder content

All placeholder text is in square brackets, e.g. `[Your Name]`, `[Project Title 1]`,
`[you@example.com]`. Search for `[` in `index.html` to find them all. Body text uses
lorem ipsum.

- **Images:** add files to `assets/images/` (see `placeholder.txt` there for the
  expected names), and update each image's `alt` text to describe it.
- **Projects:** each project is one `<article class="project-card">`. Copy or delete
  whole articles to get 3 to 6 cards. Replace the `href="#"` links with real URLs.
- **Timeline:** each entry is one `<li class="timeline__item">`. Update the
  `datetime` attributes too (format `YYYY-MM`).
- **Favicon:** add `assets/icons/favicon.svg` (or change the `<link rel="icon">`).
- **CV:** add `assets/cv/cv.pdf`.

## Class naming (BEM)

Classes follow `block__element--modifier`:

- `.project-card` is the block
- `.project-card__title` is an element inside it
- `.button--primary` is a variation

State classes use `is-` (e.g. `.nav.is-open`). Classes prefixed `js-` (e.g. `.js-year`)
are used by JavaScript; don't style them.

## Breakpoints (mobile-first)

| Name    | Min width       | Changes                                      |
|---------|-----------------|----------------------------------------------|
| Mobile  | (default)       | 1 column, hamburger menu                     |
| Tablet  | 40em / 640px    | 2 project columns, About side by side        |
| Desktop | 64em / 1024px   | 3 project columns, full nav, 2-column Contact |

## Accessibility already built in

- "Skip to content" link (press Tab on page load)
- One `h1`, then `h2` per section, `h3` inside
- Labels on all form fields, alt text on all images
- Visible `:focus-visible` outline (keep it when restyling)
- Hamburger button uses `aria-expanded`; Escape closes the menu
- Respects "reduce motion" system settings
- Nav still works with JavaScript turned off
