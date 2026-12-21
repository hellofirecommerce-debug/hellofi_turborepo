"use client";
import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { BadgeCheck, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { UPDATE_MY_PROFILE } from "../../../../lib/graphql/mutations/profile.mutations";
import { useProfile } from "../../shared/hooks/useProfile";
import { ChangeContactModal } from "./ChangeContactModal";

const INPUT =
  "w-full rounded-lg border border-[#D9DFEC] bg-[#F7F9FF] px-4 py-3 text-sm text-hf-title outline-none focus:border-sell-blue focus:bg-white";

export function PersonalInfoCard() {
  const { user, refetchUser } = useProfile();
  const [form, setForm] = useState({
    firstName: user.fName,
    lastName: user.lName,
    email: user.email ?? "",
  });
  const [changingContact, setChangingContact] = useState(false);
  const [updateProfile, { loading }] = useMutation<{
    updateMyProfile: { id: string } | null;
  }>(UPDATE_MY_PROFILE);

  const set =
    (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));

  const changed =
    form.firstName.trim() !== user.fName ||
    form.lastName.trim() !== user.lName ||
    form.email.trim() !== (user.email ?? "");

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data } = await updateProfile({ variables: { input: form } });
    if (!data?.updateMyProfile) return; // the error toast is already shown
    await refetchUser();
    toast.success("Profile updated");
  };

  return (
    <>
      <form
        onSubmit={save}
        className="rounded-xl border border-[#E4E9F4] bg-white p-5 shadow-[0_2px_10px_rgba(20,50,110,0.05)] sm:p-6"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-hf-title">
            Personal Information
          </h2>
          {user.contactVerified && (
            <span className="flex items-center gap-1 rounded-full bg-[#6FFBBE] px-3 py-1 text-[11px] font-semibold text-[#005236]">
              <BadgeCheck size={13} /> Verified
            </span>
          )}
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <Field label="First name" htmlFor="firstName">
            <input
              id="firstName"
              required
              maxLength={50}
              autoComplete="given-name"
              className={INPUT}
              value={form.firstName}
              onChange={set("firstName")}
            />
          </Field>
          <Field label="Last name" htmlFor="lastName">
            <input
              id="lastName"
              required
              maxLength={50}
              autoComplete="family-name"
              className={INPUT}
              value={form.lastName}
              onChange={set("lastName")}
            />
          </Field>
          <Field label="Phone number" htmlFor="contact">
            <div className="relative">
              <input
                id="contact"
                readOnly
                className={`${INPUT} pr-20`}
                value={`+91 ${user.contact}`}
              />
              <button
                type="button"
                onClick={() => setChangingContact(true)}
                className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-xs font-semibold text-sell-blue hover:underline"
              >
                Change
              </button>
            </div>
          </Field>
          <Field label="Email address" htmlFor="email">
            <input
              id="email"
              type="email"
              maxLength={120}
              autoComplete="email"
              placeholder="you@example.com"
              className={INPUT}
              value={form.email}
              onChange={set("email")}
            />
          </Field>
        </div>

        <div className="mt-6 border-t border-[#E9EDF7] pt-5">
          <h2 className="text-lg font-semibold text-hf-title">Security</h2>
          <p className="mt-2 flex items-start gap-2.5 text-sm text-gray-600">
            <ShieldCheck size={18} className="mt-0.5 shrink-0 text-[#006C49]" />
            Your account has no password. You log in with an OTP sent to +91{" "}
            {user.contact}.
          </p>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="submit"
            disabled={!changed || loading}
            className="w-full cursor-pointer rounded-lg bg-sell-blue px-10 py-3 text-sm font-semibold text-white transition hover:bg-[#0057D9] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            {loading ? "Saving…" : "Save Changes"}
          </button>
        </div>
      </form>

      {changingContact && (
        <ChangeContactModal onClose={() => setChangingContact(false)} />
      )}
    </>
  );
}

interface FieldProps {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
}

function Field({ label, htmlFor, children }: FieldProps) {
  return (
    <div>
      <label
        htmlFor={htmlFor}
        className="mb-1.5 block text-xs font-medium text-gray-600"
      >
        {label}
      </label>
      {children}
    </div>
  );
}
