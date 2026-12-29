"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

/** The film: 1:05, its words on the picture. A new cut gets a new name (v2…), never the same path, so that no
    browser or CDN keeps the old one */
const FILM = {
  /** 1920 × 1080, 15 MB, made to play while it loads */
  src: "/lp/video/pancake-data-warehouse-v1.mp4",
  /** 1280 × 720, 7 MB: what a phone loads */
  small: "/lp/video/pancake-data-warehouse-v1-phone.mp4",
  /** the film at 27.1 s, without its caption: the one who tells it sits on the left, the middle is free for the disc */
  cover: "/lp/video/pancake-data-warehouse-v1-cover.jpg",
  label: "The Pancake film, one minute",
};

/** a phone, upright or on its side, plays the small file on its whole screen */
const PHONE = "(max-width: 767px), (max-height: 500px) and (pointer: coarse)";

/** how wide the cover is (video.css): a phone, a tablet, a computer */
const SIZES = "(max-width: 767px) calc(100vw - 32px), (max-width: 1360px) calc(100vw - 64px), 1296px";

/** without scripts the film plays from its own controls */
const NOSCRIPT = "<style>.lp-film__cover{display:none!important}.lp-film__video{visibility:visible!important}</style>";

/** the player of an iPhone */
type Video = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

/** how the focus goes from the cover to the film and back: with a ring only if there was one. Left to itself, Safari
    draws one after a plain click */
const handOver = (from: HTMLElement): FocusOptions & { focusVisible?: boolean } => {
  try {
    return { preventScroll: true, focusVisible: from.matches(":focus-visible") };
  } catch {
    return { preventScroll: true }; // a browser that does not know the word: Safari before 15.4
  }
};

/**
 * The film, in the scroll of the homepage: one card, its cover, and a play disc. A click anywhere on it plays it
 * there, with its sound and the browser's own controls. Nothing of it loads before that. When it ends, or when
 * the player of a phone is closed, the cover is back; closed halfway, it goes on from there the next time. Its
 * files are on our own domain, like every other video of the site: nobody else's player, name or cookies.
 */
export function LpFilm() {
  const video = useRef<Video>(null);
  const cover = useRef<HTMLButtonElement>(null);
  const picture = useRef<HTMLImageElement>(null);
  const [playing, setPlaying] = useState(false);
  /** the film had the focus when it stopped: the cover takes it back */
  const refocus = useRef<FocusOptions | null>(null);
  /** it was played on a phone, so on its whole screen */
  const phone = useRef(false);

  const stop = useCallback(() => {
    const film = video.current!;
    refocus.current = document.activeElement === film ? handOver(film) : null;
    if (document.fullscreenElement === film) document.exitFullscreen().catch(() => {});
    film.pause();
    if (film.ended) film.currentTime = 0;
    setPlaying(false);
  }, []);

  useEffect(() => {
    if (playing || !refocus.current) return;
    cover.current!.focus(refocus.current);
    refocus.current = null;
  }, [playing]);

  // on a phone, to close the player is to go back to the page. An iPhone has an event of its own for it
  useEffect(() => {
    const film = video.current!;
    const closed = () => {
      if (phone.current && document.fullscreenElement !== film) stop();
    };
    film.addEventListener("webkitendfullscreen", closed);
    film.addEventListener("fullscreenchange", closed);
    return () => {
      film.removeEventListener("webkitendfullscreen", closed);
      film.removeEventListener("fullscreenchange", closed);
    };
  }, [stop]);

  const play = () => {
    const film = video.current!;
    const focus = handOver(cover.current!);
    phone.current = window.matchMedia(PHONE).matches;
    // a src wins over the <source>: set once, and kept for who plays it again
    if (phone.current && !film.getAttribute("src")) film.src = FILM.small;
    // the cover stays until the film has a picture: Safari shows what is under it, Chrome would draw a grey panel
    film.poster = picture.current!.currentSrc;
    // on the page before it is asked to play: Safari is strict about a hidden film
    flushSync(() => setPlaying(true));
    film.play().then(
      () => {
        if (!phone.current) film.focus(focus);
        else if (film.webkitEnterFullscreen) film.webkitEnterFullscreen();
        else film.requestFullscreen?.().catch(() => {});
      },
      // refused: it stays in the card, with a play button of its own
      () => {},
    );
  };

  return (
    <section className="lp-film" aria-label={FILM.label}>
      <div className="lp-film__card">
        <Image ref={picture} className="lp-film__picture" src={FILM.cover} alt="" fill sizes={SIZES} quality={90} />
        {playing ? null : (
          <button ref={cover} type="button" className="lp-film__cover" aria-label="Play the film" onClick={play}>
            <span className="lp-film__play" aria-hidden="true">
              <svg viewBox="0 0 12 12" focusable="false">
                <path d="M3.4 1.6v8.8L10.6 6z" />
              </svg>
            </span>
          </button>
        )}
        <video
          ref={video}
          className="lp-film__video"
          data-on={playing ? "" : undefined}
          aria-label={FILM.label}
          tabIndex={playing ? 0 : -1}
          playsInline
          controls
          preload="none"
          controlsList="nodownload noplaybackrate"
          disablePictureInPicture
          onEnded={stop}
        >
          <source src={FILM.src} type="video/mp4" />
        </video>
      </div>
      <noscript dangerouslySetInnerHTML={{ __html: NOSCRIPT }} />
    </section>
  );
}
