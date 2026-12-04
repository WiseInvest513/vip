import Link from "next/link";
import { ArrowUpRight, CalendarDays, BookOpen } from "lucide-react";
import { getPublishedIssues } from "@/lib/daily/issues";
import { articles } from "@/lib/articles/content";
import styles from "./vip.module.css";

/** Server component: only public titles and publication dates reach the page. */
export function RecentContent() {
  const latestIssue = getPublishedIssues()[0];
  const latestResearch = articles.reduce<(typeof articles)[number] | undefined>(
    (latest, article) => !latest || article.date > latest.date ? article : latest,
    undefined,
  );
  if (!latestIssue && !latestResearch) return null;
  return <div aria-label="最近发布的内容">
    {latestIssue && <Link href={`/daily?issue=${latestIssue.id}`} className={styles.readingStrip} data-vip-event="sample_read" data-vip-source="recent_weekly">
      <CalendarDays size={18} aria-hidden="true" />
      <span><small>最近一期市场观察 · <time dateTime={latestIssue.dateISO}>{latestIssue.date}</time> 发布{latestIssue.periodLabel ? ` · 观察周期 ${latestIssue.periodLabel}` : ""}</small>{latestIssue.title}</span>
      <span className={styles.readingAction}>公开阅读<ArrowUpRight size={16} aria-hidden="true" /></span>
    </Link>}
    {latestResearch && <Link href={`/article/${latestResearch.slug}`} className={styles.readingStrip} data-vip-event="sample_read" data-vip-source="recent_research">
      <BookOpen size={18} aria-hidden="true" />
      <span><small>最近发布的研究文章 · <time dateTime={latestResearch.date}>{latestResearch.date.replaceAll("-", ".")}</time> · 约 {latestResearch.readingMinutes} 分钟</small>{latestResearch.title}</span>
      <span className={styles.readingAction}>{latestResearch.access === "public" ? "公开阅读" : "开放试读"}<ArrowUpRight size={16} aria-hidden="true" /></span>
    </Link>}
  </div>;
}
