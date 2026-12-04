"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { trackVipFunnel, VIP_FUNNEL_EVENTS, type VipFunnelEvent } from "@/lib/analytics/vip-funnel";

export function FunnelAnalytics() {
  const pathname = usePathname();
  const viewed = useRef(new Set<string>());
  useEffect(() => {
    const root = document.querySelector<HTMLElement>("[data-vip-landing]");
    if (!root) return;
    if (!viewed.current.has(`${pathname}:landing`)) {
      viewed.current.add(`${pathname}:landing`);
      trackVipFunnel("landing_view");
    }
    const onClick = (event: MouseEvent) => {
      if (event.button !== 0) return;
      const control = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-vip-event]") : null;
      if (!control || !root.contains(control)) return;
      const name = control.dataset.vipEvent;
      if (VIP_FUNNEL_EVENTS.includes(name as VipFunnelEvent)) trackVipFunnel(name as VipFunnelEvent, control.dataset.vipSource);
    };
    root.addEventListener("click", onClick, true);
    const benefits = document.getElementById("vip-services");
    const observer = benefits && "IntersectionObserver" in window ? new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      const key = `${pathname}:benefits`;
      if (!viewed.current.has(key)) {
        viewed.current.add(key);
        trackVipFunnel("benefits_view", "membership_comparison");
      }
      observer?.disconnect();
    }, { threshold: 0.2 }) : null;
    if (benefits) observer?.observe(benefits);
    return () => { root.removeEventListener("click", onClick, true); observer?.disconnect(); };
  }, [pathname]);
  return null;
}
