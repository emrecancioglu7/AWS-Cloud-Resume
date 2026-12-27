import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { Hero } from "../sections/Hero";
import { About } from "../sections/About";
import { Layers } from "../sections/Layers";
import { Security } from "../sections/Security";
import { Approach } from "../sections/Approach";
import { Platform } from "../sections/Platform";
import { Skills } from "../sections/Skills";
import { Resume } from "../sections/Resume";
import { Services } from "../sections/Services";
import { Faq } from "../sections/Faq";
import { Contact } from "../sections/Contact";
import { SectionGuide } from "../components/SectionGuide";
import { Footer } from "../components/Footer";
import { countSections } from "../lib/stats";

export function Home() {
  const { hash, pathname } = useLocation();

  const arrivedAt = useRef(hash);

  useEffect(() => countSections(pathname), [pathname]);

  useEffect(() => {
    if (!hash) return;
    const target = document.querySelector(hash);
    if (hash !== arrivedAt.current) {
      target?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    // Arriving from another page: go straight there, and stay there while the sections above are still
    // loading and changing their height, until the visitor takes over.
    const go = () => target?.scrollIntoView({ behavior: "instant" });
    go();
    const observer = new ResizeObserver(go);
    observer.observe(document.body);
    const stop = () => observer.disconnect();
    const timer = setTimeout(stop, 4000);
    const inputs = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
    for (const input of inputs) window.addEventListener(input, stop, { passive: true });
    return () => {
      stop();
      clearTimeout(timer);
      for (const input of inputs) window.removeEventListener(input, stop);
    };
  }, [hash]);

  return (
    <>
      <Hero />
      <div className="dot-grid">
        {/* The sections tell one story, in STAR+X order; each description leads on from the one before */}
        <About />
        {/* Situation, method, action and result */}
        <Approach />
        <Layers />
        <Platform />
        {/* What makes it last */}
        <Security />
        {/* The person behind it */}
        <Skills />
        <Resume />
        {/* What it can do for the visitor */}
        <Services />
        <Faq />
        <Contact />
      </div>
      <SectionGuide />
      <Footer />
    </>
  );
}
