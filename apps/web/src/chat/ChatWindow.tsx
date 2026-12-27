import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowRight, CornerDownRight, Mail, RotateCcw, SendHorizontal, X } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useContent } from "../data/useContent";
import { useMediaQuery, WIDE } from "../hooks/useMediaQuery";
import { mailto } from "../lib/mailto";
import { focusRing, focusRingOnAccent } from "../styles/focusRing";
import { ask, LimitError, type Answer } from "./ask";
import { glide } from "./glide";
import { kindIcons, kindOf, questionIcon } from "./icons";
import { Orb } from "./Orb";
import type { Mood } from "./orbLight";
import { suggestionsFor } from "./suggestions";
import { chatText } from "./text";
import { isUnanswered, topicOf } from "./topic";

const MAX_LENGTH = 300;

type Entry = { id: number; question: string; answer?: Answer; hasFailed?: boolean };

const bubble = "w-fit max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-line";
const iconButton = `flex size-11 cursor-pointer items-center justify-center rounded-lg text-(--color-text-muted) hover:text-(--color-accent) ${focusRing}`;
const chip = `inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-(--color-border) px-3 py-1.5 text-left text-xs font-medium hover:border-(--color-accent) hover:text-(--color-accent) max-md:min-h-11 max-md:text-sm ${focusRing}`;

/** A line of the list of questions, and a card for a place on the site */
const row = `group flex w-full cursor-pointer items-center gap-3 rounded-xl border border-(--color-border) px-3 text-left text-sm font-medium transition-colors hover:border-(--color-accent) hover:bg-(--color-accent-soft) ${focusRing}`;

const WORD_MS = 28;

/** The answer appears word by word. The whole text is on the page from the start, only its look is delayed. */
function AnswerText({ text, isRead }: { text: string; isRead: boolean }) {
  let count = 0;
  return text.split("\n").map((line, i) => (
    <span key={i} className={line.startsWith("• ") ? "mt-1 block pl-3 -indent-3" : "block"}>
      {line.split(" ").map((word, k) => (
        <span key={k} className={isRead ? undefined : "chat-word"} style={{ animationDelay: `${count++ * WORD_MS}ms` }}>
          {word}{" "}
        </span>
      ))}
    </span>
  ));
}

const readingTime = (text: string) => text.split(/\s/).length * WORD_MS;

/** A small window beside the page; on phones it covers the page. */
type ChatWindowProps = {
  isOpen: boolean;
  /** The orb of the button */
  origin?: DOMRect;
  onClose: () => void;
  /** The visitor follows a link of an answer */
  onShow?: (to: string) => void;
};

