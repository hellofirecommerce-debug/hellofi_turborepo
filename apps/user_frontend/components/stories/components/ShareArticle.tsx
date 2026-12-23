"use client";
import { Link2, Share2 } from "lucide-react";
import { toast } from "sonner";

const buttonClass =
  "flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#DCE3F0] bg-white px-4 py-2.5 text-sm font-medium text-hf-title transition hover:border-sell-blue hover:text-sell-blue";

// the link without "#section" or tracking parameters
const pageUrl = () => window.location.origin + window.location.pathname;

export function ShareArticle({ title }: { title: string }) {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(pageUrl());
      toast.success("Link copied");
    } catch {
      toast.error("Could not copy the link");
    }
  };

  const shareOnWhatsApp = () =>
    window.open(
      `https://wa.me/?text=${encodeURIComponent(`${title}\n${pageUrl()}`)}`,
      "_blank",
      "noopener,noreferrer",
    );

  return (
    <section>
      <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
        Share article
      </p>
      <div className="mt-3 flex gap-3 lg:flex-col">
        <button type="button" onClick={copy} className={buttonClass}>
          <Link2 size={16} /> Copy Link
        </button>
        <button type="button" onClick={shareOnWhatsApp} className={buttonClass}>
          <Share2 size={16} /> Share via WhatsApp
        </button>
      </div>
    </section>
  );
}
