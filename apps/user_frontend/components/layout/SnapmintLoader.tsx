"use client";
// Loads Snapmint's merchant script once and re-runs it on every route change,
// so any <span data-snapmint-price=…> on the page renders its EMI widget.
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { SNAPMINT_MERCHANT_ID } from "../../lib/constants/payments";

declare global {
  interface Window {
    loadOnPage?: () => void;
  }
}

const SCRIPT_URL = `https://checkout-merchant.snapmint.com/js/v1/${SNAPMINT_MERCHANT_ID}`;

function initSnapmint() {
  if (typeof window.loadOnPage !== "function") return;
  try {
    window.loadOnPage();
  } catch (err) {
    console.error("[Snapmint] widget init failed:", err);
  }
}

export function SnapmintLoader() {
  const pathname = usePathname();

  useEffect(() => {
    if (!SNAPMINT_MERCHANT_ID) return; // not configured → do nothing

    const timers: ReturnType<typeof setTimeout>[] = [];
    // retry a few times — the new page's widgets may render a little later
    const initSoon = (delays: number[]) => delays.forEach((d) => timers.push(setTimeout(initSnapmint, d)));

    const existing = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT_URL}"]`);
    if (existing) {
      initSoon([300, 800, 1500]);
    } else {
      const script = document.createElement("script");
      script.src = SCRIPT_URL;
      script.async = true;
      script.onload = () => initSoon([300, 800]);
      script.onerror = () => console.error("[Snapmint] failed to load script");
      document.body.appendChild(script);
    }
    return () => timers.forEach(clearTimeout);
  }, [pathname]);

  return null;
}
