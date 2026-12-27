/** The orb glides from one place to another: `element` is already at its new place and comes from `from`. */
export function glide(element: HTMLElement, from: DOMRect | undefined): Animation | undefined {
  if (!from?.width || typeof element.animate !== "function" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
  const to = element.getBoundingClientRect();
  if (!to.width) return undefined;
  const dx = from.left + from.width / 2 - (to.left + to.width / 2);
  const dy = from.top + from.height / 2 - (to.top + to.height / 2);
  return element.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${from.width / to.width})` }, { transform: "none" }], { duration: 650, easing: "cubic-bezier(0.4, 0, 0.1, 1)" });
}
