"use client";
// /checkout/cart — the buying cart (step 1 of Cart → Address → Payment)
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery } from "@apollo/client/react";
import { ArrowLeft, MapPin, ShoppingCart, Truck } from "lucide-react";
import type { Address } from "../../../../lib/types/address.types";
import { AddressPickerModal } from "../components/AddressPickerModal";

// chosen delivery address survives a refresh within the session
const ADDRESS_KEY = "hf-cart-address";
import { toast } from "sonner";
import { useAuthCheck } from "../../../auth/hooks/useAuthCheck";
import { AuthModal } from "../../../auth/AuthModal";
import { GET_MY_CART, GET_MY_CART_COUNT } from "../../../../lib/graphql/queries/cart.queries";
import {
  REMOVE_CART_ITEM,
  SET_ALL_CART_ITEMS_SELECTED,
  UPDATE_CART_ITEM,
} from "../../../../lib/graphql/mutations/cart.mutations";
import type { Cart } from "../../../../lib/types/buying/cart.types";
import { CheckoutSteps } from "../components/CheckoutSteps";
import { CartItemCard } from "../components/CartItemCard";
import { MobileCheckoutBar, OrderSummary } from "../components/OrderSummary";
import { CartTrustStrip } from "../components/CartTrustStrip";

function CartSkeleton() {
  return (
    <div className="grid animate-pulse grid-cols-1 gap-5 lg:grid-cols-[1fr_360px]">
      <div className="flex flex-col gap-3">
        <div className="h-32 rounded-xl bg-gray-100" />
        <div className="h-32 rounded-xl bg-gray-100" />
      </div>
      <div className="h-72 rounded-xl bg-gray-100" />
    </div>
  );
}

function CenteredMessage({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-card-border bg-white px-6 py-16 text-center">
      <ShoppingCart size={36} className="text-gray-300" />
      {children}
    </div>
  );
}

