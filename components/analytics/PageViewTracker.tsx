"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

declare global {
  interface Window {
    fbq?: (...args: any[]) => void;
    _fbq?: (...args: any[]) => void;
  }
}

export default function PageViewTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pixelReady, setPixelReady] = useState(false);
  const lastPageView = useRef<string | null>(null);

  const queryString = searchParams.toString();
  const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID;

  // Initialize Meta Pixel
  useEffect(() => {
    if (!pixelId) return;

    if (!window.fbq) {
      const fbq: any = function (...args: any[]) {
        if (fbq.callMethod) {
          fbq.callMethod.apply(fbq, args);
        } else {
          fbq.queue.push(args);
        }
      };

      fbq.queue = [];
      fbq.loaded = true;
      fbq.version = "2.0";

      window.fbq = fbq;
      window._fbq = fbq;

      const script = document.createElement("script");
      script.async = true;
      script.src = "https://connect.facebook.net/en_US/fbevents.js";

      const firstScript = document.getElementsByTagName("script")[0];
      firstScript?.parentNode?.insertBefore(script, firstScript);
    }

    if (typeof window.fbq !== "function") return;

    window.fbq("init", pixelId);

    setPixelReady(true);
    window.dispatchEvent(new Event("meta-pixel-ready"));
  }, [pixelId]);

  // Existing ZAL analytics
  useEffect(() => {
    if (!pathname) return;

    const path = queryString ? `${pathname}?${queryString}` : pathname;

    const controller = new AbortController();

    fetch("/api/analytics", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ path }),
      credentials: "same-origin",
      keepalive: true,
      signal: controller.signal,
    }).catch(() => {
      // Analytics must not interrupt shopping.
    });

    return () => controller.abort();
  }, [pathname, queryString]);

  // Meta Pixel PageView
  useEffect(() => {
    if (!pixelReady || !pathname || !window.fbq) return;

    const pageKey = queryString ? `${pathname}?${queryString}` : pathname;

    if (lastPageView.current === pageKey) return;

    lastPageView.current = pageKey;
    window.fbq("track", "PageView");
  }, [pixelReady, pathname, queryString]);

  return null;
}
