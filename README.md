# Shobirin - Personal Portfolio

A personal portfolio for **Ahmad Khoirul Shobirin** (*Shobirin*), a Computer
Science student at BINUS University, built for internship applications.

Built with **plain HTML, CSS, and vanilla JavaScript only** — no framework,
no build step, no package manager. Dark theme, editorial typography,
restrained accent color.

## Sections

1. Navbar
2. Hero (with portrait photo)
3. Featured Projects
4. About
5. Skills
6. Currently Exploring
7. Education
8. Contact
9. Footer

## Getting started

There's nothing to install and nothing to build. Just open the file:

```
index.html
```

directly in your browser, or serve the folder with any static file server,
for example:

```bash
# Python 3
python3 -m http.server

# Node's `serve` package (if you have it)
npx serve .
```

Then visit `http://localhost:8000` (or whichever port your server prints).

## Project structure

```
website/
├─ index.html         # all page content and structure
├─ css/
│  └─ style.css       # all styling — colors, fonts, spacing, layout, responsive rules
├─ js/
│  └─ script.js       # small interactive behaviors (see below)
├─ favicon.svg
├─ profile.jpg         # ← put your photo here (not included yet)
└─ projects/
   ├─ README.md
   ├─ project-crypto.png          # ← put screenshots here (not included yet)
   ├─ project-nlp.png
   └─ project-face-detection.png
```

There is no `src/`, no `node_modules/`, and no config files — everything
that used to be spread across a React/TypeScript/Vite/Tailwind project now
lives in these three files: `index.html`, `css/style.css`, `js/script.js`.

## Editing your content

Because this is now a plain static site, all content lives directly in
**`index.html`** as regular HTML — there is no separate data file. To change
text, update the relevant tag in `index.html` directly. For example:

- Your name / hero text → inside `<section id="top" class="hero">`
- Projects → inside `<section id="projects" class="section">`
- Skills → inside `<section id="skills" class="section">`
- Contact links → inside `<section id="contact" class="section">`
