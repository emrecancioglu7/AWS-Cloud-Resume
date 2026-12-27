import { useEffect } from "react";
import { useContent } from "../data/useContent";

/** Opens a page of its own at the top and gives it its title; the home page gets its title back afterwards */
export function useDetailPage(page: unknown, title: string) {
  const { profile, seo } = useContent();
  // Braces on purpose: scrollTo returns a promise in new browsers, which React would take for a cleanup
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [page]);
  useEffect(() => {
    document.title = `${title} | ${profile.name}`;
    return () => {
      document.title = seo.title;
    };
  }, [title, profile, seo]);
}
