"use client";
// Add a variant to the cart. Logged-out users get the AuthModal first and the
// item is added automatically once they log in.
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery } from "@apollo/client/react";
import { toast } from "sonner";
import { useAuthCheck } from "../../../auth/hooks/useAuthCheck";
import { AuthModal } from "../../../auth/AuthModal";
import { ADD_TO_CART } from "../../../../lib/graphql/mutations/cart.mutations";
import { GET_MY_CART, GET_MY_CART_COUNT } from "../../../../lib/graphql/queries/cart.queries";
import type { Cart } from "../../../../lib/types/buying/cart.types";

export const CART_URL = "/checkout/cart";

interface Pending {
  variantId: string;
  goToCart: boolean;
}

export function useAddToCart() {
  const router = useRouter();
  const { isLoggedIn, refetch: refetchAuth } = useAuthCheck();
  const [authOpen, setAuthOpen] = useState(false);
  const pending = useRef<Pending | null>(null);

  const [mutate, { loading: adding }] = useMutation(ADD_TO_CART, {
    refetchQueries: [{ query: GET_MY_CART_COUNT }],
  });

  // which variants are already in the cart (addToCart returns the full cart,
  // so Apollo updates this automatically after an add)
  const { data: cartData } = useQuery<{ getMyCart: Cart }>(GET_MY_CART, {
    skip: !isLoggedIn,
    fetchPolicy: "cache-and-network",
  });
  const isInCart = (variantId: string) =>
    !!cartData?.getMyCart.items.some((i) => i.variantId === variantId);

  const run = async ({ variantId, goToCart }: Pending) => {
    // already there → no second request, no error
    if (isInCart(variantId)) {
      router.push(CART_URL);
      return;
    }
    try {
      await mutate({ variables: { input: { variantId, quantity: 1 } } });
      if (goToCart) {
        router.push(CART_URL);
      } else {
        toast.success("Added to cart", {
          action: { label: "View cart", onClick: () => router.push(CART_URL) },
        });
      }
    } catch (err: any) {
      const message: string = err?.message ?? "";
      // already in the cart is fine — just take them there (Buy Now) or say so
      if (/already in your cart/i.test(message)) {
        if (goToCart) router.push(CART_URL);
        else
          toast.info("Already in your cart", {
            action: { label: "View cart", onClick: () => router.push(CART_URL) },
          });
        return;
      }
      toast.error(message || "Could not add to cart. Please try again.");
    }
  };

  /** add to cart; with goToCart the user lands on the cart (Buy Now) */
  const addToCart = (variantId: string, opts: { goToCart?: boolean } = {}) => {
    const request = { variantId, goToCart: !!opts.goToCart };
    if (!isLoggedIn) {
      pending.current = request;
      setAuthOpen(true);
      return;
    }
    run(request);
  };

  const authModal = (
    <AuthModal
      isOpen={authOpen}
      onClose={() => {
        setAuthOpen(false);
        pending.current = null;
      }}
      onSuccess={async () => {
        setAuthOpen(false);
        await refetchAuth();
        const next = pending.current;
        pending.current = null;
        if (next) run(next);
      }}
    />
  );

  return { addToCart, adding, authModal, isInCart };
}
