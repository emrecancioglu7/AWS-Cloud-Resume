import { lazy, Suspense, type ComponentType } from "react";

// The page of an article loads apart from the rest, because the texts of all articles would slow down the home
// page. A visitor who opens an article directly must not lose its prerendered text meanwhile, so main.tsx waits
// for loadArticle() before it renders over it (if that fails, the prerendered page simply stays); so do the
// prerendering and the tests.
let Page: ComponentType | null = null;

export async function loadArticle() {
  Page = (await import("./Article")).Article;
}

const LazyPage = lazy(async (): Promise<{ default: ComponentType }> => {
  try {
    return { default: (await import("./Article")).Article };
  } catch {
    // An old tab after a deploy: the page itself knows the new files
    window.location.reload();
    return { default: () => null };
  }
});

export function ArticleRoute() {
  if (Page) return <Page />;
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <LazyPage />
    </Suspense>
  );
}
