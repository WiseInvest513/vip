import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, BookOpen, Building2, CandlestickChart, Check, Crown, MessageCircle, Plus, ShieldCheck } from "lucide-react";
import { CopyTextButton } from "@/components/copy-text-button";
import { getContentViewerTier } from "@/lib/identity/content-viewer";
import { getEnabledVipPartners } from "@/lib/vip/partners";
import { perks } from "@/lib/perks-data";
import { reviewArtwork } from "@/lib/media/portal-artwork";
import { FREE_DISCUSSION_SLUGS } from "@/lib/auth/discussion-access";
import { PUBLIC_PRINCIPLE_LIMIT } from "@/lib/auth/principle-access";
import { curatedDiscussions } from "@/lib/portal/curated-discussions";
import { principles } from "@/lib/portal/principles";
import { LandingExperience } from "./landing-experience";
import { WebsitePreview } from "./preview-media";
import { HistoryShowcase } from "./history-showcase";
import { CommunityGallery } from "./community-gallery";
import { RecentContent } from "./recent-content";
import { FunnelAnalytics } from "./funnel-analytics";
import { ServiceSymbol } from "./service-symbol";
import { brokerageChannels, exchangeOrder, faqs, introductionHref, joinSteps } from "./landing-content";
import styles from "./vip.module.css";
import { withMainSiteAttribution } from "@/lib/main-site-attribution";

const mainSiteHref = (path: string) => withMainSiteAttribution(new URL(path, "https://www.wise-invest.org").href, "/vip");

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Wise VIP | 和认真关注市场的人，把投资聊透",
  description: "从美股到加密，了解 Wise VIP 的市场观察、公司研究、真实讨论与历史复盘，以及公开内容、会员权益和两种加入方式。",
  alternates: { canonical: "/vip" },
};

const memberPaths = [
  {
    id: "market", title: "先理清本周关注重点", lead: "不知道从哪里开始看市场",
    image: "/images/vip/topic-industry.png", alt: "芯片、机械臂、航天火箭与核电设施的立体产业模型",
    tags: ["每周观察", "公开可读"],
    description: "先看观察清单，选出与你关注资产相关的财报、数据和事件。不必追完所有消息，把没想明白的问题留给后面的研究与交流。",
    action: "看看市场观察怎样写", href: "/daily", source: "usage_market",
  },
  {
    id: "company", title: "把一家公司读完整", lead: "对一家公司有兴趣，想看得更深",
    image: "/images/vip/topic-crypto.png", alt: "比特币、以太坊与市场网络的立体研究模型",
    tags: ["公司研究", "VIP 阅读全文"],
    description: "从公司做什么读起，再看竞争、财务和估值。以 NBIS 为样本：算力生意怎样赚钱，又怎样影响股东回报？可以先试读，再决定。",
    action: "试读 NBIS 公司研究", href: "/article/nebius-ai", source: "usage_nbis",
  },
  {
    id: "discussion", title: "带着依据，继续讨论", lead: "已经有判断，希望多看一个角度",
    image: reviewArtwork, alt: "研究笔记、放大镜与时间线的立体复盘模型",
    tags: ["会员群内交流", "观点与复盘"],
    description: "说清自己的依据、时间范围和疑问，再交流哪里需要补充。出现新信息时，可以回看历史原话与日期，重新检查当时的判断。",
    action: "先看一段真实讨论", href: "#vip-history", source: "usage_discussion",
  },
] as const;

