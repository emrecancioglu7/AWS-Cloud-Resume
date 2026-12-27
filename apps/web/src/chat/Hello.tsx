import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useContent } from "../data/useContent";
import { focusRing } from "../styles/focusRing";
import { rememberHello } from "./helloSeen";

const SHOW_MS = 11_500; // with the pause before it comes (.chat-hello)
const LEAVE_MS = 300;
/** Greets once in a visit, above the button. A click opens the window; it stays while the pointer or the focus is on it. */
export function Hello({ onOpen, onDone }: { onOpen: () => void; onDone: () => void }) {
  const { ui } = useContent();
  const [isHeld, setIsHeld] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);

  useEffect(() => {
    rememberHello();
  }, []);

  useEffect(() => {
    if (isHeld) return;
    const timer = isLeaving ? setTimeout(onDone, LEAVE_MS) : setTimeout(() => setIsLeaving(true), SHOW_MS);
    return () => clearTimeout(timer);
  }, [isHeld, isLeaving, onDone]);

  return (
    <div
      onPointerEnter={() => setIsHeld(true)}
      onPointerLeave={() => setIsHeld(false)}
      onFocus={() => setIsHeld(true)}
      onBlur={() => setIsHeld(false)}
      className={`chat-hello absolute inset-x-0 bottom-0 h-14 pointer-events-none transition-opacity duration-300 ${isLeaving && !isHeld ? "opacity-0" : ""}`}
    >
      <div className="pointer-events-auto absolute right-0 bottom-full mb-3.5 flex w-max max-w-72 items-start rounded-2xl border border-(--color-border) bg-(--color-surface) shadow-xl">
        <button type="button" aria-haspopup="dialog" onClick={onOpen} className={`cursor-pointer rounded-2xl py-2.5 pl-3.5 text-left text-sm font-medium text-(--color-text) hover:text-(--color-accent) ${focusRing}`}>
          {ui.chatHello}
        </button>
        <button type="button" aria-label={ui.closeHello} onClick={onDone} className={`touch-target m-1.5 flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-(--color-text-muted) hover:text-(--color-accent) ${focusRing}`}>
          <X size={15} aria-hidden="true" />
        </button>
      </div>
      <span className="chat-hello-tail" />
    </div>
  );
}
