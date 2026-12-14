# Maja Rytkowska ✦ portfolio

A personal portfolio website for my Creative Industries Management studies at SRH University Berlin.
Live at **https://majar05.github.io/portfolio/**

Plain HTML, CSS and JavaScript. No frameworks, no build step, and no outside services:
the fonts and the animation library are stored in this project.

**Preview:** open the folder in VS Code, right-click `index.html` and choose **Open with Live Server**.


## 1. Concept and audience

**Concept: "a photo-booth keepsake".** The site feels like something you would keep in a box:
a photo-booth strip with a bow on it, lace trims, a printed receipt, film negatives.
It is based on my mood board *INTO THE FLESH*: raw, soft and intimate, lace and ribbons,
womanhood and connection between women, a bit vintage and imperfect, not polished or corporate.

- **Look:** white paper, soft grey "ASCII art" (pictures made of text characters) as a texture
  in the background, and two pops of colour: cherry red and ballerina pink.
- **Type:** *Bagel Fat One* (big, bubbly, fun) for headings, *DM Mono* (a typewriter-like font)
  for text, which matches the ASCII art.
- **Motion:** things sway like fabric, letters scramble like ASCII, the photo strip swings
  when you touch it, and a pink curtain falls between pages. The motion is playful but switches
  off for people who have "reduce motion" turned on.

**Audience**
1. My professors and fellow students, who assess the project.
2. People from the creative industries (agencies, magazines, event and brand teams) who might
   offer me an internship or a project, so the site should show taste and personality quickly.
3. Friends and followers who find me through Instagram or TikTok (@howismaja).


## 2. Site structure

| Page | What is on it |
|------|---------------|
| `index.html` | Home: my name with the photo strip, ribbon ticker, About, Contact |
| `projects.html` | "The darkroom": 3 projects as film frames. Clicking one opens a pop-up sheet |
| `cv.html` | "The receipt": my CV, printed like a photo-booth receipt |
| `impressum.html` | Legal notice (required in Germany) |
| `privacy.html` | Privacy policy (Datenschutzerklärung) |

Every page has the same header (logo + menu) and footer (with links to Impressum and Privacy).

```
portfolio/
├── index.html, projects.html, cv.html, impressum.html, privacy.html
├── css/
│   ├── main.css        The only CSS file pages load. Imports the others + all visual design
│   ├── fonts.css       Loads the two fonts from assets/fonts/
│   ├── variables.css   Colours, font names, sizes, spacing: change the look here
│   ├── layout.css      Where things sit; mobile first, bigger screens from 640px and 1024px
│   └── reset.css       Makes all browsers start from the same defaults
├── js/
│   ├── main.js         Cursor, page curtain, scroll animations, project pop-ups, slideshow
│   ├── ascii.js        Draws the ASCII art (skin-like lines, flowers, lace, flourishes, stars)
│   └── vendor/         GSAP animation library (stored locally, not from a CDN)
└── assets/
    ├── fonts/          Bagel Fat One + DM Mono (.woff2) and their licences
    ├── images/         booth-1..4.jpg (photo strip), projects/ (project pictures)
    ├── photos/         my original photos (not used by the site, kept out of Git)
    ├── icons/          favicon.svg
    └── cv/             put cv.pdf here for the "download cv" button
```


## 3. How to change things

### Project descriptions and pictures (`projects.html`)
Each project appears twice: as a **card** on the page and as a **sheet** (the pop-up).
Change both.

| Project | Card picture | Card text | Pop-up picture | Pop-up text |
|---------|-------------|-----------|----------------|-------------|
| LumaSet | lines 78–79 | line 86 | lines 96–97 | line 100 |
| The Burning Man Legacy Fund | lines 112–113 | line 120 | lines 130–131 | line 134 |
| Into the Flesh | lines 146–147 | line 154 | lines 164–165 | line 168 |

(Line numbers are correct as of this version. If you add lines above, they move down a bit:
search for the project name instead.)

