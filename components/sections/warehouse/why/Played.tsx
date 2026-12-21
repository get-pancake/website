"use client";

import { useEffect, useRef } from "react";

import { Picture } from "./Pictures";
import { play, type Reel } from "./play";

/** One picture of the clouds by itself on a page: it waits on its first moment, plays once most of it is in
    view, and stays on its last one until it has left the screen */
export function Played({ id }: { id: string }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const picture = box.current!;
    let reel: Reel | null = null;
    const view = new IntersectionObserver(
      (entries) => {
        const { isIntersecting, intersectionRatio } = entries[entries.length - 1];
        if (!isIntersecting) {
          reel?.drop();
          reel = null;
          return;
        }
        reel ??= play(picture, id);
        if (intersectionRatio > 0.6) reel.run();
      },
      { threshold: [0, 0.61] },
    );
    view.observe(picture);
    return () => {
      view.disconnect();
      reel?.drop();
    };
  }, [id]);
  return <Picture ref={box} id={id} />;
}
