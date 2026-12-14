# into the flesh: portfolio of Maja Rytkowska

A personal portfolio website for my Creative Industries Management studies at SRH University Berlin.

- **Live site:** https://majar05.github.io/portfolio/
- **Miro moodboard:** https://miro.com/app/board/uXjVEPHJ38c=/

Plain HTML, CSS and JavaScript, with no frameworks and no build step.
**Preview:** open the folder in VS Code, right-click `index.html` and choose **Open with Live Server**.


## 1. Concept

My portfolio is based on my moodboard "Into the Flesh": things that feel raw, tender and unfiltered.
The site is a white page with soft grey ASCII art in the background and a retro photo-booth strip
of me in the centre, with cherry red and pink as small accents.
It shows who I am, my CV and three university projects, each on a separate projects page.


## 2. Target audience

My professors and future internship and job contacts in the creative industries.


## 3. Site structure

Every page has the same header (logo + menu: about, projects, cv, contact) and footer
(links to Impressum and privacy policy).

- **Home** (`index.html`)
  - Hero: my name, the photo-booth strip (4 photos, swings when you touch it), a short intro
  - About me: short text, three tags (raw, tender, unfiltered) and a button to my CV
  - Contact: my email with a "copy" button, Instagram and TikTok (@howismaja)
- **Projects** (`projects.html`, "the darkroom"): three film frames. Clicking one opens a pop-up with media and text:
  - LumaSet: screen-recording video
  - The Burning Man Legacy Fund: slideshow of 27 slides (arrows, keyboard or swipe)
  - Into the Flesh: the moodboard image
- **CV** (`cv.html`, "the receipt"): education, activities, skills, tools and languages, printed like a receipt
- **Impressum** (`impressum.html`): legal notice (required in Germany)
- **Privacy policy** (`privacy.html`): Datenschutzerklärung

```
portfolio/
├── index.html, projects.html, cv.html, impressum.html, privacy.html
├── css/
│   ├── main.css        The only CSS file pages load: imports the others + the visual design
│   ├── variables.css   Colours, fonts, sizes, spacing
│   ├── layout.css      Where things sit (mobile first)
│   ├── fonts.css       Loads the fonts from assets/fonts/
│   └── reset.css       Same starting point in every browser
├── js/
│   ├── main.js         Animations, page curtain, project pop-ups, video, slideshow
│   ├── ascii.js        Draws the ASCII art
│   └── vendor/         GSAP (stored locally)
└── assets/
    ├── fonts/          Bagel Fat One + DM Mono and their licences
    ├── images/         booth-1..4.jpg (photo strip)
    ├── projects/       LumaSet video + poster, Burning Man slides, moodboard
    └── icons/          favicon.svg
    (a CV PDF can go in assets/cv/cv.pdf: the download button is hidden for now)
```


## 4. Projects

- **LumaSet** (video): a group project for Digital Media Technology, a web app with filters and lighting that work for every skin tone.
- **The Burning Man Legacy Fund** (slideshow): a marketing analysis and campaign for International Entertainment Marketing, made with Mireta Küling.
- **Into the Flesh** (moodboard): the collage of images and words this whole site is based on.


## 5. Tools

- **Miro:** moodboard
- **VS Code + Live Server:** editing and preview
- **Git, GitHub, GitHub Pages:** versions and publishing
- **Claude Code in VS Code:** writing the code from my prompts
- **Claude chat:** setup help, writing prompts, drafting texts, converting my video and slides for the web
- **GSAP:** animations (stored locally)


## 6. Process

I set up GitHub, VS Code and Git, made my moodboard and turned it into a detailed brief for Claude Code.
After the first version I reviewed everything in Live Server and edited it down: I removed elements that
felt too busy (a pink ticker, a countdown intro, word bubbles, most of the bows), simplified the design
and rewrote the texts in my own words. Since I don't have work experience yet, I used three university
projects and added real media for each.


## 7. Where AI helped / What I decided myself

**What I decided myself**
- The concept and moodboard, and the photo-booth idea
- Fonts and colours
- Which projects to show
- All texts about me
- What to cut when it felt like too much

**Where AI helped**
- Writing and fixing the code
- Suggesting structure and animations
- Explaining each change
- Helping me phrase texts and set up Git and GitHub


## 8. Privacy notes

- Fonts and GSAP are stored locally: no Google Fonts and no CDN.
- No cookies and no tracking.
- My original photos are kept out of the repository (`.gitignore`).
- An Impressum and a privacy policy are included. They give my email as contact, not a postal address.
- The site is online for the duration of the course and will be unpublished after grading.


## 9. How to change things

| What | File | Where |
|------|------|-------|
| Intro text under the photo strip | `index.html` | lines 89–92 |
| Photo-strip pictures | `index.html` | lines 78–81 (photos in `assets/images/`, about 900px wide) |
| About text | `index.html` | line 109 |
| About tags | `index.html` | lines 112–116 |
| Email, Instagram, TikTok | `index.html` | lines 132–148 |
| LumaSet: card picture / video / text | `projects.html` | line 76 / lines 92–94 / line 97 |
| Burning Man: card picture / slides / text | `projects.html` | line 108 / lines 128–156 / line 165 |
| Into the Flesh: card picture / pop-up picture / text | `projects.html` | line 176 / line 191 / line 196 |
| CV sections (education, activities, skills, tools, languages) | `cv.html` | lines 71–117 |
| CV download button (add `assets/cv/cv.pdf` first) | `cv.html` | line 130 |
| Contact details in Impressum / privacy policy | `impressum.html`, `privacy.html` | impressum lines 62–63 and 74–75, privacy lines 64–65 |
| Colours and fonts | `css/variables.css` | lines 12–24 |

Line numbers are correct for this version. If lines are added above, search for the text instead.
Each project appears twice in `projects.html`: as a card on the page and as the pop-up, so change both.
