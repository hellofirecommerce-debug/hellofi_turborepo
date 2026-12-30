// Inventory barcode labels for the NIIMBOT (203 dpi thermal) label printer.
//
// The barcode is CODE128 of the inventory Order ID (HF-…), which is unique per
// product. Scanning it on the invoice page fills the product row.
//
// The label is drawn at the printer's own resolution (203 dpi) with whole-dot
// bar widths, so the bars print sharp. At 203 dpi a bar needs to be at least
// 2 dots wide to scan reliably, so the barcode must stay short to fit: it
// leaves out "HF" and the dashes (HF-482913-K7-30521 → 482913K730521). The
// backend finds the product by either form; the printed text is the full ID.
//
// The NIIMBOT prints up to ~3 mm too far to the right, and bars that fall off
// the label make it unreadable. So the bars sit a little left of the middle and
// keep free space on the right.
import JsBarcode from "jsbarcode";

export const DOTS_PER_MM = 8;
const PRINTER_DPI = 203;

export const LABEL_SIZES = [
  { id: "50x30", label: "50 × 30 mm", widthMm: 50, heightMm: 30 },
  { id: "50x25", label: "50 × 25 mm", widthMm: 50, heightMm: 25 },
  { id: "40x30", label: "40 × 30 mm", widthMm: 40, heightMm: 30 },
] as const;

export type LabelSizeId = (typeof LABEL_SIZES)[number]["id"];

export interface LabelProduct {
  orderId: string;
  productName: string;
  ram?: string | null;
  storage?: string | null;
  imeiOrSerial?: string | null;
}

const FONT = "Arial, Helvetica, sans-serif";

/** cut text to fit `maxWidth`, adding "…" */
function fitText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(`${t}…`).width > maxWidth) t = t.slice(0, -1);
  return `${t.trimEnd()}…`;
}

/** split into at most `maxLines` lines that fit `maxWidth` */
function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (let i = 0; i < words.length; i++) {
    const next = line ? `${line} ${words[i]}` : words[i]!;
    if (ctx.measureText(next).width <= maxWidth) {
      line = next;
      continue;
    }
    if (line) lines.push(line);
    line = words[i]!;
    if (lines.length === maxLines - 1) {
      // last allowed line: put the rest here and cut it
      line = words.slice(i).join(" ");
      break;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, maxLines).map((l) => fitText(ctx, l, maxWidth));
}

/** what the barcode encodes; same rule as findIdsByLabelCode in the backend */
export const barcodeValue = (orderId: string) =>
  orderId.replace(/^HF-(EX-)?/i, "").replace(/[^a-z0-9]/gi, "");

/** barcode bars as a canvas, 1 dot per module, no margins */
function barcodeModules(value: string, heightDots: number) {
  const c = document.createElement("canvas");
  JsBarcode(c, value, {
    format: "CODE128",
    width: 1,
    height: heightDots,
    margin: 0,
    displayValue: false,
    background: "#ffffff",
    lineColor: "#000000",
  });
  return c;
}

export interface RenderedLabel {
  canvas: HTMLCanvasElement;
  widthMm: number;
  heightMm: number;
  /** printed bar (module) width in mm — 1 dot (0.125 mm) may not scan reliably */
  moduleMm: number;
  /** barcode did not fit the label width */
  tooWide: boolean;
}

