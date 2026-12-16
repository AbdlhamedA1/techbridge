"use client";

import { useRef, useState } from "react";
import { Icon } from "@techbridge/ui";

export interface VideoItem {
  title: string;
  meta: string;
  summary: string;
  tone: "lilac" | "pink" | "blue";
}

/**
 * Intro video cards. The dialog is a native <dialog>, so focus trapping and
 * Escape come from the browser. The player is a poster until the marketing
 * videos are published, and it says so instead of showing a dead iframe.
 */
export function VideoPreview({ items }: { items: readonly VideoItem[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState<VideoItem | null>(null);

  function open(item: VideoItem) {
    setActive(item);
    dialogRef.current?.showModal();
  }

  function close() {
    dialogRef.current?.close();
    setActive(null);
  }

  return (
    <>
      <div className="video-grid">
        {items.map((item) => (
          <button
            key={item.title}
            type="button"
            className="video-card"
            onClick={() => open(item)}
            aria-haspopup="dialog"
          >
            <span className={`video-card__poster video-card__poster--${item.tone}`}>
              <span className="video-card__play" aria-hidden="true">
                <Icon name="play" size={16} />
              </span>
            </span>
            <span className="video-card__body">
              <span className="video-card__title">{item.title}</span>
              <span className="video-card__meta">{item.meta}</span>
            </span>
          </button>
        ))}
      </div>

      <dialog className="video-dialog" ref={dialogRef} onClose={() => setActive(null)}>
        {active ? (
          <div className="video-dialog__inner">
            <div>
              <p className="tb-eyebrow">{active.meta}</p>
              <h3 className="section__title" style={{ fontSize: "var(--tb-text-xl)" }}>
                {active.title}
              </h3>
            </div>
            <div className="video-dialog__poster">Intro video publishing soon</div>
            <p className="tb-muted" style={{ fontSize: "var(--tb-text-sm)" }}>
              {active.summary}
            </p>
            <div className="tb-row" style={{ justifyContent: "flex-end" }}>
              <button type="button" className="tb-btn tb-btn--secondary" onClick={close}>
                Close
              </button>
            </div>
          </div>
        ) : null}
      </dialog>
    </>
  );
}
