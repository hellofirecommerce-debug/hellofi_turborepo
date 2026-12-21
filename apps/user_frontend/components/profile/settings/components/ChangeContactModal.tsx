"use client";
// New number → OTP to that number → saved.
import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { toast } from "sonner";
import {
  CONFIRM_CONTACT_CHANGE,
  SEND_CONTACT_CHANGE_OTP,
} from "../../../../lib/graphql/mutations/profile.mutations";
import { CustomModal } from "../../../ui/CustomModal";
import { useProfile } from "../../shared/hooks/useProfile";

const INPUT =
  "w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-sell-blue";

type Reply = { success: boolean; message: string } | null;

export function ChangeContactModal({ onClose }: { onClose: () => void }) {
  const { refetchUser } = useProfile();
  const [contact, setContact] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [sendOtp, { loading: sending }] = useMutation<{
    sendContactChangeOTP: Reply;
  }>(SEND_CONTACT_CHANGE_OTP);
  const [confirm, { loading: confirming }] = useMutation<{
    confirmContactChange: Reply;
  }>(CONFIRM_CONTACT_CHANGE);

  // failed calls already show their message as a toast
  const send = async () => {
    const { data } = await sendOtp({ variables: { contact } });
    if (!data?.sendContactChangeOTP?.success) return;
    toast.success(data.sendContactChangeOTP.message);
    setOtpSent(true);
  };
  const save = async () => {
    const { data } = await confirm({ variables: { contact, otp } });
    if (!data?.confirmContactChange?.success) return;
    await refetchUser();
    toast.success("Mobile number updated");
    onClose();
  };

  const ready = otpSent ? otp.length === 4 : /^[6-9]\d{9}$/.test(contact);
  const busy = sending || confirming;

  return (
    <CustomModal isOpen onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void (otpSent ? save() : send());
        }}
      >
        <h2 className="pr-8 text-lg font-bold text-hf-title">
          Change mobile number
        </h2>
        <p className="mb-5 mt-1 text-sm text-gray-500">
          {otpSent
            ? `Enter the 4-digit code sent to +91 ${contact}`
            : "We will send an OTP to the new number. You will use it to log in from now on."}
        </p>
        {otpSent ? (
          <input
            key="otp"
            autoFocus
            inputMode="numeric"
            autoComplete="one-time-code"
            aria-label="OTP"
            placeholder="0000"
            value={otp}
            onChange={(e) =>
              setOtp(e.target.value.replace(/\D/g, "").slice(0, 4))
            }
            className={`${INPUT} text-center font-mono text-2xl tracking-widest`}
          />
        ) : (
          <input
            key="contact"
            autoFocus
            inputMode="numeric"
            aria-label="New mobile number"
            placeholder="New 10-digit mobile number"
            value={contact}
            onChange={(e) =>
              setContact(e.target.value.replace(/\D/g, "").slice(0, 10))
            }
            className={INPUT}
          />
        )}
        <button
          type="submit"
          disabled={!ready || busy}
          className="mt-5 w-full cursor-pointer rounded-lg bg-sell-blue px-6 py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busy ? "Please wait…" : otpSent ? "Verify & Save" : "Send OTP"}
        </button>
        {otpSent && (
          <button
            type="button"
            onClick={() => {
              setOtpSent(false);
              setOtp("");
            }}
            className="mt-3 w-full cursor-pointer text-sm text-gray-500 hover:underline"
          >
            Change number or send again
          </button>
        )}
      </form>
    </CustomModal>
  );
}