export function CartPage() {
  const router = useRouter();
  const { isLoggedIn, loading: authLoading, refetch: refetchAuth } = useAuthCheck();
  const [authOpen, setAuthOpen] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const { data, loading, refetch } = useQuery<{ getMyCart: Cart }>(GET_MY_CART, {
    skip: !isLoggedIn,
    fetchPolicy: "cache-and-network",
  });
  const cart = data?.getMyCart;

  // every mutation returns the full cart → Apollo updates GET_MY_CART by id
  const refetchCount = { refetchQueries: [{ query: GET_MY_CART_COUNT }] };
  const [updateItem] = useMutation(UPDATE_CART_ITEM, refetchCount);
  const [removeItem] = useMutation(REMOVE_CART_ITEM, refetchCount);
  const [selectAll, { loading: selectingAll }] = useMutation(SET_ALL_CART_ITEMS_SELECTED);

  const withBusy = async (id: string, fn: () => Promise<unknown>) => {
    setBusyId(id);
    try {
      await fn();
    } catch (err: any) {
      toast.error(err?.message || "Something went wrong. Please try again.");
    } finally {
      setBusyId(null);
    }
  };

  // ── delivery address: picked in the popup, kept for this browser session ──
  const [pickerOpen, setPickerOpen] = useState(false);
  const [address, setAddress] = useState<Address | null>(null);
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(ADDRESS_KEY);
      if (saved) setAddress(JSON.parse(saved));
    } catch {
      /* storage unavailable — just ask again */
    }
  }, []);
  const chooseAddress = (a: Address) => {
    setAddress(a);
    setPickerOpen(false);
    try {
      sessionStorage.setItem(ADDRESS_KEY, JSON.stringify(a));
    } catch {
      /* ignore */
    }
  };

  const proceed = () => {
    if (!address) {
      setPickerOpen(true);
      return;
    }
    // TODO: payment step (buying checkout) is not built yet
    toast.info("Payment step is coming next.");
  };

  const availableItems = cart?.items.filter((i) => i.isAvailable) ?? [];
  const allSelected = availableItems.length > 0 && availableItems.every((i) => i.isSelected);
  const canCheckout = (cart?.summary.selectedCount ?? 0) > 0;

  let body: React.ReactNode;
  if (authLoading || (isLoggedIn && loading && !cart)) {
    body = <CartSkeleton />;
  } else if (!isLoggedIn) {
    body = (
      <CenteredMessage>
        <p className="text-base font-semibold text-hf-title">Log in to see your cart</p>
        <p className="text-sm text-gray-500">Items you add are saved to your account.</p>
        <button
          type="button"
          onClick={() => setAuthOpen(true)}
          className="mt-2 cursor-pointer rounded-xl bg-sell-blue px-6 py-2.5 text-sm font-semibold text-white"
        >
          Login / Sign up
        </button>
      </CenteredMessage>
    );
  } else if (!cart || cart.items.length === 0) {
    body = (
      <CenteredMessage>
        <p className="text-base font-semibold text-hf-title">Your cart is empty</p>
        <p className="text-sm text-gray-500">Find certified pre-owned devices at great prices.</p>
        <Link
          href="/buy-used-gadgets"
          className="mt-2 rounded-xl bg-sell-blue px-6 py-2.5 text-sm font-semibold text-white"
        >
          Start shopping
        </Link>
      </CenteredMessage>
    );
  } else {
    body = (
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_360px] lg:items-start">
        <div className="flex flex-col gap-4">
          {cart.summary.deliveryCharges === 0 && (
            <div className="flex items-center gap-2 rounded-xl border border-blue-100 bg-blue-50 px-4 py-2.5 text-xs text-gray-700 sm:text-sm">
              <Truck size={16} className="shrink-0 text-sell-blue" />
              You are eligible for <span className="font-semibold">Free Standard Shipping</span> on this order
            </div>
          )}

          {availableItems.length > 1 && (
            <label className="flex w-fit cursor-pointer items-center gap-2 text-sm text-gray-600">
              <input
                type="checkbox"
                checked={allSelected}
                disabled={selectingAll}
                onChange={(e) => selectAll({ variables: { selected: e.target.checked } })}
                className="h-4 w-4 accent-sell-blue"
              />
              Select all items
            </label>
          )}

          {cart.items.map((item) => (
            <CartItemCard
              key={item.id}
              item={item}
              busy={busyId === item.id}
              onQuantity={(quantity) =>
                withBusy(item.id, () => updateItem({ variables: { input: { itemId: item.id, quantity } } }))
              }
              onToggle={(isSelected) =>
                withBusy(item.id, () => updateItem({ variables: { input: { itemId: item.id, isSelected } } }))
              }
              onRemove={() =>
                withBusy(item.id, async () => {
                  await removeItem({ variables: { itemId: item.id } });
                  toast.success("Removed from cart");
                })
              }
            />
          ))}

          <div className="mt-2 hidden lg:block">
            <CartTrustStrip />
          </div>
        </div>

        <div className="flex flex-col gap-3 lg:sticky lg:top-24">
          {address && (
            <div className="rounded-xl border border-card-border bg-white p-4">
              <div className="flex items-start justify-between gap-2">
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-gray-500">
                  <MapPin size={13} className="text-sell-blue" /> Delivering to
                </p>
                <button
                  type="button"
                  onClick={() => setPickerOpen(true)}
                  className="cursor-pointer text-xs font-semibold text-sell-blue hover:underline"
                >
                  Change
                </button>
              </div>
              <p className="mt-1.5 text-sm font-semibold text-gray-900">{address.name}</p>
              <p className="text-xs leading-relaxed text-gray-600">
                {[address.address, address.landMark, address.cityDistrict, address.state].filter(Boolean).join(", ")} –{" "}
                {address.pinCode}
              </p>
              <p className="text-xs text-gray-600">+91 {address.contact}</p>
            </div>
          )}
          <OrderSummary
            summary={cart.summary}
            onCheckout={proceed}
            disabled={!canCheckout}
            label={address ? "Continue to Payment" : "Proceed to Checkout"}
          />
        </div>

        <div className="lg:hidden">
          <CartTrustStrip />
        </div>

        <MobileCheckoutBar
          summary={cart.summary}
          onCheckout={proceed}
          disabled={!canCheckout}
          label={address ? "Continue to Payment" : "Proceed to Checkout"}
        />
      </div>
    );
  }

  return (
    <div className="page-bg">
      {/* pb leaves room for the fixed checkout bar on mobile */}
      <div className="mx-auto max-w-6xl px-4 pt-4 pb-28 sm:px-6 lg:pb-12">
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Go back"
              onClick={() => router.back()}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full hover:bg-white"
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <h1 className="text-xl font-bold text-hf-title sm:text-2xl">My Cart</h1>
              <p className="text-xs text-gray-500">
                {cart ? `${cart.count} item${cart.count === 1 ? "" : "s"} · ` : ""}Step 1 of 3
              </p>
            </div>
          </div>
          <div className="sm:w-80">
            <CheckoutSteps current={address ? 1 : 0} />
          </div>
        </div>

        {body}
      </div>

      <AddressPickerModal
        open={pickerOpen}
        selectedId={address?.id}
        onClose={() => setPickerOpen(false)}
        onConfirm={chooseAddress}
      />

      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        onSuccess={async () => {
          setAuthOpen(false);
          await refetchAuth();
          refetch();
        }}
      />
    </div>
  );
}
