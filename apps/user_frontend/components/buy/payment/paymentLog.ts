// Checkout logs in the browser console, prefixed [payment].
// Only ids/statuses are logged — never card, UPI or personal details.
// Filter the DevTools console by "[payment]" to follow one checkout.
export const paymentLog = (step: string, info?: Record<string, unknown>) =>
  console.info(`[payment] ${step}`, info ?? "");

export const paymentError = (step: string, err: unknown) =>
  console.error(`[payment] ${step}`, err);
