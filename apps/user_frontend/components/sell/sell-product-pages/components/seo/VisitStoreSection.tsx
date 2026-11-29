// components/sell/sell-product-pages/components/VisitStoreSection.tsx
import Image from "next/image";
import {
  MapPin,
  Phone,
  MessageCircle,
  Store,
  MessageSquareText,
} from "lucide-react";
import { Reveal } from "@repo/ui";
import {
  STORE,
  phoneHref as defaultPhoneHref,
  whatsappHref as defaultWhatsappHref,
} from "../../../../../lib/constants/contact";

interface Props {
  storeImage?: string;
  cityLabel?: string;
  address?: string;
  phoneHref?: string;
  whatsappHref?: string;
}

export function VisitStoreSection({
  storeImage = "/images/store/hellofi-store.png",
  cityLabel = "Only for Bangalore Sellers",
  address = STORE.fullAddress,
  phoneHref = defaultPhoneHref(),
  whatsappHref = defaultWhatsappHref(),
}: Props) {
  return (
    <Reveal
      y={24}
      className="w-full flex justify-center gap-6 sm:gap-8 lg:gap-10 py-6 sm:py-8 lg:py-10"
    >
      {/* bg-white → bg-[#F3F6FF] so this card reads as distinct from the
          page-bg gradient instead of blending into it. */}
      <div className="w-full max-w-7xl rounded-0 sm:rounded-[24px] bg-[#F3F6FF] sm:bg-[#F3F6FF] p-0 md:p-4 lg:p-4">
        {/* Two-column split now starts at lg (1024px) instead of md
            (768px). iPad Mini portrait is exactly 768px wide, so it was
            hitting md: and getting squeezed into a 380/450px image
            column with barely ~300px left for heading, paragraph,
            address box and buttons. Below lg it stacks: full-width
            image on top, content below, which has room to breathe. */}
        <div className="grid grid-cols-1 lg:grid-cols-[450px_1fr] gap-8 lg:gap-12 items-stretch">
          <div className="relative w-full h-[260px] sm:h-[320px] lg:h-auto rounded-[16px] overflow-hidden shadow-sm">
            <Image
              src={storeImage}
              alt="HelloFi store"
              fill
              className="object-cover"
            />
            <div className="absolute top-5 left-5 flex items-center justify-center h-10 w-10 rounded-full bg-white shadow-md">
              <Store size={18} className="text-sell-blue" />
            </div>
            <span className="absolute bottom-5 left-5 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-gray-900 shadow-md">
              <MessageSquareText size={16} className="text-sell-blue" />
              HelloFi
            </span>
          </div>

          <div className="flex flex-col justify-center min-w-0 py-4">
            <span className="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-sell-blue uppercase">
              <MapPin size={16} />
              {cityLabel}
            </span>

            <h2 className="mt-4 text-2xl sm:text-3xl lg:text-4xl font-extrabold text-hf-navy leading-tight">
              Prefer visiting us{" "}
              <span className="text-sell-blue">instead?</span>
            </h2>

            <p className="mt-4 text-sm sm:text-base lg:text-lg leading-relaxed text-gray-600 max-w-3xl">
              Drop in your device at our office as per your convenience. Our
              experts will inspect it in front of you and get{" "}
              <span className="text-sell-blue font-semibold">
                paid instantly on the spot
              </span>
              .
            </p>

            <div className="mt-6 sm:mt-8 flex items-start gap-4 rounded-xl border border-card-border bg-white p-4 sm:p-5 shadow-sm max-w-3xl">
              <div className="flex items-center justify-center h-10 w-10 rounded-full bg-primary-surface flex-shrink-0 mt-0.5">
                <MapPin size={20} className="text-sell-blue" />
              </div>
              <div>
                <p className="text-base font-bold text-hf-navy">Address</p>
                <p className="mt-1 text-sm sm:text-[15px] leading-snug text-gray-500">
                  {address}
                </p>
              </div>
            </div>

            {/* Removed max-w-2xl mx-auto, which was centering a narrower
                block and creating side padding around the buttons.
                Now w-full so both buttons span the full column width. */}
            <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row gap-4 w-full">
              <a
                href={phoneHref}
                className="flex flex-1 items-center justify-center sm:justify-start gap-4 rounded-xl bg-hf-navy px-6 py-4 text-white transition hover:bg-hf-navy/90 active:scale-[0.98]"
              >
                <div className="flex items-center justify-center h-10 w-10 rounded-full bg-white/10 flex-shrink-0">
                  <Phone size={20} className="text-white" />
                </div>
                <span className="flex flex-col text-left">
                  <span className="text-[15px] font-bold leading-tight">
                    Call Now
                  </span>
                  <span className="text-[13px] text-gray-300 leading-tight mt-1">
                    Talk with our HelloFi Experts
                  </span>
                </span>
              </a>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-1 items-center justify-center sm:justify-start gap-4 rounded-xl border border-success bg-white px-6 py-4 transition hover:bg-success/5 active:scale-[0.98]"
              >
                <div className="flex items-center justify-center h-10 w-10 rounded-full bg-success/10 flex-shrink-0">
                  <MessageCircle size={20} className="text-success" />
                </div>
                <span className="flex flex-col text-left">
                  <span className="text-[15px] font-bold text-success leading-tight">
                    WhatsApp Us
                  </span>
                  <span className="text-[13px] text-gray-500 leading-tight mt-1">
                    Chat with our Sales Executive
                  </span>
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </Reveal>
  );
}
