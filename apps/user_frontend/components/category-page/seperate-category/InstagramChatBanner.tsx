// components/category-page/shared/InstagramChatBanner.tsx
import Image from "next/image";
import { INSTAGRAM_URL, whatsappHref } from "../../../lib/constants/contact";

export function InstagramChatBanner() {
  return (
    <div className="relative w-full h-[140px] sm:h-[200px] lg:h-auto lg:aspect-[1414/591] rounded-xl sm:rounded-2xl overflow-hidden">
      <Image
        src="/images/buy-category/shared/insta_chat.png"
        alt="Follow us on Instagram and Chat with an Expert"
        fill
        className="object-cover lg:object-contain"
        sizes="(max-width: 1024px) 100vw, 1200px"
        priority
      />
      <a
        href={INSTAGRAM_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Follow HelloFi on Instagram"
        className="absolute inset-y-0 left-0 w-[52%]"
      />
      <a
        href={whatsappHref("Hi HelloFi, please help me choose a device.")}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with an expert on WhatsApp"
        className="absolute inset-y-0 right-0 w-[48%]"
      />
    </div>
  );
}
