// The only host with DNS + a TLS certificate — "www." has neither, so never use it in absolute URLs.
export const SITE_URL = "https://emrecancioglu.com";

// Shown in the footer and emitted as dateModified / sitemap <lastmod>. Bump it when the resume
// content changes (not on every deploy — it's meant to reflect the content, not the build).
export const LAST_UPDATED = "2026-12-27";

// Their own sitemap dates: a <lastmod> that changes without a change to the document teaches search
// engines to ignore it. Bump one only when the PDFs, src/data/publications.ts src/data/servicePages.ts or src/data/projectPages.ts change.
export const RESUME_PDF_UPDATED = "2026-09-29";
export const PUBLICATIONS_UPDATED = "2026-12-27";
export const SERVICES_UPDATED = "2026-12-27";
export const PROJECTS_UPDATED = "2026-12-27";
