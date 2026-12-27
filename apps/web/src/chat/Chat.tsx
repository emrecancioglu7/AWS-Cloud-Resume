import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { ScrollTopButton } from "../components/ScrollTopButton";
import { useContent } from "../data/useContent";
import { focusRing } from "../styles/focusRing";
import { Hello } from "./Hello";
import { hasSeenHello } from "./helloSeen";
import { Orb } from "./Orb";
import { Spotlight, type Spot } from "./Spotlight";

const ChatWindow = lazy(() => import("./ChatWindow"));

/** The button of the assistant, with the way back to the top beside it. Its window loads with the first click and then
    keeps the conversation, also from page to page. On the home page the button waits until the hero has scrolled on,
    because the hero has its own controls. */
export default function Chat() {
  const { ui } = useContent();
  const { pathname } = useLocation();
  const isHome = pathname === "/" || pathname === "/tr";
  const [hasScrolled, setHasScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  const [hasGreeted, setHasGreeted] = useState(hasSeenHello);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);
  // The window grows out of the orb of the button and shrinks back into it
  const orbRef = useRef<HTMLSpanElement>(null);
  const [origin, setOrigin] = useState<DOMRect>();
  const [spot, setSpot] = useState<Spot | null>(null);

  useEffect(() => {
    const onScroll = () => setHasScrolled(window.scrollY > 400);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  // The button is back only after the window has closed
  useEffect(() => {
    if (wasOpen.current && !isOpen) buttonRef.current?.focus({ preventScroll: true });
    wasOpen.current = isOpen;
  }, [isOpen]);

  const open = () => {
    setOrigin(orbRef.current?.getBoundingClientRect());
    setHasOpened(true);
    setHasGreeted(true);
    setIsOpen(true);
  };
  const endGreeting = useCallback(() => {
    // The bubble goes, so the focus must not go with it
    if (document.activeElement?.closest(".chat-hello")) buttonRef.current?.focus({ preventScroll: true });
    setHasGreeted(true);
  }, []);

  if (pathname.startsWith("/admin")) return null;

  return (
    <>
      {!isOpen && (!isHome || hasScrolled) && (
        <div className="fixed right-6 bottom-6 z-40 flex items-center gap-3">
          {hasScrolled && <ScrollTopButton />}
          <div style={hasOpened ? { animation: "none" } : undefined} className="chat-launcher chat-glow relative isolate rounded-full">
            {!hasGreeted && <Hello onOpen={open} onDone={endGreeting} />}
            <button
              ref={buttonRef}
              type="button"
              aria-haspopup="dialog"
              onClick={open}
              className={`group relative flex h-14 cursor-pointer items-center gap-2.5 rounded-full bg-(--color-surface) p-1.5 text-sm font-semibold text-(--color-text) shadow-xl md:pr-5 ${focusRing}`}
            >
              <span ref={orbRef} className="block">
                <Orb className="size-11 transition-transform duration-300 group-hover:scale-105" />
              </span>
              <span className="max-md:sr-only">{ui.openChat}</span>
            </button>
          </div>
        </div>
      )}
      {hasOpened && (
        <Suspense fallback={null}>
          <ChatWindow isOpen={isOpen} origin={origin} onClose={() => setIsOpen(false)} onShow={(to) => setSpot((now) => ({ to, key: (now?.key ?? 0) + 1 }))} />
        </Suspense>
      )}
      {spot && <Spotlight key={spot.key} spot={spot} onDone={() => setSpot(null)} />}
    </>
  );
}
