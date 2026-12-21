"use client";

import { useEffect, useRef } from "react";

import { Picture } from "./Pictures";
import { play, type Reel } from "./play";

/** One picture of the clouds by itself on a page: it waits on its first moment, plays once most of it is in
    view (or it fills most of the screen, when it is taller than a short window), and stays on its last one
    until it has left the screen */
export function Played({ id }: { id: string }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const picture = box.current!;
    let reel: Reel | null = null;
    const view = new IntersectionObserver(
      (entries) => {
        const { isIntersecting, intersectionRatio, intersectionRect, rootBounds } = entries[entries.length - 1];
        if (!isIntersecting) {
          reel?.drop();
          reel = null;
          return;
        }
        reel ??= play(picture, id);
        // a phone on its side shows less than 60% of the picture: it is seen once it fills most of the screen (Why.tsx)
        const seen = Math.max(intersectionRatio, rootBounds ? intersectionRect.height / rootBounds.height : 0);
        if (seen > 0.6) reel.run();
      },
      { threshold: [0, 0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 0.61] },
    );
    view.observe(picture);
    return () => {
      view.disconnect();
      reel?.drop();
    };
  }, [id]);
  return <Picture ref={box} id={id} />;
}
