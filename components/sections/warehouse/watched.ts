"use client";

import { useEffect, useState, type RefObject } from "react";

/** Whether somebody watches it: from the moment half of it is there, or it fills half of the screen, until
    hardly any of it is. A story starts when there is somebody to see it */
export function useWatched(stage: RefObject<HTMLElement | null>) {
  const [watched, setWatched] = useState(false);
  useEffect(() => {
    const view = new IntersectionObserver(
      (changes) => {
        const { intersectionRatio, intersectionRect, rootBounds } = changes[changes.length - 1]; // how it is now (useScene.ts)
        const seen = Math.max(intersectionRatio, rootBounds ? intersectionRect.height / rootBounds.height : 0);
        if (seen >= 0.5) setWatched(true);
        else if (seen < 0.15) setWatched(false);
      },
      { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8] },
    );
    view.observe(stage.current!);
    return () => view.disconnect();
  }, [stage]);
  return watched;
}
