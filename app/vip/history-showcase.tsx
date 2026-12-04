import Link from "next/link";
import { ArrowUpRight, BookOpen, Plus } from "lucide-react";
import { HistoryGallery } from "./history-gallery";
import { ProfitStrip } from "./profit-strip";
import vip from "./vip.module.css";
import styles from "./history-showcase.module.css";

const discussedProducts = ["INTC", "BE", "MRVL", "AVGO", "SNDK", "MU", "SKHY", "BTC", "ETH", "RKLB", "SPCX", "TQQQ", "SOXL"] as const;

export function HistoryShowcase() {
  return (
    <section id="vip-history" tabIndex={-1} aria-labelledby="vip-history-title" className={styles.section}>
      <header className={styles.header}>
        <h2 id="vip-history-title">一句“没卖掉”，我们会继续追问什么？</h2>
        <p>博通 AVGO · <time dateTime="2026-09-11">2026.09.11</time> · 以下为原始讨论的编辑整理，可打开完整上下文。</p>
      </header>

      <article className={styles.featured} aria-label="博通讨论案例：目标没到，还是没有执行">
        <div className={styles.details}>
          <span className={styles.eyebrow}>从一个真实问题开始</span>
          <h3>先把问题问准确，<br />才知道该复盘什么。</h3>
          <p className={styles.introduction}>
            一位群友遗憾之前没有卖掉博通。进一步聊下来，才确认：价格没有到他预设的目标。
          </p>
          <div className={`${vip.joinCallout} ${styles.caseQuote}`}>
            <p className={`${vip.caption} ${styles.quoteLabel}`}>群友原话节选</p>
            <blockquote className={styles.quoteText}>“设置的价格高了点”</blockquote>
          </div>
          <p className={styles.recordNote}>关键追问：到了目标没执行，还是目标根本没到？</p>
        </div>

        <div className={styles.caseOptions}>
          <article className={vip.qualification}>
            <h3>目标到了，却没执行</h3>
            <p className={vip.sectionIntro}>回看临时改变决定时有没有新信息，还是因为想再多赚一点，偏离了原来的计划。</p>
          </article>
          <article className={`${vip.qualification} ${vip.joinCallout} ${styles.confirmedCase}`}>
            <p className={styles.eyebrow}>这次讨论确认的情况</p>
            <h3>价格始终没有到目标</h3>
            <p className={vip.sectionIntro}>回看目标的依据、准备等待多久，以及判断条件有没有变化。需要检查的是预期，不能简单归为不守纪律。</p>
          </article>
        </div>
      </article>

      <Link
        href="/chat/investment-principles"
        className={vip.readingStrip}
        data-vip-event="sample_read"
        data-vip-source="discussion_case"
      >
        <BookOpen size={18} aria-hidden="true" />
        <span><small>带走一个可以继续使用的复盘方法</small>先写清参与理由、持有周期和退出条件，再区分预期与执行。</span>
        <span className={vip.readingAction}>完整讨论 · 8 分钟<ArrowUpRight size={16} aria-hidden="true" /></span>
      </Link>

      <div className={`${vip.faqList} ${styles.archive}`}>
        <details>
          <summary>展开历史截图与群友反馈<Plus aria-hidden="true" /></summary>
          <div className={styles.archiveBody}>
            <header className={styles.header}>
              <h3 id="vip-history-archive-title" className={styles.archiveHeading}>盈利截图</h3>
              <p>一些阶段性的收益记录，保留截图中的原始信息。</p>
            </header>

            <ProfitStrip />

            <header className={`${styles.header} ${styles.caseHeader}`}>
              <h3>历史战绩</h3>
              <p>过去的讨论与反馈，留在原始记录里。</p>
            </header>

            <article className={styles.featured} aria-label="历史群聊记录与反馈">
              <div className={styles.details}>
                <span className={styles.eyebrow}>群内讨论 · 群友反馈</span>
                <h4>聊过的机会，<br />留下的记录。</h4>
                <p className={styles.introduction}>
                  过去，我们在群内讨论、跟踪过这些标的，也曾带领群友在其中一些机会中，取得不错的阶段性结果。
                </p>

                <ul className={styles.products} aria-label="过去群内讨论过的标的">
                  {discussedProducts.map((product) => <li key={product}>{product}</li>)}
                </ul>
                <p className={styles.recordNote}>从当时的观点，到后续的跟踪与反馈。<br />翻一翻截图，看看我们是怎么聊的。</p>
              </div>

              <HistoryGallery />
            </article>

            <div className={styles.disclaimer}>
              <p>以上为部分历史聊天记录与群友反馈，并非完整交易记录，个别结果不代表所有成员的表现。</p>
              <p>历史表现不代表未来收益，不构成投资建议。</p>
            </div>
          </div>
        </details>
      </div>
    </section>
  );
}
