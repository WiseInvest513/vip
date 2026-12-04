"use client";

import Image from "next/image";
import { useState } from "react";
import * as Tabs from "@radix-ui/react-tabs";
import { Expand } from "lucide-react";
import styles from "./vip.module.css";

type PreviewImage = { src: string; label: string; alt: string; width: number; height: number };

const reports: PreviewImage[] = [
  { src: "/images/vip/report-semiconductors.png", label: "行业观察", alt: "日报样例：AI 硬件与半导体的均线、量能和结构观察", width: 2388, height: 1568 },
  { src: "/images/vip/report-watchlist.png", label: "重点个股", alt: "日报样例：用户重点关注股观察清单", width: 2392, height: 1606 },
  { src: "/images/vip/report-trade-plan.png", label: "明日计划", alt: "日报样例：明日交易计划与观察条件", width: 2400, height: 1596 },
];

export function WebsitePreview({ src, name, href, width = 1440, height = 1100 }: { src: string; name: string; href: string; width?: number; height?: number }) {
  const image = { src, label: name, alt: `${name} 网站实际界面`, width, height };
  return (
    <>
      <div className={styles.websitePreview}>
        <div className={styles.browserBar}><span aria-hidden="true" className={styles.browserDots}>•••</span><span>{new URL(href).hostname}</span><Expand aria-hidden="true" size={13} /></div>
        <a href={src} className={styles.imageButton} aria-label={`查看 ${name} 网站截图原图（当前页）`}>
          <Image src={src} width={width} height={height} alt={image.alt} sizes="(min-width: 1280px) 650px, (min-width: 768px) 55vw, 92vw" className={styles.siteImage} />
          <span className={styles.zoomHint}><Expand size={14} />查看原图</span>
        </a>
      </div>
    </>
  );
}

export function ReportPreview() {
  const [selected, setSelected] = useState(reports[0].label);
  const current = reports.find(report => report.label === selected) ?? reports[0];
  return (
    <>
      <Tabs.Root value={selected} onValueChange={setSelected} className={styles.reportPreview}>
        <div className={styles.reportToolbar}>
          <Tabs.List aria-label="日报样例类型" className={styles.reportTabs}>
            {reports.map(report => <Tabs.Trigger key={report.label} value={report.label}>{report.label}</Tabs.Trigger>)}
          </Tabs.List>
          <a href={current.src} aria-label="查看日报样例原图（当前页）" className={styles.expandReport}><Expand size={15} aria-hidden="true" /><span>查看原图</span></a>
        </div>
        {reports.map(report => (
          <Tabs.Content key={report.label} value={report.label} className={styles.reportPanel}>
            <a href={report.src} className={styles.imageButton} aria-label={`查看${report.label}日报样例原图（当前页）`}>
              <Image src={report.src} alt={report.alt} width={report.width} height={report.height} sizes="(min-width: 1280px) 650px, (min-width: 768px) 55vw, 92vw" className={styles.reportImage} />
              <span className={styles.reportImageHint}>查看完整日报节选<Expand size={14} /></span>
            </a>
          </Tabs.Content>
        ))}
      </Tabs.Root>
      <p className={styles.caption}>日报节选，仅作内容样例，不代表当前行情或投资建议。点击图片可在当前页查看原图。</p>
    </>
  );
}
