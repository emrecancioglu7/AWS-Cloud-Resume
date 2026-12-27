import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { useContent } from "../data/useContent";
import { focusRing } from "../styles/focusRing";
import { Mascot } from "./Mascot";

const ChatWindow = lazy(() => import("./ChatWindow"));

/** The button of the assistant. Its window loads with the first click and then keeps the conversation, also from page
    to page. On the home page the button waits until the hero has scrolled on, because the hero has its own controls. */
export default function Chat() {
  const { ui } = useContent();
  const { pathname } = useLocation();
  const isHome = pathname === "/" || pathname === "/tr";
  const [hasScrolled, setHasScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  const [hasGreeted, setHasGreeted] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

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

  if (pathname.startsWith("/admin")) return null;

  return (
    <>
      {!isOpen && (!isHome || hasScrolled) && (
        <div className="chat-launcher chat-glow rounded-full fixed right-6 bottom-6 z-40">
          {/* Greets once, for a few seconds (.chat-hello) */}
          {!hasOpened && !hasGreeted && (
            <p aria-hidden="true" onAnimationEnd={() => setHasGreeted(true)} className="chat-hello pointer-events-none absolute right-0 bottom-full mb-16 w-max rounded-2xl rounded-br-sm border border-(--color-border) bg-(--color-surface) px-3.5 py-2 text-sm font-medium shadow-xl">
              {ui.chatHello}
            </p>
          )}
          <button
            ref={buttonRef}
            type="button"
            aria-haspopup="dialog"
            onClick={() => {
              setHasOpened(true);
              setIsOpen(true);
            }}
            className={`group relative flex h-14 cursor-pointer items-center gap-2.5 rounded-full bg-(--color-surface) p-1.5 text-sm font-semibold text-(--color-text) shadow-xl md:pr-5 ${focusRing}`}
          >
            <Mascot className="size-11 transition-transform duration-300 group-hover:scale-110" />
            <span className="max-md:sr-only">{ui.openChat}</span>
          </button>
        </div>
      )}
      {hasOpened && (
        <Suspense fallback={null}>
          <ChatWindow isOpen={isOpen} onClose={() => setIsOpen(false)} />
        </Suspense>
      )}
    </>
  );
}
