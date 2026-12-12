"use client";

import { useEffect } from "react";
import { trackEvent } from "@/lib/analytics";

export default function ConsentAnalytics() {
  useEffect(() => {
    trackEvent("page_view", { page: window.location.pathname });
    const handleClick = (event: MouseEvent) => {
      const target = (event.target as HTMLElement)?.closest<HTMLElement>("[data-track]");
      if (!target) return;
      const name = target.dataset.track;
      if (!name) return;
      trackEvent(name, {
        placement: target.dataset.trackPlacement || "unknown",
        page: window.location.pathname,
        plan: target.dataset.trackPlan || "",
      });
    };
    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, []);

  return null;
}
