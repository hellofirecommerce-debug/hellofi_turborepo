import {
  ArrowRight,
  Building2,
  Check,
  ChevronRight,
  Clock,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Truck,
  Video,
} from "lucide-react";
import { STORE, SUPPORT_PHONE, SUPPORT_WHATSAPP } from "../../../../lib/content/product-details/productDetails.content";

interface Props {
  productTitle: string;
}

function waLink(text: string) {
  const num = SUPPORT_WHATSAPP.replace(/\D/g, "");
  return `https://wa.me/${num}?text=${encodeURIComponent(text)}`;
}

export function CheckBeforeYouBuy({ productTitle }: Props) {
  const callHref = SUPPORT_PHONE ? `tel:+${SUPPORT_PHONE.replace(/\D/g, "")}` : undefined;

  return (
    <section className="overflow-hidden rounded-2xl border border-card-border bg-white">
      <div className="bg-sell-blue px-4 py-3 text-center text-white">
        <h2 className="text-lg font-bold sm:text-xl">Check Before You Buy</h2>
        <p className="text-[11px] text-white/85 sm:text-xs">
          Zero risk — inspect it first, pay only if you&apos;re satisfied
        </p>
      </div>

      <div className="flex flex-col gap-3 bg-card-surface p-3 sm:p-4">
        {/* Book a look at home */}
        <div className="rounded-xl border border-amber-300 bg-white p-3.5 sm:p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-sell-blue">
                <Truck size={20} />
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-bold text-hf-title sm:text-base">
                    Book a Look at Home
                  </h3>
                  <span className="rounded bg-amber-300 px-1.5 py-0.5 text-[9px] font-bold text-amber-900">
                    ⚡ IN 2 HRS
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-gray-500 sm:text-xs">
                  We bring it to your doorstep, check everything, buy only if satisfied
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {["Free delivery", "No advance"].map((t) => (
                    <span
                      key={t}
                      className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700"
                    >
                      <Check size={11} /> {t}
                    </span>
                  ))}
                  <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-medium text-primary">
                    <MapPin size={11} /> Within 5Km of Koramangala Bengaluru
                  </span>
                </div>
              </div>
            </div>

            <a
              href={waLink(`Hi HelloFi, I'd like to book a home look for ${productTitle}.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-sell-blue px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-light-hover sm:self-center"
            >
              Book Now <ArrowRight size={16} />
            </a>
          </div>
        </div>

        {/* Video demo / Store */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <a
            href={waLink(`Hi HelloFi, I'd like a video demo of ${productTitle}.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-xl border border-card-border bg-white p-3 transition hover:border-primary-light/50"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-gray-600">
              <Video size={17} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-semibold text-gray-800 sm:text-sm">
                Schedule Video Demo
              </span>
              <span className="block text-[10px] text-gray-500 sm:text-[11px]">
                See the real product in a video call
              </span>
              <span className="mt-0.5 flex items-center gap-1 text-[10px] text-gray-400">
                <MapPin size={10} /> Available pan-India
              </span>
            </span>
            <ChevronRight size={16} className="shrink-0 text-gray-400" />
          </a>

          <a
            href={STORE.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-xl border border-card-border bg-white p-3 transition hover:border-primary-light/50"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-gray-600">
              <Building2 size={17} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-semibold text-gray-800 sm:text-sm">
                {STORE.name}
              </span>
              <span className="block truncate text-[10px] text-gray-500 sm:text-[11px]">
                {STORE.shortAddress}
              </span>
              <span className="mt-0.5 flex items-center gap-1 text-[10px] text-gray-400">
                <Clock size={10} /> {STORE.hours}
              </span>
            </span>
            <ChevronRight size={16} className="shrink-0 text-gray-400" />
          </a>
        </div>

        {/* WhatsApp */}
        <a
          href={waLink(`Hi HelloFi, I have a question about ${productTitle}.`)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 rounded-xl bg-emerald-500 px-4 py-3 text-white transition hover:bg-emerald-600"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-emerald-600">
            <MessageCircle size={18} />
          </span>
          <span className="flex-1">
            <span className="block text-[10px] text-white/80">Have a question?</span>
            <span className="block text-sm font-semibold sm:text-base">Chat on WhatsApp</span>
          </span>
          <ChevronRight size={18} />
        </a>

        {/* Call / Directions */}
        <div className="grid grid-cols-2 gap-3">
          <a
            href={callHref}
            aria-disabled={!callHref}
            className="flex items-center justify-center gap-2 rounded-xl border-2 border-sell-blue bg-white py-2.5 text-xs font-semibold text-sell-blue transition hover:bg-blue-50 sm:text-sm"
          >
            <Phone size={15} /> Call Store
          </a>
          <a
            href={STORE.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded-xl border-2 border-emerald-500 bg-white py-2.5 text-xs font-semibold text-emerald-600 transition hover:bg-emerald-50 sm:text-sm"
          >
            <Navigation size={15} /> Directions
          </a>
        </div>
      </div>
    </section>
  );
}
