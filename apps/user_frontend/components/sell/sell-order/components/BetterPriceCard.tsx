import { ContactCard } from "../../../ui/ContactCard";

interface Props {
  orderNo: string;
  productName: string;
}

export function BetterPriceCard({ orderNo, productName }: Props) {
  return (
    <ContactCard
      className="px-5 py-6 sm:px-6 [&>div:last-child]:mt-5"
      whatsappMessage={`Hi HelloFi, I need a better price for my ${productName} (Order ${orderNo}).`}
    >
      <h2 className="text-xl font-extrabold uppercase leading-tight text-gray-900 sm:text-center sm:text-2xl">
        Think you can get a{" "}
        <span className="block text-sell-blue sm:inline">better price?</span>
      </h2>
      <p className="mt-3 text-xs leading-relaxed text-gray-500 sm:text-center">
        Share your expected price with our team, and we&apos;ll see what we can
        do to make you a better offer. No automated replies, just real people,
        ready to help.
      </p>
    </ContactCard>
  );
}
