"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Expand } from "lucide-react";
import styles from "./community-gallery.module.css";

// Only the three visible cards are mounted. The original screenshots stay in public assets.
const communityImages = [
  { name: "market", title: "市场交流", width: 377, height: 757 },
  { name: "macro", title: "宏观讨论", width: 352, height: 661 },
  { name: "research", title: "投研分享", width: 360, height: 631 },
  { name: "discussion", title: "观点讨论", width: 366, height: 659 },
  { name: "review", title: "市场复盘", width: 367, height: 657 },
  { name: "framework", title: "研究思路", width: 360, height: 690 },
] as const;

const caption = "历史群聊片段，仅展示交流形式；个别收益不代表未来表现，不构成买卖建议。";
const wrapIndex = (index: number) => (index + communityImages.length) % communityImages.length;
const imageSrc = (name: string) => `/images/vip/community-${name}.png`;

export function CommunityGallery() {
  const [activeIndex, setActiveIndex] = useState(0);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const previewTouchRef = useRef<{ x: number; y: number; vertical: boolean } | null>(null);
  const suppressPreviewClickUntilRef = useRef(0);

  function movePreview(direction: number) {
    // Cards leave the DOM as the preview moves; keep keyboard focus on the carousel.
    if (stageRef.current?.contains(document.activeElement)) {
      stageRef.current.focus({ preventScroll: true });
    }
    setActiveIndex((current) => wrapIndex(current + direction));
  }

  return (
      <figure
        className={styles.gallery}
        aria-label="Wise VIP 群聊内容预览"
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            movePreview(event.key === "ArrowLeft" ? -1 : 1);
          }
        }}
      >
        <div
          ref={stageRef}
          className={styles.stage}
          role="group"
          aria-roledescription="轮播"
          aria-label="群聊截图轮播，可左右滑动或使用方向键切换，点击图片查看原图"
          tabIndex={0}
          onTouchStart={(event) => {
            const touch = event.touches[0];
            suppressPreviewClickUntilRef.current = 0;
            previewTouchRef.current = event.touches.length === 1
              ? { x: touch.clientX, y: touch.clientY, vertical: false }
              : null;
          }}
          onTouchMove={(event) => {
            const start = previewTouchRef.current;
            const touch = event.touches[0];
            if (!start || !touch || event.touches.length !== 1) {
              previewTouchRef.current = null;
              return;
            }
            const deltaX = Math.abs(touch.clientX - start.x);
            const deltaY = Math.abs(touch.clientY - start.y);
            if (deltaY > 10 && deltaY > deltaX) start.vertical = true;
          }}
          onTouchEnd={(event) => {
            const start = previewTouchRef.current;
            const end = event.changedTouches[0];
            previewTouchRef.current = null;
            if (!start || !end || event.touches.length > 0) return;
            const deltaX = end.clientX - start.x;
            const deltaY = end.clientY - start.y;
            if (Math.abs(deltaX) > 10 || Math.abs(deltaY) > 10) {
              suppressPreviewClickUntilRef.current = Date.now() + 500;
            }
            if (!start.vertical && Math.abs(deltaX) > 50 && Math.abs(deltaX) > Math.abs(deltaY) * 1.5) {
              movePreview(deltaX < 0 ? 1 : -1);
            }
          }}
          onTouchCancel={() => { previewTouchRef.current = null; }}
          onClickCapture={(event) => {
            if (event.detail !== 0 && Date.now() < suppressPreviewClickUntilRef.current) {
              event.preventDefault();
              event.stopPropagation();
            }
          }}
        >
          {([-1, 0, 1] as const).map((position) => {
            const index = wrapIndex(activeIndex + position);
            const item = communityImages[index];
            return (
              <a
                key={item.name}
                href={imageSrc(item.name)}
                className={styles.card}
                data-position={position}
                aria-label={`查看${item.title}群聊截图原图（当前页）`}
              >
                <Image
                  src={imageSrc(item.name)}
                  alt={`${item.title}的历史群聊片段`}
                  width={item.width}
                  height={item.height}
                  sizes="(max-width: 640px) 155px, 220px"
                  className={styles.cardImage}
                  draggable={false}
                />
                <span className={styles.expandHint}><Expand size={13} aria-hidden="true" />查看原图</span>
              </a>
            );
          })}
        </div>

        <div className={styles.controls}>
          <button type="button" className={styles.arrow} onClick={() => movePreview(-1)} aria-label="上一张群聊截图">
            <ArrowLeft size={17} aria-hidden="true" />
          </button>
          <span className={styles.counter} aria-live="polite" aria-atomic="true">
            <strong>{String(activeIndex + 1).padStart(2, "0")}</strong><span aria-hidden="true"> / </span><span className="sr-only">，共</span>06<span className="sr-only">张</span>
          </span>
          <button type="button" className={styles.arrow} onClick={() => movePreview(1)} aria-label="下一张群聊截图">
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        </div>

        <div className={styles.dots} role="group" aria-label="选择群聊截图">
          {communityImages.map((item, index) => (
            <button
              key={item.name}
              type="button"
              aria-label={`预览${item.title}，第 ${index + 1} 张`}
              aria-pressed={activeIndex === index}
              className={styles.dot}
              onClick={() => setActiveIndex(index)}
            ><span /></button>
          ))}
        </div>
        <figcaption className={styles.caption}>左右滑动 · 点击查看原图<br />{caption}</figcaption>
      </figure>
  );
}
