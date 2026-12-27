import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { countClick, countView } from "../lib/stats";

/** Counts page views and clicks on contact links, except in the admin panel */
export function usePageStats() {
  const { pathname } = useLocation();
  const isPublic = !/^\/admin(\/|$)/.test(pathname);

  useEffect(() => {
    if (isPublic) countView(pathname);
  }, [pathname, isPublic]);

  useEffect(() => {
    if (!isPublic) return;
    const onClick = (e: MouseEvent) => countClick(e.target);
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [isPublic]);
}
