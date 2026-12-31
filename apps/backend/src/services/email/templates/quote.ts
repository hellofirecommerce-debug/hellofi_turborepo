// Mails of the "request a quote" form (device not in our list).
import { toText } from "../html";
import {
  details,
  layout,
  message,
  notice,
  paragraph,
  type Row,
} from "../layout";

export interface QuoteMail {
  reqNo: string;
  name: string;
  email: string;
  phone?: string | null;
  pinCode?: string | null;
  productName?: string | null;
  productType?: string | null;
  brand?: string | null;
  model?: string | null;
  storage?: string | null;
  ram?: string | null;
  processor?: string | null;
  age?: string | null;
  physicalCondition?: string | null;
  accessories?: string | null;
  invoiceAvailability?: string | null;
  moreAboutDevice?: string | null;
}

const AGE: Record<string, string> = {
  less_than_3_months: "Less than 3 months",
  "3_to_6_months": "3 to 6 months",
  "6_to_12_months": "6 to 12 months",
  more_than_1_year: "More than 1 year",
};

const deviceRows = (q: QuoteMail): Row[] => [
  ["Product", q.productName],
  ["Type", q.productType],
  ["Brand", q.brand],
  ["Model", q.model],
  ["Storage", q.storage],
  ["RAM", q.ram],
  ["Processor", q.processor],
  ["Device Age", q.age && (AGE[q.age] ?? q.age)],
  ["Physical Condition", q.physicalCondition],
  [
    "Original Invoice",
    q.invoiceAvailability === "available" ? "Available" : "Not available",
  ],
  ["Accessories", q.accessories],
  ["More Information", q.moreAboutDevice],
];

export const quoteReceived = (q: QuoteMail) =>
  layout({
    subject: `Quote request received - ${q.reqNo}`,
    title: "We've received your quote request",
    preview: "Our team will review your device and get back to you.",
    tone: "success",
    badge: `Request No: ${q.reqNo}`,
    body: [
      paragraph(`Hi ${q.name},`),
      paragraph(
        "Thank you for your quote request. Our team will review your device details to give you the best possible price.",
      ),
      details("Your Device", deviceRows(q)),
      notice(
        "info",
        "What happens next?",
        "Our support team will contact you soon with your quote.",
      ),
    ],
  });

export const quoteReceivedAdmin = (q: QuoteMail) =>
  layout({
    subject: `New quote request - ${q.reqNo}`,
    title: "New quote request",
    preview: `${q.name} asked for a quote.`,
    badge: `Request No: ${q.reqNo}`,
    internal: true,
    body: [
      notice(
        "warning",
        "Please reply within 24 hours",
        "Check the device details and the market price, then send the customer a quote.",
      ),
      details("Customer", [
        ["Name", q.name],
        ["Phone", q.phone],
        ["Email", q.email],
        ["Pin Code", q.pinCode],
      ]),
      details("Device", deviceRows(q)),
    ],
  });

export const quoteResponse = (r: {
  name: string;
  reqNo: string;
  productName?: string | null;
  message: string; // HTML, cleaned by message()
}) =>
  layout({
    subject: `Your quote - Request ${r.reqNo}`,
    title: "Here is our reply to your quote request",
    preview: toText(r.message).slice(0, 90),
    badge: `Request No: ${r.reqNo}`,
    body: [
      paragraph(`Hi ${r.name},`),
      message(r.message),
      details("Your Request", [
        ["Request No", r.reqNo],
        ["Product", r.productName],
      ]),
    ],
  });
