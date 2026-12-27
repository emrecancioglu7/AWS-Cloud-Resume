# apps/web

The public site and the admin panel of [emrecancioglu.com](https://emrecancioglu.com): Vite, React 19, TypeScript and Tailwind CSS v4.

```bash
npm install
npm run dev              # http://localhost:5173
npm run test             # Vitest
npm run lint             # oxlint
npm run build            # type check, build, prerendering and its checks
```

These need Google Chrome and are run by hand; their output is committed:

```bash
npm run og-images        # share images of the resume and the icons
npm run article-images   # share images of the articles (-- <slug> for one)
npm run sprites          # machine pictures from the 3D models
npm run environment      # reflections of the 3D scene
```

| Folder | Contents |
|---|---|
| `src/data/` | All texts: resume, services, projects, publications and articles, in English and Turkish |
| `src/pages/`, `src/sections/` | Pages, and the sections of the home page |
| `src/scenes/`, `src/three/` | Animated 2D scenes and the 3D plant |
| `src/seo/` | Titles, structured data, sitemap and llms files |
| `src/auth/`, `src/pages/admin/` | Login and the admin panel |
| `scripts/` | Prerendering, its checks and the image generators |

Conventions and the checklist for updating the resume are in [`CLAUDE.md`](../../CLAUDE.md).
