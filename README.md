# Portofolio

Personal site of Mochamad Fachri Alfaridzi. Static, built with Astro, Three.js and GSAP.

## Run it

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # type check and production build
```

## Change the content

| What | Where |
| --- | --- |
| Name, contact, experience, skills, certificates, notes | `src/lib/content.ts` |
| Projects | `src/lib/work.ts` |
| Competitions | `src/data/competitions.json` and `src/lib/results.ts` |
| Kaggle rank and activity | `src/data/kaggle.json` |
| Project pictures | `src/assets/work/`, texts in `src/data/pictures.json` |
| Portrait and photo strip | `src/assets/dummy/`, keep the file names |

Lines marked `dummy` are sample content and still need the real text.

## Work on it

`main` is always ready to deploy. Small edits go straight to `main`; bigger ones use a short branch such as `feat/notes` and a pull request.

Commits are short and semantic: `feat: add notes page`, `fix: menu on phones`, `content: update experience`, `chore: bump astro`.

## Deploy

Railway builds the `Dockerfile` and serves the site with Caddy. Connect this repository in Railway and it deploys on every push to `main`.
