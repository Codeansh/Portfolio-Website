## Live Website https://shivansh-pathak.netlify.app/

![The first screen of the portfolio: the headline "Nobody should have to wait for data" over a rolling sea of 3D rows](docs/screenshot.png)

Built with Next.js, React and three.js.

## Run it

```bash
npm install
npm run dev
```

## Where things are

| Path | What it holds |
| --- | --- |
| `lib/content.ts` | All the work, projects, skills and links |
| `app/` | The page, its metadata and the stylesheet entry point |
| `components/` | Panels, demo cards, search, animated text and the 3D canvas |
| `lib/search.ts` | What the search finds, and which 3D rows light up for it |
| `public/Shivansh-Pathak-Resume.pdf` | The public resume. Leave the phone number out when replacing it |
| `lib/motion.ts` | Scroll and cursor behaviour outside the 3D layer |
| `lib/scene/` | The 3D layer: shapes, camera views, shaders and the frame loop |
| `styles/` | One file per part of the page |
