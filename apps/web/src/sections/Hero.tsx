import { Suspense, useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { ChevronDown, FileText, Handshake, Volume2, VolumeX } from "lucide-react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { GithubIcon, LinkedinIcon } from "../components/BrandIcons";
import { useContent } from "../data/useContent";
import { useMediaQuery, WIDE } from "../hooks/useMediaQuery";
import { useTypedRotator } from "../hooks/useTypedRotator";
import { RevealGroup, RevealItem } from "../components/RevealGroup";
import { MachineCard } from "../components/MachineCard";
import { NetworkBackground } from "../components/NetworkBackground";
import { ParticleName } from "../components/ParticleName";
import { lazyScene } from "../scenes/lazyScene";
import type { Spot } from "../three/FactoryScene";
import { canRender3D } from "../three/support";
import { createFactorySound } from "../lib/factorySound";
import type { Phase } from "../three/plant/story";
import { Magnetic } from "../components/Magnetic";
import { focusRing } from "../styles/focusRing";

const FactoryScene = lazyScene(() => import("../three/FactoryScene"));

const levelAt = (progress: number) => Math.min(Math.max((1 - progress) / 0.3, 0), 1);

const CARD_WIDTH = 320;
const CARD_HEIGHT = 250;

const pathClass = `flex h-11 items-center gap-2 rounded-full border border-(--color-accent)/60 bg-(--color-bg)/75 px-3.5 text-sm font-medium text-(--color-text) transition-all duration-200 hover:border-(--color-accent) hover:text-(--color-accent) sm:px-5 ${focusRing}`;
const linkClass = `flex h-11 w-11 items-center justify-center rounded-full border border-(--color-border) bg-(--color-bg)/75 text-(--color-text) transition-all duration-200 hover:border-(--color-accent) hover:text-(--color-accent) ${focusRing}`;

// Phones: visible from the first paint, without waiting for the script to fade it in
const atOnce = "max-md:transform-none! max-md:opacity-100!";

export function Hero() {
  const { profile, ui } = useContent();
  const typed = useTypedRotator(profile.roles);
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });
  // Every range covers 0 to 1: the browser runs these itself and would otherwise fade back outside of them
  const gone = prefersReducedMotion ? 1 : 0;
  const backdropOpacity = useTransform(scrollYProgress, [0, 0.88, 1], [1, 1, gone]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.07, 0.38, 1], [1, 1, gone, gone]);
  const contentScale = useTransform(scrollYProgress, [0, 0.38, 1], prefersReducedMotion ? [1, 1, 1] : [1, 1.35, 1.35]);
  const finaleOpacity = useTransform(scrollYProgress, [0, 0.6, 0.7, 0.88, 0.97, 1], [0, 0, 1, 1, 0, 0]);

  // The 3D factory (three.js) loads once the page is idle, while the name is still flying together.
  // The light 2D network stands in for it where 3D doesn't work or is too slow, and on phones until the visitor
  // first touches the page: building the factory keeps a phone busy just when the page should respond.
  const isPhone = !useMediaQuery(WIDE);
  const [factory, setFactory] = useState<"waiting" | "loading" | "ready" | "off">("waiting");
  useEffect(() => {
    if (prefersReducedMotion || !canRender3D()) {
      setFactory("off");
      return;
    }
    const load = () => setFactory((state) => (state === "waiting" ? "loading" : state));
    if (isPhone) {
      const signs = ["pointerdown", "scroll", "keydown"] as const;
      const stop = () => signs.forEach((sign) => window.removeEventListener(sign, start));
      const start = () => {
        stop();
        load();
      };
      signs.forEach((sign) => window.addEventListener(sign, start, { passive: true }));
      return stop;
    }
    if (!window.requestIdleCallback) {
      const id = setTimeout(load, 600);
      return () => clearTimeout(id);
    }
    const id = requestIdleCallback(load, { timeout: 2000 });
    return () => cancelIdleCallback(id);
  }, [prefersReducedMotion, isPhone]);
  const handleReady = useCallback(() => setFactory("ready"), []);
  const handleSlow = useCallback(() => setFactory("off"), []);

  // The card of the machine that was clicked, next to it on the side of the middle (phones: at the bottom)
  const [card, setCard] = useState<{ machine: number; style: CSSProperties } | null>(null);
  const openerRef = useRef<Element | null>(null);
  function openCard(machine: number, { left, top, width, height }: Spot) {
    const stage = sectionRef.current!.getBoundingClientRect();
    const isLeft = left + width / 2 < stage.width / 2;
    const x = isLeft ? left + width + 12 : left - CARD_WIDTH - 12;
    // Clear of the name: above it for the machines at the back, below the buttons for the others
    const isBehindName = Math.abs(x + CARD_WIDTH / 2 - stage.width / 2) < CARD_WIDTH / 2 + 280;
    const wanted = !isBehindName ? top + 20 : top + height < window.innerHeight * 0.36 ? 16 : Math.max(top, window.innerHeight * 0.64);
    const y = Math.min(wanted, window.innerHeight - CARD_HEIGHT - 16);
    openerRef.current = document.activeElement;
    setCard({ machine, style: { "--card-x": `${Math.min(Math.max(x, 12), stage.width - CARD_WIDTH - 12)}px`, "--card-y": `${Math.max(y, 16)}px` } as CSSProperties });
  }
  const closeCard = useCallback(() => {
    setCard(null);
    if (openerRef.current instanceof HTMLElement) openerRef.current.focus({ preventScroll: true });
  }, []);
  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    if (progress > 0.07) setCard(null);
    soundRef.current?.setLevel(levelAt(progress));
  });

  // Sound: off until asked for; silent while the hero or the tab is out of sight
  const soundRef = useRef<ReturnType<typeof createFactorySound> | null>(null);
  const [hasSound, setHasSound] = useState(false);
  function toggleSound() {
    soundRef.current?.close();
    soundRef.current = hasSound ? null : createFactorySound();
    soundRef.current?.setLevel(levelAt(scrollYProgress.get()));
    setHasSound(!hasSound);
  }
  useEffect(() => {
    const onVisibility = () => soundRef.current?.setLevel(document.hidden ? 0 : levelAt(scrollYProgress.get()));
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      soundRef.current?.close();
      soundRef.current = null;
    };
  }, [scrollYProgress]);
  const handleStory = useCallback(({ name }: Phase) => soundRef.current?.play(name), []);

  function handleMouseMove(e: MouseEvent<HTMLElement>) {
    if (prefersReducedMotion || !spotlightRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    spotlightRef.current.style.setProperty("--spot-x", `${((e.clientX - rect.left) / rect.width) * 100}%`);
    spotlightRef.current.style.setProperty("--spot-y", `${((e.clientY - rect.top) / rect.height) * 100}%`);
  }

  return (
    // Taller than the screen: the content stays pinned while scrolling flies the camera into the factory.
    <section ref={sectionRef} id="hero" className="relative h-[230vh] motion-reduce:h-screen">
      <div
        onMouseMove={handleMouseMove}
        className="sticky top-0 flex h-screen items-center justify-center overflow-hidden [--lift:14px] lg:[--lift:calc(4vh+10px)]"
      >
        {/* First in the document, so the keyboard reaches the links before the machines */}
        <motion.div style={{ opacity: contentOpacity, scale: contentScale }} className="relative z-10 mb-[calc(var(--lift)*2)] px-6 max-md:w-full text-center has-focus-visible:opacity-100!">
          <RevealGroup>
            <RevealItem className={atOnce}>
              <ParticleName text={profile.name} className="font-heading text-4xl font-bold text-(--color-text) sm:text-6xl lg:text-7xl" />
            </RevealItem>
            <RevealItem className={atOnce}>
              <p className="mb-3 min-h-14 text-xl text-(--color-text-muted) sm:min-h-0 sm:text-2xl">
                {ui.hero.imA} <span className="text-(--color-accent)">{typed}</span>
                {!prefersReducedMotion && <span className="animate-pulse text-(--color-accent)">|</span>}
              </p>
            </RevealItem>
            <RevealItem className={atOnce}>
              <p className="mx-auto mb-7 max-w-xs text-sm text-balance text-(--color-text) sm:max-w-none sm:text-base">{ui.hero.tagline}</p>
            </RevealItem>
            {/* Two ways on from here: the resume for employers, the services for customers. */}
            <RevealItem className={`${atOnce} -mx-2 flex items-center justify-center gap-1.5 sm:gap-4`}>
              <Magnetic>
                <a href={profile.social.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className={linkClass}>
                  <LinkedinIcon size={18} />
                </a>
              </Magnetic>
              <Magnetic>
                <a href={profile.social.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className={linkClass}>
                  <GithubIcon size={18} />
                </a>
              </Magnetic>
              <Magnetic>
                <a href={profile.resumePdfUrl} target="_blank" rel="noopener noreferrer" className={pathClass}>
                  <FileText size={16} aria-hidden="true" className="max-sm:hidden" /> {ui.hero.resumeButton}
                </a>
              </Magnetic>
              <Magnetic>
                <a href="#services" className={pathClass}>
                  <Handshake size={16} aria-hidden="true" className="max-sm:hidden" /> {ui.hero.servicesButton}
                </a>
              </Magnetic>
            </RevealItem>
          </RevealGroup>
          <a
            href="#about"
            className={`absolute top-full left-1/2 mt-4 flex -translate-x-1/2 items-center gap-1.5 rounded-full px-3 py-1 text-xs whitespace-nowrap text-(--color-text-muted) hover:text-(--color-accent) sm:text-sm ${focusRing}`}
          >
            {factory === "ready" ? ui.hero.explore : ui.hero.scroll}
            <ChevronDown size={16} aria-hidden="true" className="motion-safe:animate-bounce" />
          </a>
        </motion.div>
        <motion.div className="absolute inset-0 isolate" style={{ opacity: backdropOpacity }}>
          {(factory === "off" || (isPhone && factory !== "ready")) && <NetworkBackground className="absolute inset-0 h-full w-full" />}
          {(factory === "loading" || factory === "ready") && (
            <Suspense fallback={null}>
              <motion.div className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: factory === "ready" ? 1 : 0 }} transition={{ duration: 0.6 }}>
                <FactoryScene
                  progress={scrollYProgress}
                  names={ui.hero.machines.map(({ name, sector }) => `${name} (${sector})`)}
                  selected={card?.machine ?? null}
                  onSelect={openCard}
                  onStory={handleStory}
                  onReady={handleReady}
                  onSlow={handleSlow}
                />
              </motion.div>
            </Suspense>
          )}
        </motion.div>
        {/* Calms the backdrop behind the text so the name and buttons stay easy to read */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ opacity: contentOpacity, background: "radial-gradient(ellipse 440px 210px at 50% calc(50% - var(--lift)), var(--color-bg) 45%, transparent)" }}
        />
        {factory === "ready" && (
          <>
            <motion.div style={{ opacity: backdropOpacity }} className="absolute top-3 left-5 flex items-center gap-4 lg:top-auto lg:bottom-4 lg:left-6">
              <motion.ul
                style={{ opacity: contentOpacity }}
                aria-label={ui.hero.legend.title}
                className="flex gap-4 text-xs text-(--color-text-muted) lg:text-sm"
              >
                <li className="flex items-center gap-2">
                  <span aria-hidden="true" className="h-1 w-5 rounded-full bg-(--color-accent)" /> {ui.hero.legend.data}
                </li>
                <li className="flex items-center gap-2">
                  <span aria-hidden="true" className="h-1 w-5 rounded-full bg-(--color-info)" /> {ui.hero.legend.command}
                </li>
              </motion.ul>
              <button
                type="button"
                aria-label={hasSound ? ui.hero.sound.off : ui.hero.sound.on}
                title={hasSound ? ui.hero.sound.off : ui.hero.sound.on}
                onClick={toggleSound}
                className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-full hover:text-(--color-accent) ${hasSound ? "text-(--color-accent)" : "text-(--color-text-muted)"} ${focusRing}`}
              >
                {hasSound ? <Volume2 size={18} /> : <VolumeX size={18} />}
              </button>
            </motion.div>
            <motion.p style={{ opacity: finaleOpacity }} className="pointer-events-none absolute inset-x-6 bottom-[14%] text-center font-heading text-xl font-semibold text-balance sm:text-3xl">
              {ui.hero.finale}
            </motion.p>
          </>
        )}
        <div
          ref={spotlightRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: "radial-gradient(500px circle at var(--spot-x, 50%) var(--spot-y, 40%), var(--color-accent-soft), transparent 70%)" }}
        />
        {card && <MachineCard index={card.machine} style={card.style} onClose={closeCard} />}
      </div>
    </section>
  );
}
