"use client";
import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { toast } from "sonner";
import { RESCHEDULE_SELLING_ORDER } from "../../../../lib/graphql/mutations/profile.mutations";
import type { MySellingOrder } from "../../../../lib/types/profile.types";
import DateSlotPicker, {
  firstOpenDate,
} from "../../../sell/sell-checkout/components/DateSlotPicker";
import { CustomModal } from "../../../ui/CustomModal";

interface Props {
  order: MySellingOrder;
  onClose: () => void;
  onSaved: () => void;
}

export function RescheduleModal({ order, onClose, onSaved }: Props) {
  const [date, setDate] = useState(firstOpenDate);
  const [slot, setSlot] = useState<string | null>(null);
  const [reschedule, { loading }] = useMutation<{
    rescheduleSellingOrder: boolean | null;
  }>(RESCHEDULE_SELLING_ORDER);

  const save = async () => {
    const { data } = await reschedule({
      variables: { orderNo: order.orderNo, date, slot },
    });
    if (!data?.rescheduleSellingOrder) return; // the error toast is already shown
    toast.success(
      order.isDropToOffice ? "Store visit rescheduled" : "Pickup rescheduled",
    );
    onSaved();
    onClose();
  };

  return (
    <CustomModal isOpen onClose={onClose}>
      <h2 className="pr-8 text-lg font-bold text-hf-title">
        {order.isDropToOffice ? "Reschedule store visit" : "Reschedule pickup"}
      </h2>
      <p className="mb-5 mt-1 text-sm text-gray-500">{order.productName}</p>
      <DateSlotPicker
        date={date}
        slot={slot}
        onDate={(d) => {
          setDate(d);
          setSlot(null);
        }}
        onSlot={setSlot}
        scrollDates
      />
      <button
        type="button"
        disabled={!slot || loading}
        onClick={save}
        className="mt-6 w-full cursor-pointer rounded-lg bg-sell-blue px-6 py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "Saving…" : "Confirm new time"}
      </button>
    </CustomModal>
  );
}
