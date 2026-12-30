/**
 * "+91 91234 56789", "09123456789" and "9123456789" are the same number.
 * Same rule as searchInvoiceClients in the backend.
 */
export const phoneDigits = (value: string) =>
  value
    .trim()
    .replace(/^\+\s*91/, "")
    .replace(/\D/g, "")
    .replace(/^0+/, "")
    .replace(/^91(?=\d{10}$)/, "");