const membershipPlans = [
  {
    id: "public", symbol: "discussion", label: "公开体验", title: "先读，先用，再决定",
    rows: [["公司研究", "开放部分试读"], ["精选讨论", `前 ${FREE_DISCUSSION_SLUGS.length} 篇免费`], ["投资准则", `前 ${PUBLIC_PRINCIPLE_LIMIT} 条免费`], ["市场观察与工具", "公开内容继续可用"]],
    note: "先读一篇完整的公开讨论，看看这种研究方式是否适合自己。",
    action: "浏览公开讨论", href: "/chat", event: "sample_read", source: "membership_public",
  },
  {
    id: "vip", symbol: "calendar", label: "VIP · 合作账户核验", title: "把研究与讨论读完整",
    rows: [["公司研究", "阅读全文与完整结论"], ["精选讨论", `全部 ${curatedDiscussions.length} 篇`], ["投资准则", `完整 ${principles.length} 条`], ["会员社群", "参与群内交流"]],
    note: "符合 Wise 合作账户条件，提交资料，经人工核验后开通。",
    action: "查看账户核验条件", href: "#how-it-works", event: "verification_select", source: "membership_vip",
  },
  {
    id: "svip", symbol: "live", label: "SVIP · 直接付费加入", title: "$300 美元 · 长期有效",
    rows: [["内容与社群", "包含 VIP 权益"], ["合作账户资料", "无需提交"], ["开通方式", "确认付款后管理员开通"], ["工具与流程需求", "可联系沟通"]],
    note: "定制是否承接、具体范围、费用及交付时间，另行沟通确认。",
    action: "了解 SVIP 开通方式", href: "#svip", event: "svip_select", source: "membership_svip",
  },
] as const;