export function renderInventoryLabel(
  product: LabelProduct,
  sizeId: LabelSizeId,
): RenderedLabel {
  const size = LABEL_SIZES.find((s) => s.id === sizeId) ?? LABEL_SIZES[0];
  const W = size.widthMm * DOTS_PER_MM;
  const H = size.heightMm * DOTS_PER_MM;
  const margin = 2 * DOTS_PER_MM; // 2 mm
  const quietModules = 10; // white on both sides of the bars, needed to scan
  const drift = 4 * DOTS_PER_MM; // room for a print that lands too far right
  const inner = W - margin - drift; // width for text

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#000000";
  ctx.textBaseline = "top";

  const small = H <= 25 * DOTS_PER_MM;
  const nameSize = small ? 19 : 22;
  const specSize = small ? 16 : 18;
  const idSize = small ? 17 : 19;

  // ── product name (max 2 lines) ──
  let y = margin - 4;
  ctx.font = `bold ${nameSize}px ${FONT}`;
  const nameLines = wrapText(ctx, product.productName, inner, small ? 1 : 2);
  for (const line of nameLines) {
    ctx.fillText(line, margin, y);
    y += nameSize + 2;
  }

  // ── RAM / storage ──
  const spec = [product.ram, product.storage].filter(Boolean).join(" / ");
  if (spec) {
    ctx.font = `${specSize}px ${FONT}`;
    ctx.fillText(fitText(ctx, spec, inner), margin, y);
    y += specSize + 2;
  }
  y += 4;

  // ── barcode: widest whole-dot module that fits ──
  const idTextHeight = idSize + 4;
  const barHeight = Math.max(32, H - y - idTextHeight - margin + 6);
  const bars = barcodeModules(barcodeValue(product.orderId), barHeight);
  const modules = bars.width;
  const module = Math.max(1, Math.floor(W / (modules + 2 * quietModules)));
  const barWidth = modules * module;
  const quiet = quietModules * module;
  const free = W - barWidth;
  // left of the middle, but never closer to the left edge than the quiet zone
  const barX = Math.max(0, Math.min(free >> 1, Math.max(quiet, (free - drift) >> 1)));
  ctx.drawImage(bars, 0, 0, modules, barHeight, barX, y, barWidth, barHeight);
  y += barHeight + 3;

  // ── Order ID in text (type it in if a scan fails) ──
  ctx.font = `bold ${idSize}px ${FONT}`;
  const idText = fitText(ctx, product.orderId, inner);
  ctx.fillText(idText, Math.max(
      margin,
      Math.round(barX + (barWidth - ctx.measureText(idText).width) / 2),
    ), y);

  return {
    canvas,
    widthMm: size.widthMm,
    heightMm: size.heightMm,
    moduleMm: module / DOTS_PER_MM,
    tooWide: barWidth + 2 * quiet > W,
  };
}

/** print through the NIIMBOT Windows driver (or any printer) — one label per page */
export function printLabels(labels: RenderedLabel[], copies = 1) {
  const first = labels[0];
  if (!first) return;
  const { widthMm: w, heightMm: h } = first;
  // one image dot = one printer dot, otherwise some bars get thinner
  const imgWidth = first.canvas.width / PRINTER_DPI;
  const imgHeight = first.canvas.height / PRINTER_DPI;
  const pages = labels
    .map((label) =>
      `<div class="page"><img src="${label.canvas.toDataURL("image/png")}" alt="label" /></div>`.repeat(
        Math.max(1, copies),
      ),
    )
    .join("");

  const iframe = document.createElement("iframe");
  iframe.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
  document.body.appendChild(iframe);
  const doc = iframe.contentDocument!;
  doc.open();
  doc.write(`<!DOCTYPE html><html><head><title>Label</title><style>
    @page { size: ${w}mm ${h}mm; margin: 0; }
    html, body { margin: 0; padding: 0; }
    .page { width: ${w}mm; height: ${h}mm; overflow: hidden; page-break-after: always; break-after: page; }
    .page:last-child { page-break-after: auto; break-after: auto; }
    img { width: ${imgWidth}in; height: ${imgHeight}in; max-width: none; display: block; image-rendering: pixelated; }
  </style></head><body>${pages}</body></html>`);
  doc.close();

  const imgs = Array.from(doc.images);
  Promise.all(
    imgs.map((img) => (img.complete ? Promise.resolve() : new Promise((r) => (img.onload = r)))),
  ).then(() => {
    iframe.contentWindow?.focus();
    iframe.contentWindow?.print();
    setTimeout(() => iframe.remove(), 1000);
  });
}

/** PNG for the NIIMBOT phone app (import as image) */
export function downloadLabel(label: RenderedLabel, fileName: string) {
  const a = document.createElement("a");
  a.href = label.canvas.toDataURL("image/png");
  a.download = `${fileName.replace(/[^\w.-]+/g, "_")}.png`;
  a.click();
}