**Adding project pictures**
1. Save the picture in `assets/images/projects/`, e.g. `lumaset.jpg` (about 1200px wide).
2. In `projects.html`, delete the line that starts with `<div class="ascii"`.
3. On the line under it, remove `<!--` at the start and `-->` at the end, so the `<img>` becomes active.
4. Replace `DESCRIBE THE PICTURE` with a short description (for screen readers).

**Changing a description:** replace `(description coming soon)` with your text.
In the pop-up you can add more paragraphs: copy the whole `<p>...</p>` line.

### Other things
- **About text, hero text:** `index.html`, search for `EDIT ME`.
- **CV:** `cv.html`, replace everything in `[square brackets]`.
- **Impressum / Privacy:** fill in `[Street and house number]` and `[Postcode and city]`.
- **Colours and fonts:** `css/variables.css`.
- **A new photo in the strip:** resize to about 900px wide, save in `assets/images/`, change the `src` in `index.html`.

### Animation "switches" you can put on any element
`data-split="chars"` (letters stretch in) · `data-split="lines"` (lines slide up) ·
`data-scramble` (text scrambles in) · `data-pop` (children pop in like stickers) ·
`data-float` (gentle sway).
ASCII art: `<div class="ascii" data-art="flow" data-tone="soft"></div>`
(art: flow, flower, flourish, vine, lace, stars, word, and bow only on the photo strip · tone: grey, soft, pink, red, ink).


## 4. Privacy and technical notes

- **No Google Fonts, no CDN.** Fonts are in `assets/fonts/` and loaded by `css/fonts.css`;
  GSAP is in `js/vendor/`. A visitor's browser only talks to GitHub Pages, which hosts the site.
- **No cookies, no tracking.** Only one small note in the browser's session storage
  (so the curtain knows to open). It's deleted when the tab closes.
- **Accessibility:** a "skip to content" link, one main heading per page, alt texts on photos,
  visible focus outlines, the pop-ups work with the keyboard (Escape closes them),
  and "reduce motion" turns off the big animations.
- **Phones:** every page is designed mobile first. The star cursor only appears on devices with a mouse.
- **Licences:** Bagel Fat One and DM Mono use the SIL Open Font License (files in `assets/fonts/`).
  GSAP 3.13 is free to use under the GreenSock Standard License.


## 5. Where AI helped / What I decided myself

I built this site together with an AI coding assistant (Claude by Anthropic). This is how we
split the work.

<!-- EDIT ME: check this section and change anything that isn't accurate -->

**What I decided myself**
- The idea and the mood: my mood board *INTO THE FLESH* (lace, bows, womanhood, raw and intimate),
  and that the site must feel handmade and retro, **not** like a generic AI website.
- The main features: a photo-booth strip in the centre that rotates about 40° on hover,
  a star cursor, ASCII art in the background that reacts to the mouse, a marquee,
  page transitions, and a fun contact moment.
- The design choices: white background, Bagel Fat One as the display font, cherry red +
  ballerina pink as the accents, soft greys for the ASCII art.
- The inspiration (fradesign.it, tigranz.com, the photo-booth and ASCII references I collected).
- The content: my photos, my projects (LumaSet, The Burning Man Legacy Fund, Into the Flesh),
  my contact details and social media.
- The rules: plain HTML/CSS/JS, GitHub Pages, mobile friendly, accessible, and (following my
  professor's brief) no external fonts or libraries, plus an Impressum and a privacy policy.
- Reviewing every step and asking for changes.

**Where AI helped**
- Turning my direction into a concrete design plan (layout, motion ideas such as the
  photo-booth countdown, the curtain transition and the receipt CV).
- Writing most of the HTML, CSS and JavaScript, including the ASCII art engine (`js/ascii.js`)
  and the GSAP animations (`js/main.js`).
- Resizing my photos for the web and downloading the fonts and GSAP into the project.
- Placeholder texts (About, hero line) and first drafts of the Impressum and privacy policy,
  which I need to check and complete.
- Testing the pages on desktop and phone sizes and fixing bugs.
