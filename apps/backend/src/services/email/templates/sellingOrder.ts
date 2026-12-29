// Mails about devices a customer SELLS to us.
import {
  button,
  details,
  fileUrl,
  formatDate,
  inr,
  layout,
  notice,
  paragraph,
  products,
  siteUrl,
} from "../layout";

export interface SellingOrderMail {
  orderNo: string;
  name: string;
  contact: string;
  alternateContact: string | null;
  email: string;
  address: string;
  productName: string;
  brandName: string;
  variantName: string | null;
  image: string | null;
  price: number;
  isDropToOffice: boolean;
  scheduleDate: string | null;
  scheduleSlot: string | null;
  serialOrIMEI: string | null;
  additionalNotes: string | null;
  createdAt: Date;
}

const device = (o: SellingOrderMail) =>
  products([
    {
      name: o.productName,
      image: fileUrl(o.image),
      info: [`Brand: ${o.brandName}`, o.variantName],
      price: o.price,
    },
  ]);

export const sellOrderPlaced = (o: SellingOrderMail) =>
  layout({
    subject: `Thank you for your selling order - ${o.orderNo}`,
    title: "We've received your selling request",
    preview: `${o.productName} - quoted price ${inr(o.price)}`,
    tone: "success",
    badge: "Request Received",
    body: [
      paragraph(`Hi ${o.name},`),
      paragraph(
        "Thank you for choosing HelloFi to sell your device. We have received your order and will help you get the best value for it.",
      ),
      device(o),
      details(
        o.isDropToOffice ? "Store Visit" : "Pickup Details",
        [
          ["Order No", o.orderNo],
          ["Date", o.scheduleDate],
          ["Time", o.scheduleSlot],
          ["Address", o.isDropToOffice ? null : o.address],
        ],
        ["Quoted Price", inr(o.price)],
      ),
      button("View My Request", siteUrl("/profile/sell-requests")),
      notice(
        "info",
        "We'll call you soon",
        "Our support team will contact you to complete the process and tell you about any special offers.",
      ),
    ],
  });

export const sellOrderPlacedAdmin = (o: SellingOrderMail) =>
  layout({
    subject: `New selling order ${o.orderNo} - ${o.productName}`,
    title: "New selling order",
    preview: `${o.name} wants to sell ${o.productName}`,
    badge: "New Selling Order",
    internal: true,
    body: [
      notice(
        "warning",
        "Please contact the customer within 24 hours",
        "Confirm the order details and arrange the device pickup.",
      ),
      device(o),
      details("Order", [
        ["Order No", o.orderNo],
        ["Quoted Price", inr(o.price)],
        ["Type", o.isDropToOffice ? "Store visit" : "Doorstep pickup"],
        ["Date", o.scheduleDate],
        ["Time", o.scheduleSlot],
        ["IMEI / Serial", o.serialOrIMEI],
        ["Notes", o.additionalNotes],
        ["Ordered On", formatDate(o.createdAt)],
      ]),
      details("Customer", [
        ["Name", o.name],
        ["Phone", o.contact],
        ["Alternate Phone", o.alternateContact],
        ["Email", o.email],
        ["Address", o.address],
      ]),
    ],
  });
