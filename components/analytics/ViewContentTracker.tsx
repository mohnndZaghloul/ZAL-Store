
"use client";

import { useEffect, useRef } from "react";

declare global {
  interface Window {
    fbq?: (...args: any[]) => void;
  }
}

type Props = {
  productId: string;
  productName: string;
  price: number;
};

export default function ViewContentTracker({
  productId,
  productName,
  price,
}: Props) {
  const lastTrackedProduct = useRef<string | null>(null);

  useEffect(() => {
    const trackViewContent = () => {
      if (!window.fbq) return;

      if (lastTrackedProduct.current === productId) return;

      lastTrackedProduct.current = productId;

      window.fbq("track", "ViewContent", {
        content_ids: [productId],
        content_name: productName,
        content_type: "product",
        value: Number(price),
        currency: "EGP",
      });
    };

    // Pixel may already be initialized
    if (window.fbq) {
      trackViewContent();
    }

    // Or wait until PageViewTracker initializes it
    window.addEventListener("meta-pixel-ready", trackViewContent);

    return () => {
      window.removeEventListener("meta-pixel-ready", trackViewContent);
    };
  }, [productId, productName, price]);

  return null;
}