export default function ChatWindow({ isOpen, origin, onClose, onShow }: ChatWindowProps) {
  const { profile, lang } = useContent();
  const text = chatText[lang];
  const { pathname } = useLocation();
  const isWide = useMediaQuery(WIDE);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [draft, setDraft] = useState("");
  // Answers that were there when the window closed do not appear word by word again
  const [read, setRead] = useState<ReadonlySet<number>>(new Set());
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const gliderRef = useRef<HTMLDivElement>(null);
  const glideFrom = useRef<DOMRect>(undefined);
  const nextId = useRef(0);
  const isWaiting = entries.some((entry) => !entry.answer && !entry.hasFailed);

  const isEmpty = entries.length === 0;
  const last = entries.at(-1);
  const mood: Mood = isWaiting ? "thinking" : draft ? "typing" : last?.hasFailed || (last?.answer && isUnanswered(last.answer)) ? "unsure" : last?.answer ? "happy" : "idle";
  const topic = last?.answer && mood === "happy" ? topicOf(last.answer, pathname) : undefined;

  useEffect(() => {
    const dialog = dialogRef.current!;
    if (!isOpen) return;
    // On phones the page behind is covered, so it must not react either
    if (isWide) dialog.show();
    else dialog.showModal();
    // A phone would open its keyboard over the suggested questions
    if (isWide) inputRef.current?.focus({ preventScroll: true });
    else dialog.focus({ preventScroll: true });
    return () => dialog.close();
  }, [isOpen, isWide]);

  // The one orb of the window: large while there is no conversation, then in the title. A copy glides from place to
  // place, because the conversation cuts off what is outside of it.
  useEffect(() => {
    if (!isOpen) {
      glideFrom.current = undefined;
      return;
    }
    const dialog = dialogRef.current!;
    const glider = gliderRef.current!;
    const place = dialog.querySelector<HTMLElement>(".orb-place .orb")!;
    const from = glideFrom.current ?? (isEmpty ? origin : undefined);
    const box = place.getBoundingClientRect();
    const window = dialog.getBoundingClientRect();
    Object.assign(glider.style, { display: "block", width: `${box.width}px`, height: `${box.height}px`, left: `${box.left - window.left}px`, top: `${box.top - window.top}px` });
    const flight = glide(glider, from);
    const land = () => {
      glider.style.display = "none";
      place.style.opacity = "";
    };
    if (!flight) return land();
    place.style.opacity = "0";
    flight.onfinish = land;
    return () => {
      flight.cancel();
      land();
    };
  }, [isOpen, isEmpty, origin]);

  const close = () => {
    setRead(new Set(entries.flatMap(({ id, answer }) => (answer ? id : []))));
    onClose();
  };

  const leavePlace = () => {
    glideFrom.current = dialogRef.current!.querySelector(".orb-place .orb")?.getBoundingClientRect();
  };

  // The newest question goes to the top, so that a long answer is read from its beginning
  useEffect(() => {
    const log = logRef.current;
    const last = log?.querySelector<HTMLElement>("[data-entry]:last-of-type");
    if (log && last) log.scrollTop = last.offsetTop - 12;
  }, [entries, isOpen]);

  const load = async (id: number, question: string) => {
    // Only what was answered before this question
    const history = entries.flatMap((entry) => (entry.id < id && entry.answer ? { question: entry.question, answer: entry.answer.text } : []));
    const change = (part: Partial<Entry>) => setEntries((all) => all.map((entry) => (entry.id === id ? { ...entry, hasFailed: false, ...part } : entry)));
    change({});
    try {
      change({ answer: await ask(question, lang, history, pathname) });
    } catch (error) {
      change(error instanceof LimitError ? { answer: { text: text.limited, links: [], canMail: true } } : { hasFailed: true });
    }
  };

  const send = (value: string) => {
    const question = value.trim();
    if (!question || isWaiting) return;
    if (isEmpty) leavePlace();
    const id = nextId.current++;
    setEntries((all) => [...all, { id, question }]);
    void load(id, question);
  };

  const submit = () => {
    if (isWaiting || !draft.trim()) return;
    send(draft);
    setDraft("");
  };

  const mailLink = (question: string) => (
    <a href={mailto(profile.email, text.subject, question)} className={chip}>
      <Mail size={14} aria-hidden="true" />
      {text.mail}
    </a>
  );

  // From the right and lower edge of the window, which is 24px away from those of the screen (`md:right-6 md:bottom-6`)
  const inset = isWide ? 24 : 0;
  const from = origin && {
    "--from-right": `${document.documentElement.clientWidth - inset - origin.left - origin.width / 2}px`,
    "--from-bottom": `${window.innerHeight - inset - origin.top - origin.height / 2}px`,
  };

  return (
    <dialog
      ref={dialogRef}
      style={from as CSSProperties}
      tabIndex={-1}
      aria-labelledby="chat-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onKeyDown={(e) => {
        if (e.key !== "Escape") return;
        e.stopPropagation();
        close();
      }}
      className="chat-window fixed inset-0 z-[60] m-0 h-dvh max-h-none w-full max-w-none flex-col overflow-hidden bg-(--color-surface) text-(--color-text) outline-none open:flex md:inset-auto md:right-6 md:bottom-6 md:h-[min(44rem,calc(100dvh-3rem))] md:w-96 md:rounded-2xl md:border md:border-(--color-border) md:shadow-2xl"
    >
      <div ref={gliderRef} aria-hidden="true" className="pointer-events-none absolute z-10 hidden">
        <Orb mood={mood} topic={topic} className="size-full" />
      </div>
      <header className="flex items-center border-b border-(--color-border) py-2 pr-2 pl-4">
        <span className={`orb-place relative h-11 shrink-0 transition-[width] duration-500 ${isEmpty ? "w-0" : "w-13"}`}>
          {!isEmpty && <Orb mood={mood} topic={topic} className="absolute! top-0.5 left-0 size-10" />}
        </span>
        <div className="min-w-0 flex-1">
          <h2 id="chat-title" className="text-sm font-semibold">
            {text.title}
          </h2>
          <p className="text-xs text-(--color-text-muted)">{text.subtitle}</p>
        </div>
        <div className="flex">
          {!isEmpty && (
            <button type="button" aria-label={text.restart} title={text.restart} onClick={() => {
                leavePlace();
                setEntries([]);
              }} className={iconButton}>
              <RotateCcw size={17} aria-hidden="true" />
            </button>
          )}
          <button type="button" aria-label={text.close} title={text.close} onClick={close} className={iconButton}>
            <X size={20} aria-hidden="true" />
          </button>
        </div>
      </header>
      {last?.answer?.isSample && <p className="border-b border-(--color-border) bg-(--color-surface-2) px-4 py-1.5 text-xs text-(--color-text-muted)">{text.preview}</p>}

      <div ref={logRef} className="relative flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4">
        {isEmpty && (
          <div aria-hidden="true" className="orb-place relative flex h-36 justify-center md:h-32">
            <svg viewBox="0 0 240 60" className="absolute bottom-0 h-14">
              <ellipse cx="120" cy="32" rx="112" ry="25" className="chat-ring" />
              <ellipse cx="120" cy="32" rx="78" ry="17" className="chat-ring chat-ring-back" />
              <ellipse cx="120" cy="32" rx="42" ry="9" fill="var(--color-accent-soft)" />
            </svg>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <span key={i} className="chat-spark" style={{ left: `calc(50% + ${[-96, -62, -40, 44, 70, 98][i]}px)`, animationDelay: `${[0, 1.3, 2.2, 0.7, 1.8, 2.7][i]}s` }} />
            ))}
            <Orb mood={mood} className="orb-float relative mt-2 size-24 md:mt-1 md:size-22" />
          </div>
        )}
        {/* The words come when the orb has arrived */}
        <p className={`text-sm leading-relaxed ${isEmpty ? "chat-pop text-center text-balance" : ""}`} style={isEmpty ? { animationDelay: "0.5s" } : undefined}>
          {text.greeting}
        </p>
        {isEmpty && (
          <ul aria-label={text.suggestions} className="space-y-1.5">
            {suggestionsFor(pathname, lang).map((question, i) => {
              const Icon = questionIcon(question);
              return (
                <li key={question} className="chat-pop" style={{ animationDelay: `${0.65 + i * 0.07}s` }}>
                  <button type="button" onClick={() => send(question)} className={`${row} min-h-11 py-2 md:min-h-10 md:py-1.5 md:text-[0.8125rem]`}>
                    <Icon size={17} aria-hidden="true" className="shrink-0 text-(--color-accent)" />
                    <span className="flex-1">{question}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        <div role="log" className="space-y-4">
          {entries.map(({ id, question, answer, hasFailed }) => {
            const isRead = read.has(id);
            const appear = (ms: number) => (isRead ? {} : { className: "chat-pop", style: { animationDelay: `${ms}ms` } });
            return (
              <div key={id} data-entry className="space-y-3">
                <p className={`${bubble} ${isRead ? "" : "panel-in"} ml-auto rounded-br-sm bg-(--color-accent) break-words text-(--color-bg)`}>
                  <span className="sr-only">{text.you} </span>
                  {question}
                </p>
                {answer ? (
                  <div className={`space-y-3 ${isRead ? "" : "panel-in"}`}>
                    <p className="text-sm leading-relaxed break-words">
                      <span className="sr-only">{text.assistant} </span>
                      <AnswerText text={answer.text} isRead={isRead} />
                    </p>
                    {answer.links.length > 0 && (
                      <ul className="space-y-1.5">
                        {answer.links.map(({ to, label }, i) => {
                          const kind = kindOf(to);
                          const Icon = kindIcons[kind];
                          return (
                            <li key={to} {...appear(readingTime(answer.text) + i * 90)}>
                              <Link
                                to={to}
                                onClick={() => {
                                  onShow?.(to);
                                  if (!isWide) close();
                                }}
                                className={`${row} py-2`}
                              >
                                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-(--color-accent-soft) text-(--color-accent)">
                                  <Icon size={17} aria-hidden="true" />
                                </span>
                                <span className="min-w-0 flex-1 leading-snug">
                                  <span className="block text-xs font-normal text-(--color-text-muted)">{text.kinds[kind]} </span>
                                  <span className="line-clamp-2">{label}</span>
                                </span>
                                <ArrowRight size={15} aria-hidden="true" className="shrink-0 text-(--color-text-muted) transition-transform group-hover:translate-x-0.5" />
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                    {answer.canMail && mailLink(question)}
                    {/* Only below the newest answer, so that the conversation stays easy to read */}
                    {id === last?.id && !!answer.next?.length && (
                      <ul aria-label={text.followUps} className="space-y-0.5 pt-1">
                        {answer.next.map((next, i) => (
                          <li key={next} {...appear(readingTime(answer.text) + (answer.links.length + i) * 90)}>
                            <button type="button" onClick={() => send(next)} className={`flex min-h-9 w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm text-(--color-accent) hover:bg-(--color-accent-soft) max-md:min-h-11 ${focusRing}`}>
                              <CornerDownRight size={15} aria-hidden="true" className="shrink-0" />
                              {next}
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ) : hasFailed ? (
                  <div className="space-y-2">
                    <p className={`${bubble} rounded-tl-sm bg-(--color-danger-soft)`}>{text.failed}</p>
                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={() => void load(id, question)} className={chip}>
                        <RotateCcw size={14} aria-hidden="true" />
                        {text.retry}
                      </button>
                      {mailLink(question)}
                    </div>
                  </div>
                ) : (
                  // The orb's light writes the lines of the answer that is on its way
                  <div className="chat-wait panel-in relative isolate w-[88%] rounded-2xl rounded-tl-sm bg-(--color-surface-2) px-3.5 py-4">
                    <p className="sr-only motion-reduce:not-sr-only motion-reduce:text-sm motion-reduce:text-(--color-text-muted)">{text.thinking}</p>
                    <div aria-hidden="true" className="space-y-3 motion-reduce:hidden">
                      {["94%", "100%", "62%"].map((width, i) => (
                        <span key={width} className="chat-line" style={{ width, animationDelay: `${i * 0.22}s, ${i * -0.35}s` }} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="border-t border-(--color-border) p-3"
      >
        <div className="flex items-end gap-2 rounded-xl border border-(--color-border) bg-(--color-bg) p-1 pl-3 focus-within:border-(--color-accent)">
          <textarea
            ref={inputRef}
            rows={1}
            maxLength={MAX_LENGTH}
            value={draft}
            aria-label={text.question}
            placeholder={text.placeholder}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
              e.preventDefault();
              submit();
            }}
            // Smaller text makes iPhones zoom in
            className="field-sizing-content max-h-28 min-h-11 flex-1 resize-none bg-transparent py-2.5 text-base outline-none placeholder:text-(--color-text-muted) md:text-sm md:leading-6"
          />
          <button
            type="submit"
            aria-label={text.send}
            disabled={isWaiting || !draft.trim()}
            className={`flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-(--color-accent) text-(--color-bg) disabled:cursor-default disabled:opacity-40 ${focusRingOnAccent}`}
          >
            <SendHorizontal size={18} aria-hidden="true" />
          </button>
        </div>
        <p className="mt-2 text-center text-xs text-(--color-text-muted)">{text.note}</p>
      </form>
    </dialog>
  );
}
