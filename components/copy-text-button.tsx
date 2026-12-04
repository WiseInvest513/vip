"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";
import { trackVipFunnel } from "@/lib/analytics/vip-funnel";

export function CopyTextButton({
  value,
  children,
  className,
  analyticsEvent,
}: {
  value: string;
  children?: React.ReactNode;
  className?: string;
  analyticsEvent?: "svip_contact_copied";
}) {
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);
  const reset = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => { if (reset.current) clearTimeout(reset.current); }, []);

  return (
    <button
      type="button"
      onClick={async () => {
        if (reset.current) clearTimeout(reset.current);
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          setFailed(false);
          if (analyticsEvent) trackVipFunnel(analyticsEvent, "svip_contact");
        } catch {
          setCopied(false);
          setFailed(true);
        }
        reset.current = setTimeout(() => { setCopied(false); setFailed(false); }, 2400);
      }}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-black text-slate-700 transition-colors hover:border-amber-300 hover:bg-amber-50 hover:text-amber-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-amber-800 dark:hover:bg-amber-950/30 dark:hover:text-amber-200",
        className
      )}
    >
      {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
      <span aria-live="polite">{copied ? "已复制" : failed ? "复制失败，请手动复制" : (children ?? "复制")}</span>
    </button>
  );
}
