// components/category-page/shared/Banner.tsx
import Image from "next/image";
import Link from "next/link";
import { getActiveBanner } from "../../../lib/data/banner.data";
import { BUY_ROUTES } from "../../../lib/constants/routes";
import {
  buyListingPath,
  buyProductsHref,
} from "../../../lib/utlils/buyProductUrl";
import { toImageUrl } from "../../../lib/utlils/image";

interface BannerProps {
  placement: string;
}

/**
 * Where the banner goes. On a buy page, a banner without a link, or with a link
 * to the very page it is on, opens the products of that page.
 */
function bannerHref(placement: string, redirectUrl: string | null) {
  const route = Object.values(BUY_ROUTES).find(
    (r) => r.placement === placement,
  );
  if (!route) return redirectUrl;
  if (redirectUrl) {
    const path = redirectUrl
      .replace(/^https?:\/\/[^/]+/, "")
      .replace(/\/$/, "");
    if (path !== buyListingPath(route.category)) return redirectUrl;
  }
  return buyProductsHref(route.category);
}

export async function Banner({ placement }: BannerProps) {
  const banner = await getActiveBanner(placement);

  if (!banner) return null;

  const { alt, lg, sm } = banner;
  const href = bannerHref(placement, banner.redirectUrl);

  const content = (
    <>
      <Image
        src={toImageUrl(sm) ?? ""}
        alt={alt}
        width={800}
        height={400}
        className="block sm:hidden w-full h-auto rounded-2xl"
        priority
      />
      <Image
        src={toImageUrl(lg) ?? ""}
        alt={alt}
        width={1600}
        height={680}
        className="hidden sm:block w-full h-auto rounded-2xl"
        priority
      />
    </>
  );

  if (href) {
    return (
      <Link href={href} className="block w-full">
        {content}
      </Link>
    );
  }

  return <div className="w-full">{content}</div>;
}