export default async function VipPage() {
  const [tier, partners] = await Promise.all([getContentViewerTier(), getEnabledVipPartners()]);
  const isVip = tier === "VIP" || tier === "VIP_PLUS";
  const accountHref = tier ? mainSiteHref("/account/vip") : "/login?callbackUrl=/account/vip";
  const AccountLink = tier ? "a" : Link;
  // Brokerage keeps its unified submission flow. The database still controls verification availability.
  const hasBrokerage = partners.some(partner => partner.type === "BROKERAGE");
  const exchangePartners = partners.filter(partner => partner.type === "EXCHANGE").sort((a, b) => {
    const first = exchangeOrder.indexOf(a.slug), second = exchangeOrder.indexOf(b.slug);
    return (first < 0 ? 99 : first) - (second < 0 ? 99 : second);
  });
  return (
    <div className={styles.page} data-vip-landing>
      <FunnelAnalytics />
      <LandingExperience hero={
        <section id="invitation" tabIndex={-1} aria-labelledby="vip-title" className={styles.hero}>
          <div className={styles.heroCopy}>
            <p className={styles.welcome}><Crown size={16} aria-hidden="true" />WISE VIP<span>一起关注，也一起复盘</span></p>
            <h1 id="vip-title">抓住值得研究的问题，<br /><span>和 Wise 一起把投资聊透。</span></h1>
            <p className={styles.heroDescription}>从美股到加密：先梳理市场重点，再深入研究公司。把问题带进群里，把当时的依据留到下一次复盘。</p>
            <div className={styles.actions}>
              {isVip ? <a className={styles.primary} href={mainSiteHref("/account/vip")}>进入我的 VIP 中心<ArrowRight /></a> : <a className={styles.primary} href="#vip-services" data-vip-event="join_options_click" data-vip-source="hero">看会员权益与加入方式<ArrowRight /></a>}
              <a className={styles.secondary} href="#vip-history" data-vip-event="sample_read" data-vip-source="hero_discussion">先看一段真实讨论<ArrowUpRight size={15} /></a>
            </div>
            <p className={styles.heroFootnote}>每周观察 · 公司研究 · 会员社群 · 历史复盘</p>
          </div>
          <div className={styles.heroGallery}><CommunityGallery /></div>
        </section>
      }>
        <section id="vip-community" tabIndex={-1} aria-labelledby="vip-community-title" className={styles.section}>
          <div className={styles.sectionHeader}><div><p className={styles.eyebrow}>01 / 如何使用</p><h2 id="vip-community-title" className={styles.sectionHeading}>加入之后，从这三件事开始。</h2><p className={styles.sectionIntro}>不用从头刷完所有内容。从你正在关心的问题出发，选一条适合自己的阅读与交流路径。</p></div><span className={styles.sectionAside}>先抓重点，再读研究<br />带着依据参与讨论</span></div>
          <div className={`${styles.topicGrid} ${styles.memberPaths}`}>
            {memberPaths.map(topic => <article key={topic.id}>
              <div className={styles.topicArtwork}><Image src={topic.image} alt={topic.alt} fill sizes="96px" /></div>
              <div className={styles.topicCopy}>
                <p className={styles.topicLead}>{topic.lead}</p><h3>{topic.title}</h3>
                <ul className={styles.topicTags} aria-label={`${topic.title}内容与权限`}>{topic.tags.map(tag => <li key={tag}>{tag}</li>)}</ul>
                <p className={styles.pathDescription}>{topic.description}</p>
                <Link href={topic.href} className={`${styles.textLink} ${styles.pathAction}`} data-vip-event="sample_read" data-vip-source={topic.source}>{topic.action}<ArrowUpRight size={15} /></Link>
              </div>
            </article>)}
          </div>
          <Link href="/chat/earnings-quality" className={styles.readingStrip} data-vip-event="sample_read" data-vip-source="earnings_sample"><BookOpen size={18} /><span><small>还不确定？先读完一篇公开讨论 · 约 4 分钟</small>财报数字很好看，这份增长从哪里来？</span><span className={styles.readingAction}>免费阅读全文<ArrowUpRight size={16} /></span></Link>
          <RecentContent />
        </section>
        <HistoryShowcase />
        <section id="vip-tools" tabIndex={-1} aria-labelledby="vip-tools-title" className={`${styles.section} ${styles.toolsSection}`}>
          <div><p className={styles.eyebrow}>03 / 研究工具</p><h2 id="vip-tools-title" className={styles.sectionHeading}>讨论在群里，<br />研究有工具。</h2><p className={styles.sectionIntro}>CHAIN 跟踪产业与公司，Crypto 辅助查看加密市场。把群里的讨论，延伸到自己的研究里。</p><p className={styles.caption}>公开工具可以直接使用。会员增加的是研究全文、完整讨论与群内参与。</p><a href={mainSiteHref("/website")} className={styles.textLink}>查看全部网站<ArrowUpRight size={15} /></a></div>
          <div className={styles.toolsWell}>
            <article><WebsitePreview name="Wise CHAIN" src="/images/vip/chain-overview.png" href="https://chain.wise-invest.org/" /><div className={styles.toolCopy}><div><h3>CHAIN</h3><p>产业、公司与关键事件</p></div><a href="https://chain.wise-invest.org/" target="_blank" rel="noopener noreferrer" aria-label="打开 CHAIN" className={styles.toolArrow}><ArrowUpRight size={18} /></a></div></article>
            <article><WebsitePreview name="Wise Crypto" src="/images/vip/crypto-overview.png" href="https://crypto.wise-invest.org/" /><div className={styles.toolCopy}><div><h3>Crypto</h3><p>行情观察与风险工具</p></div><a href="https://crypto.wise-invest.org/" target="_blank" rel="noopener noreferrer" aria-label="打开 Crypto" className={styles.toolArrow}><ArrowUpRight size={18} /></a></div></article>
            <p className={styles.toolsCaption}>网站界面截图 · 非实时行情</p>
          </div>
        </section>
        <section id="vip-services" tabIndex={-1} aria-labelledby="vip-services-title" className={`${styles.section} ${styles.servicesSection}`}>
          <div className={styles.sectionHeader}><div><p className={styles.eyebrow}>04 / 会员权益</p><h2 id="vip-services-title" className={styles.sectionHeading}>公开能看到什么，加入后多得到什么？</h2><p className={styles.sectionIntro}>研究全文、完整讨论与群内参与，是会员增加的内容。已有公开内容继续开放。</p></div><span className={styles.sectionAside}>两种加入方式<br />均包含 VIP 内容权益</span></div>
          <div className={`${styles.serviceGrid} ${styles.membershipPlans}`}>
            {membershipPlans.map(plan => <article key={plan.id}>
              <div className={styles.serviceTop}><ServiceSymbol kind={plan.symbol} /><span>{plan.label}</span></div>
              <h3>{plan.title}</h3>
              <ul className={`${styles.platformList} ${styles.planRows}`} aria-label={`${plan.label}内容范围`}>{plan.rows.map(([name, value]) => <li key={name}><span>{name}</span><span className={styles.caption}>{value}</span></li>)}</ul>
              <p className={styles.planNote}>{plan.note}</p>
              <Link href={plan.href} className={`${plan.id === "public" ? styles.secondary : styles.primary} ${styles.planAction}`} data-vip-event={plan.event} data-vip-source={plan.source}>{plan.action}<ArrowUpRight size={15} /></Link>
            </article>)}
          </div>
          <div className={styles.readingStrip}><BookOpen size={18} /><span><small>会员社群怎样持续使用</small>日常交流 · 每周观察清单 · 每月 1–2 场线上对谈</span><span className={styles.readingAction}>以群内公告为准</span></div>
        </section>
        <section id="vip-point" tabIndex={-1} aria-labelledby="vip-point-title" className={styles.pointSection}>
          <div><p className={styles.eyebrow}>05 / 观点回看</p><h2 id="vip-point-title">回看当时的观点，<br />对照后来的变化。</h2><p>公开回看群内原话、时间与历史行情快照。把讨论放回当时的背景，了解观点是怎样形成的。</p><Link href="/point" className={styles.primary} data-vip-event="sample_read" data-vip-source="historical_viewpoints">查看公开历史观点<ArrowRight /></Link></div>
          <div className={styles.pointPreview}><div className={styles.pointPreviewHeader}><span><CandlestickChart size={16} />观点追踪</span><span><BookOpen size={12} />公开历史记录</span></div><div className={styles.pointColumns} aria-hidden="true"><span>关注标的</span><span>当时观点</span><span>记录日期</span></div><div className={styles.pointPlaceholder}><div><span>公司研究</span><i /><i /></div><div><span>赛道讨论</span><i /><i /></div></div><div className={styles.pointPreviewFooter}><ShieldCheck size={14} />结合日期，回看当时的判断</div><p className={styles.pointCaption}>仅作界面示意。观点追踪页公开可读；当前历史快照截至 2026.10.07，请结合记录日期阅读。历史表现不代表未来收益。</p></div>
        </section>
        <section id="how-it-works" tabIndex={-1} aria-labelledby="vip-join-title" className={`${styles.section} ${styles.joining}`}>
          <div data-vip-reveal><h2 id="vip-join-title" className={styles.sectionHeading}>选择适合自己的加入方式。</h2><p className={styles.sectionIntro}>已有符合条件的 Wise 合作账户，可以按下方要求提交核验。也可以直接付费加入 SVIP，无需提交合作账户资料；两种方式都包含 VIP 社群与内容权益。</p><a href="#svip" className={`${styles.textLink} ${styles.joinAlternative}`} data-vip-event="svip_select" data-vip-source="verification_alternative">了解 $300 美元、长期有效的 SVIP<ArrowRight size={15} /></a></div>
          <div className={styles.eligibility}>
            <article className={styles.qualification} data-vip-reveal><h3><Building2 aria-hidden="true" />券商账户</h3>
              {hasBrokerage ? <ul className={styles.platformList}>{brokerageChannels.map(channel => <li key={channel.name}><span>{channel.name}</span>{channel.href ? <a href={mainSiteHref(channel.href)} className={styles.textLink} aria-label={`${channel.name}：${channel.cta}`}>{channel.cta}<ArrowUpRight size={12} /></a> : <span className={styles.pending}>{channel.cta}</span>}</li>)}</ul> : <p className={styles.sectionIntro}>券商账户核验暂未开放，请以账户中心的可选渠道为准。</p>}
              <div className={styles.conditions}><strong>申请条件</strong><p>通过 Wise 合作渠道<strong className="!inline">开户、入金并激活账户</strong>后，再提交核验。</p></div><a href={mainSiteHref("/perk/broker")} className={styles.textLink}>了解券商合作渠道<ArrowUpRight size={15} /></a>
            </article>
            <article className={styles.qualification} data-vip-reveal><h3><CandlestickChart aria-hidden="true" />交易所账户</h3>
              <ul className={styles.platformList}>{exchangePartners.map(partner => {
                const rawHref = perks.find(perk => perk.category === "Crypto" && perk.id === partner.slug)?.tutorialLink;
                const href = rawHref ? mainSiteHref(rawHref) : undefined;
                return <li key={partner.slug}><span>{partner.name}</span>{href ? <a href={href} className={styles.textLink} aria-label={`${partner.name}：查看教程`}>查看教程<ArrowUpRight size={12} /></a> : null}</li>;
              })}</ul>
              {exchangePartners.length === 0 ? <p className={styles.sectionIntro}>交易所账户核验暂未开放，请以账户中心为准。</p> : null}
              <div className={styles.conditions}><strong>申请条件</strong><p>账户必须<strong className="!inline">绑定 Wise 邀请关系</strong>，并<strong className="!inline">入金 1000U、完成 10000U 合约交易</strong>后，再提交核验。</p></div><a href={mainSiteHref("/perk/crypto")} className={styles.textLink}>了解交易所合作渠道<ArrowUpRight size={15} /></a>
            </article>
          </div>
          <h3 className={styles.stepsTitle}>加入流程，只需 5 步。</h3><ol className={styles.steps}>{joinSteps.map(([title, description], index) => <li key={title}><span className={styles.stepNumber}>{String(index + 1).padStart(2, "0")}</span><h4>{title}</h4><p>{description}</p></li>)}</ol>
          <div className={styles.joinCallout} data-vip-reveal><div><h3>已经准备好了？</h3><p>提交真实的合作账户，人工核验通过后即可加入。<br />不是填入邀请码，就自动获得 VIP。</p></div><AccountLink className={styles.primary} href={accountHref} data-vip-event={isVip ? undefined : "verification_start"} data-vip-source="account_verification">{isVip ? "查看我的 VIP 权益" : tier ? "提交账户核验" : "登录并提交核验"}<ArrowRight /></AccountLink></div>
          <p className={styles.joinNote}><ShieldCheck size={15} />请选择自己真实需要、适合所在地区的账户，量力参与；无需为获得 VIP 使用杠杆或承担不适合自己的风险。</p>
        </section>
        <section id="svip" tabIndex={-1} aria-labelledby="svip-title" className={`${styles.section} ${styles.svipSection}`}>
          <div className={styles.svipCopy} data-vip-reveal><span className={styles.serviceNumber}>Wise SVIP</span><h2 id="svip-title" className={styles.sectionHeading}>直接加入 SVIP，<br />获得完整内容与社群权益。</h2><p className={styles.sectionIntro}>阅读 VIP 研究全文、全部精选讨论和完整十条准则，参与会员社群交流。无需提交合作账户资料，确认付款后由管理员为 Wise ID 开通。</p><p className={styles.caption}>工具与研究流程的需求可以另行提出。是否承接、交付范围、时间与费用，需要单独确认。</p></div>
          <div className={styles.svipDetails} data-vip-reveal>
            <p className={styles.svipPrice}><span>$</span>300<span className={styles.svipTerm}>美元 · 长期有效</span></p>
            <ul className={styles.svipBenefits}><li><Check size={17} />VIP 研究全文、完整准则与精选讨论</li><li><Check size={17} />参与会员社群交流</li><li><Check size={17} />工具与研究流程需求沟通（定制另议）</li></ul>
            <div className={styles.svipContact}><p>微信 <strong>WiseInvest520</strong></p><CopyTextButton value="WiseInvest520" className={styles.svipButton} analyticsEvent="svip_contact_copied">复制微信，联系开通</CopyTextButton><p className={styles.caption}>确认权益与付款方式后，由管理员为你的 Wise ID 开通。</p></div>
          </div>
        </section>
        <section id="vip-faq" tabIndex={-1} aria-labelledby="vip-faq-title" className={`${styles.section} ${styles.faqSection}`}>
          <h2 id="vip-faq-title" className={styles.sectionHeading}>加入之前，你可能还想知道。</h2>
          <div className={styles.faqList}>{faqs.map((faq, index) => <details key={faq.question} open={index === 0}><summary>{faq.question}<Plus aria-hidden="true" /></summary><div className={styles.faqAnswer}><p>{faq.answer}</p>{faq.href ? <a href={mainSiteHref(faq.href)} className={styles.textLink}>{faq.linkLabel}<ArrowUpRight size={14} /></a> : null}</div></details>)}</div>
          <div className={styles.finalInvite} data-vip-reveal><h2>期待与你，一起把投资做下去。</h2><p>先了解，再决定。我们更期待长期、认真、有价值的同行。</p><div className={styles.actions}><a href="#vip-services" className={styles.primary} data-vip-event="join_options_click" data-vip-source="footer">查看加入方式<ArrowRight /></a><a href="https://t.me/WiseInvest513Chat" className={`${styles.secondary} ${styles.communityButton}`}><MessageCircle size={16} />先加入免费群</a></div><a href={mainSiteHref(introductionHref)} className={`${styles.textLink} mt-6`}>阅读完整 VIP 体系介绍<ArrowUpRight size={14} /></a></div>
        </section>
      </LandingExperience>
    </div>
  );
}
