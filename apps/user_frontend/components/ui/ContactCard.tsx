// components/ui/ContactCard.tsx
// Gradient-bordered card with "Call Now" + "WhatsApp Us" buttons.
import type { ReactNode } from "react";
import { MessageCircle, Phone } from "lucide-react";
import { phoneHref, whatsappHref } from "../../lib/constants/contact";

interface Props {
  /** heading + any copy above the buttons */
  children: ReactNode;
  /** prefilled WhatsApp message */
  whatsappMessage: string;
  className?: string;
}

export function ContactCard({ children, whatsappMessage, className = "p-5" }: Props) {
  return (
    <div className="rounded-2xl bg-gradient-to-r from-[#F9B58A] via-[#E5E7EB] to-[#93C5FD] p-px">
      <div className={`rounded-[15px] bg-[#F7F8FC] ${className}`}>
        {children}

        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <a
            href={phoneHref()}
            className="flex flex-1 items-center gap-3 rounded-xl bg-[#101B4A] px-4 py-3 text-white transition hover:bg-[#0B1438]"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10">
              <Phone size={16} />
            </span>
            <span className="text-left">
              <span className="block text-sm font-bold">Call Now</span>
              <span className="block text-[11px] text-white/70">
                Talk with our HelloFi Experts
              </span>
            </span>
          </a>

          <a
            href={whatsappHref(whatsappMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-1 items-center gap-3 rounded-xl border border-[#22C55E] bg-white px-4 py-3 transition hover:bg-[#F0FDF4]"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#22C55E] text-white">
              <MessageCircle size={16} />
            </span>
            <span className="text-left">
              <span className="block text-sm font-bold text-gray-900">WhatsApp Us</span>
              <span className="block text-[11px] text-gray-500">
                Chat with our Sales Executive
              </span>
            </span>
          </a>
        </div>
      </div>
    </div>
  );
}
