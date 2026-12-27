import { ArrowUp } from "lucide-react";
import { useLanguage } from "../i18n/LanguageContext";
import { uiText } from "../i18n/ui";
import { focusRing } from "../styles/focusRing";

/** Beside the button of the assistant (chat/Chat.tsx), and quieter than it */
export function ScrollTopButton() {
  const { lang } = useLanguage();
  return (
    <button
      type="button"
      aria-label={uiText[lang].scrollTop}
      title={uiText[lang].scrollTop}
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className={`flex size-11 cursor-pointer items-center justify-center rounded-full border border-(--color-border) bg-(--color-surface) text-(--color-text-muted) shadow-lg hover:border-(--color-accent) hover:text-(--color-accent) ${focusRing}`}
    >
      <ArrowUp size={18} aria-hidden="true" />
    </button>
  );
}
