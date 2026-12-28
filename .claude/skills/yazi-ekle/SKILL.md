---
name: yazi-ekle
description: Put an approved article draft from ~/Documents/Yazi-Taslaklari on emrecancioglu.com locally, in both languages, with cover, scenes, share images and checks. Use only after the owner has approved the draft ("onaylıyorum, siteye ekle"). Does not commit or push.
argument-hint: "[Türkçe dosya adı; boşsa onay bekleyen taslak]"
---

# Put an approved article on the site

Draft: $ARGUMENTS

Speak Turkish with the owner. Work locally only: never commit or push, the owner does that (the weekly task has a script that commits; it says so). Leave uncommitted changes that are not yours as they are (`git status` first).

## 1. The draft

Take the named draft, or the only row marked "taslak" in `~/Documents/Yazi-Taslaklari/KONULAR.md`; ask if there are several. Typing this command with a draft's name counts as approval. If you came here on your own and the owner has not approved the text, stop and ask. Do not change approved sentences; if one is wrong, say so and ask.

Read `notlar/<slug>.md` beside the draft (it describes the new moving pictures) and the "Articles" paragraph in `CLAUDE.md`.

## 2. Text (in `apps/web`)

1. `node .claude/skills/yazi-ekle/convert.mjs <id> <turkish file> <english file>` from the root of the repo; `id` is a short camelCase name. It checks both files, adds the text at the top of `articleTexts.tr.ts` and `articleTexts.en.ts`, and prints the entry for `articles.ts`.
2. `src/data/articles.ts`: add the id to `ArticleId`, new names to `ArticleSceneName`, and the entry as the first in `articles`, with today's date as `published` and `updated`.
3. If a table also feeds a scene, move it to `articleTables.ts`.

Lists, sitemap, llms.txt, upload and links from the service and publication page follow by themselves.

## 3. Moving pictures (`src/scenes/article/`)

- Look at `oee.tsx`, `maintenance.tsx` and `parts.tsx` first, and build from the same parts and machine sprites. A cover follows `covers.tsx`.
- Every word goes into `text.ts` in both languages. Colours come from the CSS variables. Texts are 12px or more on a phone.
- With reduced motion there is a finished still picture (last phase of `usePhase`). What the visitor picks stays.
- Register it in `index.tsx`, and give it its measured height in `SCENE_ROOM` (`pages/Article.tsx`); names that never move by themselves also go into `STILL`.
- Do not edit `src/scenes/text.ts`; it belongs to the other sections.

## 4. Share images

`npm run article-images -- <slug>` for the Turkish and for the English slug, then look at both: the title must not touch the picture.

## 5. Checks

- `npx tsc -b`, `npm run lint`, `npx vitest run --maxWorkers=5`, `npm run build`. Timeouts in unrelated tests usually mean a busy computer: run those files again alone.
- Start `npx vite preview --host 127.0.0.1 --port 4332 --strictPort` in the background and run `node .claude/skills/yazi-ekle/shots.mjs http://127.0.0.1:4332 <scratch folder> <dark|light|reduce> /tr/yazilar/<slug> /articles/<slug>` once per mode. It takes every scene at 1280 and 390 pixels: "needs" must equal "room", overflow must be 0, and there must be no errors. Look at the pictures yourself. Stop the preview you started.
- Update `CLAUDE.md` only if a rule changed.

## 6. Hand over

Set the row in `KONULAR.md` to "eklendi". In Turkish: the two addresses, what the moving pictures show, what was checked and what was not, whether files of other work are also uncommitted, and the date of the article in case it is published on another day. After the owner has pushed: wait until the deploy has finished, check both addresses live, then offer the LinkedIn text.
