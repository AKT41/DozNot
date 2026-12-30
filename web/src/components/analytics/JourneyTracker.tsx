"use client";

import { useEffect, useRef } from "react";
import { trackSmokeEvent } from "@/lib/analytics";

interface JourneyTrackerProps {
  initialSection?: string;
}

export function JourneyTracker({ initialSection = "ust" }: JourneyTrackerProps) {
  const pageViewSentRef = useRef(false);
  const exitSentRef = useRef(false);
  const enterTimeRef = useRef<number>(Date.now());
  const lastSectionRef = useRef<string>(initialSection);

  useEffect(() => {
    enterTimeRef.current = Date.now();
    exitSentRef.current = false;
    lastSectionRef.current = initialSection;

    if (!pageViewSentRef.current) {
      pageViewSentRef.current = true;
      trackSmokeEvent("page_view", {
        path: window.location.pathname,
      });
    }

    const seenSections = new Set<string>();
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>("[data-track-section]")
    );

    let observer: IntersectionObserver | null = null;
    if (sections.length > 0 && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            const id = (entry.target as HTMLElement).dataset.trackSection;
            if (!id) continue;
            lastSectionRef.current = id;
            if (!seenSections.has(id)) {
              seenSections.add(id);
              trackSmokeEvent("section_view", {
                path: window.location.pathname,
                target: id,
              });
            }
          }
        },
        { threshold: 0.35 }
      );
      for (const el of sections) {
        observer.observe(el);
      }
    }

    const handlePageHide = () => {
      if (exitSentRef.current) return;
      exitSentRef.current = true;
      const durationSec = Math.max(
        0,
        Math.round((Date.now() - enterTimeRef.current) / 1000)
      );
      trackSmokeEvent("page_exit", {
        path: window.location.pathname,
        target: lastSectionRef.current,
        durationSec,
        useBeacon: true,
      });
    };

    window.addEventListener("pagehide", handlePageHide);

    return () => {
      observer?.disconnect();
      window.removeEventListener("pagehide", handlePageHide);
    };
  }, [initialSection]);

  return null;
}
