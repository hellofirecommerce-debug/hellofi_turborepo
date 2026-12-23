"use client";
import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { SUBSCRIBE_TO_NEWSLETTER } from "../../../lib/graphql/mutations/story.mutations";

export function NewsletterCard() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const [subscribe, { loading }] = useMutation<{
    subscribeToNewsletter: boolean | null;
  }>(SUBSCRIBE_TO_NEWSLETTER);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data } = await subscribe({ variables: { email } });
    if (data?.subscribeToNewsletter) setDone(true); // else: the error toast is shown
  };

  return (
    <section className="flex flex-col gap-5 rounded-2xl bg-[#071426] p-6 text-white sm:p-8 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h2 className="text-lg font-semibold">Stay in the loop</h2>
        <p className="mt-1 text-sm text-gray-300">
          Buying guides, selling tips and new stories from HelloFi.
        </p>
      </div>
      {done ? (
        <p role="status" className="text-sm font-semibold text-[#6FFBBE]">
          Thank you! You are on the list.
        </p>
      ) : (
        <form
          onSubmit={submit}
          className="flex w-full flex-col gap-3 sm:flex-row lg:max-w-lg"
        >
          <input
            type="email"
            required
            maxLength={254}
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com"
            aria-label="Email address"
            className="min-w-0 flex-1 rounded-lg bg-white px-4 py-3 text-sm text-hf-title outline-none focus:ring-2 focus:ring-sell-blue"
          />
          <button
            type="submit"
            disabled={loading}
            className="cursor-pointer rounded-lg bg-sell-blue px-6 py-3 text-sm font-semibold hover:bg-[#0057D9] disabled:opacity-60"
          >
            {loading ? "Saving…" : "Subscribe"}
          </button>
        </form>
      )}
    </section>
  );
}
