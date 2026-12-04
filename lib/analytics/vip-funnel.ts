"use client";

import { track } from "@vercel/analytics";

export const VIP_FUNNEL_EVENTS = [
  "landing_view", "benefits_view", "join_options_click", "sample_read",
  "verification_select", "verification_start", "svip_select", "svip_contact_copied",
] as const;
export type VipFunnelEvent = typeof VIP_FUNNEL_EVENTS[number];

/** Anonymous intent events. Actual verification/payment happens on the main site. */
export function trackVipFunnel(event: VipFunnelEvent, source?: string) {
  if (typeof window === "undefined") return;
  const route = window.location.pathname;
  if (route !== "/join" && route !== "/vip") return;
  const placement = source && /^[a-z0-9_-]{1,48}$/.test(source) ? source : "landing";
  try {
    // Child effects may run before <Analytics /> mounts. Use the SDK queue
    // so the first landing event survives script initialization.
    window.va ??= (...params) => { (window.vaq ??= []).push(params); };
    track(`vip_${event}`, { route, source: placement });
  } catch {
    // Analytics must never interrupt reading, login navigation or contact copying.
  }
}
