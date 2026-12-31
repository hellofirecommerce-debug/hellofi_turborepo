// Makes the "Purchase Proof" of a paid selling order and saves its link.
// Runs in the mail worker thread, so the admin panel never waits for it.
import prisma from "@repo/db";
import S3Service from "../common/s3.service";
import { SELLING_PAID_STATUS } from "../../lib/utils/sellingStatus";
import { loadSellingOrder } from "../email/email.data";
import { purchaseProofPdf } from "./purchaseProof.pdf";

const PAYMENT_MODE = { UPI: "UPI", BANK: "Bank Transfer", CASH: "Cash" };

/** the saved invoice, or a new one; null = the order is not paid yet */
export async function ensureSellingInvoice(orderId: string) {
  const order = await prisma.sellingOrder.findUnique({
    where: { id: orderId },
    select: {
      invoiceLink: true,
      processingFee: true,
      totalAmount: true,
      paymentMethod: true,
      timelineEvents: {
        where: { status: SELLING_PAID_STATUS },
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
  });
  if (order?.invoiceLink) return order.invoiceLink;
  const paidAt = order?.timelineEvents[0]?.createdAt;
  const mail = paidAt ? await loadSellingOrder(orderId) : null;
  if (!order || !paidAt || !mail) return null;

  const pdf = await purchaseProofPdf({
    orderNo: mail.orderNo,
    date: paidAt,
    paymentMode: order.paymentMethod && PAYMENT_MODE[order.paymentMethod],
    seller: mail,
    item: {
      name: [mail.productName, mail.variantName && `(${mail.variantName})`]
        .filter(Boolean)
        .join(" "),
      serial: mail.serialOrIMEI,
      price: order.totalAmount + order.processingFee,
    },
    processingFee: order.processingFee,
    amountPaid: order.totalAmount,
  });

  const key = await S3Service.uploadRawFile(
    pdf,
    `documents/selling-invoices/${orderId}/${mail.orderNo}.pdf`,
    "application/pdf",
  );
  await prisma.sellingOrder.update({
    where: { id: orderId },
    data: { invoiceLink: key },
  });
  return key;
}
