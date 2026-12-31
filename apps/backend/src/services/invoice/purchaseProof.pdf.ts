// "Purchase Proof": the PDF a customer gets after we paid for their device.
// Same page as SellingPdfGenerator.html of the old site, with its sizes in px.
import path from "path";
import PDFDocument from "pdfkit";

export interface PurchaseProof {
  orderNo: string;
  date: Date;
  paymentMode: string | null;
  seller: { name: string; address: string; contact: string; email: string };
  item: { name: string; serial: string | null; price: number };
  /** kept back from the price; 0 = none */
  processingFee: number;
  amountPaid: number;
}

const BUYER = [
  "Address : #28, 1st Floor, 2nd Main Road, Koramangala 1st Block, Near to Wipro Park Bangalore - 560034 Karnataka",
  "Contact : 8150835583",
  "Email id : contact@hellofi.in",
  "GSTIN : 29AAQFH3388A1Z4",
];

// works from src/ and from dist/
const ASSETS = path.join(__dirname, "../../../assets/invoice");
const asset = (file: string) => path.join(ASSETS, file);

const PX = 0.75; // 1 px in PDF points
const WIDTH = 700;
const LEFT = (595.28 / PX - WIDTH) / 2;
const RIGHT = LEFT + WIDTH;
const HALF = 342;
const MUTED = "#a9a9a9";
const DARK = "#333333";

const money = (n: number) =>
  `₹ ${n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/** the font has Latin and Hindi letters; others (emoji…) would print as boxes */
const printable = (s: string) =>
  s
    .replace(/[^\x20-\x7e\xa0-\u017f\u0900-\u097f\u2013\u2014\u2018-\u201d\u20b9]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

export function purchaseProofPdf(p: PurchaseProof): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      margin: 0,
      info: { Title: `Purchase Proof ${p.orderNo}`, Author: "HelloFi" },
    });
    const chunks: Buffer[] = [];
    doc.on("data", (c: Buffer) => chunks.push(c));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
    for (const w of [300, 400, 500, 600])
      doc.registerFont(String(w), asset(`poppins-${w}.ttf`));
    doc.scale(PX);

    /** writes the text and returns where it ends */
    const text = (
      value: string,
      x: number,
      y: number,
      width: number,
      o: {
        weight?: 300 | 400 | 500 | 600;
        size?: number;
        color?: string;
        align?: "left" | "center" | "right";
      } = {},
    ) => {
      doc
        .font(String(o.weight ?? 500))
        .fontSize(o.size ?? 14.4)
        .fillColor(o.color ?? "#000000")
        .text(printable(value), x, y, {
          width,
          align: o.align ?? "left",
          // without it pdfkit starts a new page: it does not know the px scale
          height: 400,
        });
      return doc.y;
    };

    let y = text("Purchase Proof", LEFT, 36, WIDTH, {
      weight: 600,
      size: 28,
      align: "center",
    });
    y = text(`# ${p.orderNo}`, LEFT, y + 4, WIDTH, {
      size: 15.2,
      color: MUTED,
      align: "center",
    });

    // ── left: buyer and seller ──
    const top = y + 35;
    const party = (title: string, name: string, lines: string[], from: number) => {
      let at = text(title, LEFT, from, HALF, {
        weight: 400,
        size: 16,
        color: "#708090",
      });
      at = text(name, LEFT, at + 6, HALF, { weight: 600, size: 15.2 }) + 6;
      for (const line of lines)
        at = text(line, LEFT, at, HALF, { weight: 300, size: 13.6 });
      return at;
    };
    y = party("Buyer Details:", "Hellofi Recommerce", BUYER, top);
    y = party(
      "Seller Details:",
      p.seller.name,
      [
        p.seller.address && `Address: ${p.seller.address}`,
        p.seller.contact && `Contact : ${p.seller.contact}`,
        p.seller.email && `Email: ${p.seller.email}`,
      ].filter(Boolean),
      y + 13,
    );

    // ── right: logo, and at the bottom the date and the payment ──
    doc.image(asset("logo.png"), RIGHT - 180, top, { width: 180, height: 150 });
    const pair = (label: string, value: string, at: number) => {
      text(label, RIGHT - 300, at, 170, {
        weight: 400,
        color: MUTED,
        align: "right",
      });
      return text(value, RIGHT - 125, at, 125, { align: "right" });
    };
    y = Math.max(y, top + 240);
    const date = p.date.toLocaleDateString("en-US", {
      timeZone: "Asia/Kolkata",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
    pair("Date:", date, y - 78);
    if (p.paymentMode) pair("Mode of Payment:", p.paymentMode, y - 44);

    // ── the device ──
    y += 18;
    const COLS = [
      { x: LEFT, width: 315 },
      { x: LEFT + 315, width: 105 },
      { x: LEFT + 420, width: 140 },
      { x: LEFT + 560, width: 140 },
    ];
    doc.roundedRect(LEFT, y, WIDTH, 42, 5).fill(DARK);
    ["Item", "Quantity", "Rate", "Amount"].forEach((h, i) =>
      text(h, COLS[i]!.x + 12, y + 10, COLS[i]!.width - 24, {
        color: "#ffffff",
        align: i ? "center" : "left",
      }),
    );
    y += 54;
    ["1", money(p.item.price), money(p.item.price)].forEach((v, i) =>
      text(v, COLS[i + 1]!.x, y, COLS[i + 1]!.width, {
        size: 14,
        color: DARK,
        align: "center",
      }),
    );
    y = text(p.item.name, LEFT + 12, y, 291, {
      weight: 600,
      size: 14,
      color: DARK,
    });
    if (p.item.serial)
      y = text(`S/N: ${p.item.serial}`, LEFT + 12, y + 4, 291, {
        size: 12.8,
        color: "#777777",
      });

    y = pair("Total:", money(p.item.price), y + 35);
    if (p.processingFee > 0)
      y = pair("Processing Fee:", `- ${money(p.processingFee)}`, y + 10);
    y = pair("Amount Paid:", money(p.amountPaid), y + 10);

    // ── terms and stamp ──
    y += 28;
    text(
      `This Purchase Order ("PO") is made between HelloFi Recommerce ("Buyer") and ${p.seller.name} ("Seller").`,
      LEFT,
      text("Terms:", LEFT, y, HALF, { weight: 600, size: 15.2 }) + 6,
      HALF,
      { weight: 300, size: 13.6 },
    );
    doc.image(asset("stamp.png"), RIGHT - 115, y + 10, { width: 90 });
    text("Authorized Signature", RIGHT - 180, y + 112, 180, {
      weight: 600,
      size: 12.8,
      align: "right",
    });
    doc.end();
  });
}
