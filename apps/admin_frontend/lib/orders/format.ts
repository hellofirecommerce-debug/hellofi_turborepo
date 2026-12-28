const suffix = (d: number) => {
  if (d >= 11 && d <= 13) return "th";
  return ["th", "st", "nd", "rd"][d % 10 > 3 ? 0 : d % 10] ?? "th";
};

// "16th Nov 2026 - 10:56am" (IST)
export function formatCreatedAt(iso: string) {
  const d = new Date(iso);
  const tz = "Asia/Kolkata";
  const day = Number(
    d.toLocaleString("en-IN", { day: "numeric", timeZone: tz }),
  );
  const month = d.toLocaleString("en-GB", { month: "short", timeZone: tz });
  const year = d.toLocaleString("en-GB", { year: "numeric", timeZone: tz });
  const time = d
    .toLocaleString("en-IN", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZone: tz,
    })
    .replace(/\s/g, "")
    .toLowerCase();
  return `${day}${suffix(day)} ${month} ${year} - ${time}`;
}

export const formatINR = (n?: number | null) =>
  n === null || n === undefined ? "—" : `₹${n.toLocaleString("en-IN")}`;
