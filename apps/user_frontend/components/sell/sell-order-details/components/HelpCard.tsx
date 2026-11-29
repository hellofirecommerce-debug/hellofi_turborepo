import { ContactCard } from "../../../ui/ContactCard";

interface Props {
  orderNo: string;
  productName: string;
}

export function HelpCard({ orderNo, productName }: Props) {
  return (
    <ContactCard
      whatsappMessage={`Hi HelloFi, I need help with my order ${orderNo} (${productName}).`}
    >
      <h2 className="text-base font-extrabold text-gray-900">
        Need Help ? Connect with <span className="text-sell-blue">HelloFi</span>
      </h2>
    </ContactCard>
  );
}
