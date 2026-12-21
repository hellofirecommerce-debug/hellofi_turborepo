import Image from "next/image";
import Link from "next/link";
import { conditionLabel } from "../../../../lib/constants/buying";
import { buyProductUrl } from "../../../../lib/utlils/buyProductUrl";
import { formatINR } from "../../../../lib/utlils/format";
import { toImageUrl } from "../../../../lib/utlils/image";
import { BuyingStatusBadge } from "../../shared/components/StatusBadge";
import type { MyOrderDetails } from "../types";

interface Props {
  item: MyOrderDetails["items"][number];
  /** badge to show; an unpaid order has no delivery status yet */
  status: string;
}

export function OrderItemCard({ item, status }: Props) {
  const image = toImageUrl(item.image);
  const details = [
    item.storage,
    item.ram,
    item.color,
    item.condition && `${conditionLabel(item.condition)} condition`,
    item.quantity > 1 && `Qty ${item.quantity}`,
  ].filter(Boolean);

  return (
    <article className="flex flex-col gap-5 rounded-xl border border-[#E4E9F4] bg-white p-5 shadow-[0_2px_10px_rgba(20,50,110,0.05)] sm:flex-row">
      <div className="relative h-52 w-full shrink-0 overflow-hidden rounded-lg bg-[#F3F4F8] sm:h-36 sm:w-36">
        {image && (
          <Image
            src={image}
            alt={item.productName}
            fill
            sizes="(max-width: 640px) 100vw, 144px"
            className="object-contain p-3"
          />
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-lg font-semibold leading-snug text-hf-title">
            {item.productName}
          </h2>
          <BuyingStatusBadge status={status} />
        </div>
        <p className="mt-1 text-sm text-gray-500">{details.join(" · ")}</p>
        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <p className="text-xl font-bold text-sell-blue">
            {formatINR(item.price * item.quantity)}
          </p>
          {item.productSlug && (
            <Link
              href={buyProductUrl(item.productSlug, item.categorySeoName)}
              className="text-sm font-semibold text-sell-blue hover:underline"
            >
              View Product
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
