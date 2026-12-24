"use client";
// OTP to the current number → new number → OTP to the new number → saved.
import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { toast } from "sonner";
import {
  CONFIRM_CONTACT_CHANGE,
  SEND_CONTACT_CHANGE_OTP,
  SEND_CURRENT_CONTACT_OTP,
  VERIFY_CURRENT_CONTACT_OTP,
} from "../../../../lib/graphql/mutations/profile.mutations";
import { CustomModal } from "../../../ui/CustomModal";
import { useProfile } from "../../shared/hooks/useProfile";

const INPUT =
  "w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-sell-blue";

type Reply = { success: boolean; message: string } | null;
type Step = "start" | "currentOtp" | "newNumber" | "newOtp";

const BUTTON_TEXT: Record<Step, string> = {
  start: "Send OTP",
  currentOtp: "Verify",
  newNumber: "Send OTP",
  newOtp: "Verify & Save",
};

export function ChangeContactModal({ onClose }: { onClose: () => void }) {
  const { user, refetchUser } = useProfile();
  const [step, setStep] = useState<Step>("start");
  const [contact, setContact] = useState("");
  const [otp, setOtp] = useState("");

  const [sendCurrentOtp, { loading: sendingCurrent }] = useMutation<{
    sendCurrentContactOTP: Reply;
  }>(SEND_CURRENT_CONTACT_OTP);
  const [verifyCurrentOtp, { loading: verifyingCurrent }] = useMutation<{
    verifyCurrentContactOTP: Reply;
  }>(VERIFY_CURRENT_CONTACT_OTP);
  const [sendNewOtp, { loading: sendingNew }] = useMutation<{
    sendContactChangeOTP: Reply;
  }>(SEND_CONTACT_CHANGE_OTP);
  const [confirmChange, { loading: confirming }] = useMutation<{
    confirmContactChange: Reply;
  }>(CONFIRM_CONTACT_CHANGE);
  const busy = sendingCurrent || verifyingCurrent || sendingNew || confirming;

  const goTo = (next: Step) => {
    setOtp("");
    setStep(next);
  };

  // failed calls already show their message as a toast
  const actions: Record<Step, () => Promise<void>> = {
    start: async () => {
      const reply = (await sendCurrentOtp()).data?.sendCurrentContactOTP;
      if (!reply?.success) return;
      toast.success(reply.message);
      goTo("currentOtp");
    },
    currentOtp: async () => {
      const { data } = await verifyCurrentOtp({ variables: { otp } });
      if (data?.verifyCurrentContactOTP?.success) goTo("newNumber");
    },
    newNumber: async () => {
      const { data } = await sendNewOtp({ variables: { contact } });
      if (!data?.sendContactChangeOTP?.success) return;
      toast.success(data.sendContactChangeOTP.message);
      goTo("newOtp");
    },
    newOtp: async () => {
      const { data } = await confirmChange({ variables: { contact, otp } });
      if (!data?.confirmContactChange?.success) return;
      await refetchUser();
      toast.success("Mobile number updated");
      onClose();
    },
  };

  const hint: Record<Step, string> = {
    start: `First, we will send an OTP to your current number +91 ${user.contact} to make sure it is you.`,
    currentOtp: `Enter the 4-digit code sent to your current number +91 ${user.contact}`,
    newNumber:
      "Current number verified. We will now send an OTP to the new number. You will use it to log in from now on.",
    newOtp: `Enter the 4-digit code sent to your new number +91 ${contact}`,
  };

  const isOtpStep = step === "currentOtp" || step === "newOtp";
  const ready =
    step === "start" ||
    (isOtpStep ? otp.length === 4 : /^[6-9]\d{9}$/.test(contact));

  return (
    <CustomModal isOpen onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (ready && !busy) void actions[step]();
        }}
      >
        <h2 className="pr-8 text-lg font-bold text-hf-title">
          Change mobile number
        </h2>
        <p className="mt-1 text-xs font-semibold text-sell-blue">
          Step {step === "start" || step === "currentOtp" ? 1 : 2} of 2
        </p>
        <p className="mb-5 mt-2 text-sm text-gray-500">{hint[step]}</p>

        {isOtpStep && (
          <input
            key={step}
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
        )}
        {step === "newNumber" && (
          <input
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
          {busy ? "Please wait…" : BUTTON_TEXT[step]}
        </button>
        {isOtpStep && (
          <button
            type="button"
            disabled={busy}
            onClick={() => goTo(step === "newOtp" ? "newNumber" : "start")}
            className="mt-3 w-full cursor-pointer text-sm text-gray-500 hover:underline"
          >
            {step === "newOtp" ? "Change number or send again" : "Send again"}
          </button>
        )}
      </form>
    </CustomModal>
  );
}
