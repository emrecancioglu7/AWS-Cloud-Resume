// Runs after `vite build` + `vite build --ssr` (see package.json "build"). Writes one static HTML
// page per language plus the generated sitemap and llms.txt files into dist/.
//   dist/index.html -> "/"   (English)
//   dist/tr.html    -> "/tr" (Turkish; deploy-web.yml uploads it to the extensionless S3 key "tr")
//   dist/404.html   -> unknown addresses, with the status 404 (custom error response in CloudFront)
//   dist/admin.html -> "/admin" and the pages below it: only the app, nothing to index
//   dist/publications/<slug>.html -> "/publications/<slug>" (same extensionless-key upload)
//   dist/services/<slug>.html, dist/tr/hizmetler/<slug>.html -> the service pages, in the same way
//   dist/services.html, dist/tr/hizmetler.html, ... -> the lists of services, projects and publications
//   dist/articles.html, dist/articles/<slug>.html, dist/tr/yazilar.html, dist/tr/yazilar/<slug>.html -> the articles
//   dist/projects/<slug>.html, dist/tr/projeler/<slug>.html -> the project pages
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { checkPrerenderedPage } from "./check-prerender.mjs";

const root = new URL("../", import.meta.url);
const dist = (file) => new URL(`dist/${file}`, root);
const ssr = await import(new URL("dist-ssr/entry-server.js", root).href);

const template = await readFile(dist("index.html"), "utf8");
for (const marker of ['<html lang="en">', "<!--app-head-->", "<!--app-html-->"]) {
  if (!template.includes(marker)) throw new Error(`dist/index.html is missing the "${marker}" prerender marker`);
}

const fill = (lang, head, body) => template.replace('<html lang="en">', `<html lang="${lang}">`).replace("<!--app-head-->", head).replace("<!--app-html-->", body);
const page = (file, lang, head, url, facts) => {
  const html = fill(lang, head, ssr.render(url));
  return { file, html, problems: checkPrerenderedPage(html, facts) };
};

const pages = [
  page("index.html", "en", ssr.buildHead("en"), ssr.pagePath("en"), ssr.pageFacts("en")),
  page("tr.html", "tr", ssr.buildHead("tr"), ssr.pagePath("tr"), ssr.pageFacts("tr")),
  ...ssr.publicationSlugs.map((slug) =>
    page(`publications/${slug}.html`, "en", ssr.buildPublicationHead(slug), ssr.publicationPath(slug), ssr.publicationFacts(slug)),
  ),
  ...ssr.listAddresses.map((path) => page(`${path.slice(1)}.html`, ssr.listFacts(path).lang, ssr.buildListHead(path), path, ssr.listFacts(path))),
  ...ssr.articleAddresses.map((path) => page(`${path.slice(1)}.html`, ssr.articleFacts(path).lang, ssr.buildArticleHead(path), path, ssr.articleFacts(path))),
  ...ssr.serviceAddresses.map((path) => page(`${path.slice(1)}.html`, ssr.serviceFacts(path).lang, ssr.buildServiceHead(path), path, ssr.serviceFacts(path))),
  ...ssr.projectAddresses.map((path) => page(`${path.slice(1)}.html`, ssr.projectFacts(path).lang, ssr.buildProjectHead(path), path, ssr.projectFacts(path))),
];

// Checked before writing anything, so a failed build never leaves a half-updated dist/ behind.
const failures = pages.filter((p) => p.problems.length > 0);
if (failures.length > 0) {
  const report = failures.map((p) => `  dist/${p.file}:\n${p.problems.map((msg) => `    - ${msg}`).join("\n")}`).join("\n");
  console.error(`Prerender check failed — crawlers would get a broken page:\n${report}`);
  process.exit(1);
}

for (const { file, html } of pages) {
  await mkdir(dirname(fileURLToPath(dist(file))), { recursive: true });
  await writeFile(dist(file), html);
}

await writeFile(dist("404.html"), fill("en", ssr.buildNotFoundHead(), ssr.render("/404")));
await writeFile(dist("admin.html"), fill("en", '<title>Admin | Emre Çancıoğlu</title>\n    <meta name="robots" content="noindex" />', ""));
await writeFile(dist("sitemap.xml"), ssr.buildSitemap());
await writeFile(dist("llms.txt"), ssr.buildLlmsTxt());
await writeFile(dist("llms-full.txt"), ssr.buildLlmsFullTxt());
// What the assistant answers from (apps/api/src/routes/chat.ts)
await mkdir(dist("chat/"), { recursive: true });
for (const lang of ["en", "tr"]) await writeFile(dist(`chat/${lang}.json`), JSON.stringify(ssr.chatKnowledge(lang)));
await rm(new URL("dist-ssr/", root), { recursive: true, force: true });

console.log(`prerendered + checked ${pages.length} pages; wrote sitemap.xml, llms.txt, llms-full.txt, chat/*.json`);
