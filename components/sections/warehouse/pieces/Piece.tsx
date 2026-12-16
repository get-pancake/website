"use client";

import { useEffect, useRef } from "react";

/** one of the small things alone, for the captures (pieces.js) */
export function Piece({ name }: { name: string }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    import("./pieces").then(({ createPiece }) => createPiece(name, box.current!));
  }, [name]);
  return <div className="hs-piece" data-piece={name} ref={box} style={{ height: 400, width: 400 }} />;
}
