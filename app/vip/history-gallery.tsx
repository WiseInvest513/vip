"use client";

import Image from "next/image";
import { useRef, useState, type TouchEvent } from "react";
import { ArrowLeft, ArrowRight, Expand } from "lucide-react";
import { historyScreenshots } from "./history-screenshots";
import styles from "./history-gallery.module.css";

const total = historyScreenshots.length;

export function HistoryGallery() {
  const [activeIndex, setActiveIndex] = useState(0);
  const touchRef = useRef<{ x: number; y: number; vertical: boolean } | null>(null);
  const suppressClickUntilRef = useRef(0);
  const selected = historyScreenshots[activeIndex];
  const counter = `${String(activeIndex + 1).padStart(2, "0")} / ${total}`;

  function move(direction: number) {
    setActiveIndex((current) => (current + direction + total) % total);
  }

  function onTouchStart(event: TouchEvent<HTMLDivElement>) {
    const touch = event.touches[0];
    suppressClickUntilRef.current = 0;
    touchRef.current = event.touches.length === 1
      ? { x: touch.clientX, y: touch.clientY, vertical: false }
      : null;
  }

  function onTouchMove(event: TouchEvent<HTMLDivElement>) {
    const start = touchRef.current;
    const touch = event.touches[0];
    if (!start || !touch || event.touches.length !== 1) {
      touchRef.current = null;
      return;
    }
    const dx = Math.abs(touch.clientX - start.x);
    const dy = Math.abs(touch.clientY - start.y);
    if (dy > 10 && dy > dx) start.vertical = true;
  }

  function onTouchEnd(event: TouchEvent<HTMLDivElement>) {
    const start = touchRef.current;
    const end = event.changedTouches[0];
    touchRef.current = null;
    if (!start || !end || event.touches.length > 0) return;
    const dx = end.clientX - start.x;
    const dy = end.clientY - start.y;
    if (Math.abs(dx) > 10 || Math.abs(dy) > 10) suppressClickUntilRef.current = Date.now() + 500;
    if (!start.vertical && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) move(dx < 0 ? 1 : -1);
  }

  const swipeHandlers = {
    onTouchStart,
    onTouchMove,
    onTouchEnd,
    onTouchCancel: () => { touchRef.current = null; },
  };

  return (
      <figure
        className={styles.gallery}
        aria-label="历史战绩聊天记录"
        aria-roledescription="轮播"
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            move(event.key === "ArrowLeft" ? -1 : 1);
          }
        }}
      >
        <div
          className={styles.stage}
          {...swipeHandlers}
          onClickCapture={(event) => {
            if (event.detail !== 0 && Date.now() < suppressClickUntilRef.current) {
              event.preventDefault();
              event.stopPropagation();
            }
          }}
        >
          <a
            href={selected.src}
            className={styles.imageButton}
            aria-label={`查看历史记录原图：${selected.title}，第 ${activeIndex + 1} 张，共 ${total} 张（当前页）`}
          >
            <Image
              key={selected.src}
              src={selected.src}
              alt={selected.title}
              width={selected.width}
              height={selected.height}
              sizes="(max-width: 380px) 190px, 224px"
              className={styles.previewImage}
              draggable={false}
            />
            <span className={styles.expandHint}><Expand size={13} aria-hidden="true" />查看原图</span>
          </a>
        </div>

        <div className={styles.controls}>
          <button type="button" className={styles.arrow} onClick={() => move(-1)} aria-label="上一张历史记录"><ArrowLeft size={17} aria-hidden="true" /></button>
          <span className={styles.counter} aria-live="polite" aria-atomic="true" aria-label={`第 ${activeIndex + 1} 张，共 ${total} 张`}>{counter}</span>
          <button type="button" className={styles.arrow} onClick={() => move(1)} aria-label="下一张历史记录"><ArrowRight size={17} aria-hidden="true" /></button>
        </div>
        <figcaption className={styles.caption}>左右滑动 · 点击查看完整记录</figcaption>
      </figure>
  );
}
