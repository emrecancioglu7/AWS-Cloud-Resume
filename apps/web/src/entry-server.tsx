// Server entry used only at build time by scripts/prerender.mjs: renders the public pages to
// static HTML so crawlers and link-preview bots that don't run JavaScript still get the full
// resume. The browser entry (main.tsx) then renders over it with createRoot.
import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import App from "./App";
import { LanguageProvider } from "./i18n/LanguageContext";
import { loadArticle } from "./pages/articleRoute";
import { ThemeProvider } from "./theme/ThemeContext";

await loadArticle();

export function render(url: string) {
  return renderToString(
    <StrictMode>
      <StaticRouter location={url}>
        <LanguageProvider>
          <ThemeProvider>
            <App />
          </ThemeProvider>
        </LanguageProvider>
      </StaticRouter>
    </StrictMode>,
  );
}

export {
  articleAddresses,
  articleFacts,
  buildArticleHead,
  buildHead,
  buildListHead,
  buildLlmsFullTxt,
  buildLlmsTxt,
  buildNotFoundHead,
  buildProjectHead,
  buildPublicationHead,
  buildServiceHead,
  buildSitemap,
  chatKnowledge,
  listAddresses,
  listFacts,
  pageFacts,
  pagePath,
  projectAddresses,
  projectFacts,
  publicationFacts,
  publicationSlugs,
  serviceAddresses,
  serviceFacts,
} from "./seo/site";
export { publicationPath } from "./data/publications";
