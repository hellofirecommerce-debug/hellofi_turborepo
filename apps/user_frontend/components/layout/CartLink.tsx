"use client";
// Header cart icon with item-count badge (badge only for logged-in users).
import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { useQuery } from "@apollo/client/react";
import { useAuthCheck } from "../auth/hooks/useAuthCheck";
import { GET_MY_CART_COUNT } from "../../lib/graphql/queries/cart.queries";

export function CartLink() {
  const { isLoggedIn } = useAuthCheck();
  const { data } = useQuery<{ getMyCartCount: number }>(GET_MY_CART_COUNT, {
    skip: !isLoggedIn,
  });
  const count = isLoggedIn ? (data?.getMyCartCount ?? 0) : 0;

  return (
    <Link
      href="/checkout/cart"
      aria-label={count > 0 ? `Cart, ${count} item${count === 1 ? "" : "s"}` : "Cart"}
      className="relative flex h-10 w-10 items-center justify-center rounded-full text-[#1a1a2e] transition hover:bg-gray-100"
    >
      <ShoppingCart size={22} />
      {count > 0 && (
        <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-sell-blue px-1 text-[10px] font-bold text-white">
          {count > 9 ? "9+" : count}
        </span>
      )}
    </Link>
  );
}
