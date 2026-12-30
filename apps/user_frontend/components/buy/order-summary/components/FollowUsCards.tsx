import { Camera, Star } from "lucide-react";
import { INSTAGRAM_URL } from "../../../../lib/constants/contact";

// TODO: replace with the Google "write a review" link from your Google Business profile
const GOOGLE_REVIEW_URL = "https://www.google.com/maps/search/?api=1&query=HelloFi+Recommerce";

/** "Follow us on Instagram" + "Rate us on Google" cards */
export function FollowUsCards() {
  return (
    <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-card-border bg-gradient-to-r from-pink-50 via-white to-blue-50 sm:grid-cols-2">
      <div className="flex items-center gap-4 p-5 sm:border-r sm:border-card-border">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 via-pink-500 to-purple-600 text-white">
          <Camera size={28} />
        </span>
        <div>
          <p className="text-xs italic text-gray-500">Follow us on</p>
          <p className="text-lg font-bold text-hf-title">Instagram</p>
          <p className="text-xs text-gray-500">@hellofi</p>
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-pink-500 to-purple-600 px-3 py-1.5 text-xs font-semibold text-white"
          >
            <Camera size={13} /> Follow Us
          </a>
        </div>
      </div>
      <div className="flex items-center gap-4 border-t border-card-border p-5 sm:border-t-0">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white text-2xl font-black shadow-sm">
          <span className="bg-gradient-to-br from-blue-500 via-red-500 to-yellow-400 bg-clip-text text-transparent">G</span>
        </span>
        <div>
          <p className="text-xs italic text-gray-500">Rate us on</p>
          <p className="text-lg font-bold text-hf-title">Google</p>
          <p className="text-xs text-gray-500">Your feedback helps us improve!</p>
          <a
            href={GOOGLE_REVIEW_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-sell-blue px-3 py-1.5 text-xs font-semibold text-white"
          >
            <Star size={13} /> Rate Us
          </a>
        </div>
      </div>
    </div>
  );
}
