// Inventory barcode labels for the NIIMBOT (203 dpi thermal) label printer.
//
// The barcode is CODE128 of the product's IMEI / serial number. Scanning it on
// the invoice page fills the product row.
//
// The label is drawn at the printer's own resolution (8 dots per mm) with
// whole-dot bar widths, so the bars print sharp. 1-dot bars get lost in
// printing, so every bar is at least 2 dots wide. A serial too long for that
// is encoded by its last characters (the backend finds the product by them);
// the full serial is always printed as text.
import JsBarcode from "jsbarcode";

export const DOTS_PER_MM = 8; // 203 dpi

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

const MIN_MODULE = 2; // dots; thinner bars go missing in print
const MAX_MODULE = 3;
const QUIET_MODULES = 10; // white space a scanner needs on each side
const MIN_CODE_LENGTH = 8; // shortest serial ending the backend accepts

/** the product's IMEI / serial (Order ID only if it has none) */
export const labelCode = (product: LabelProduct) =>
  product.imeiOrSerial?.trim() || product.orderId;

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

/** widest whole-dot bar width that fits the label with its white margins */
const moduleFor = (modules: number, labelWidth: number) =>
  Math.min(MAX_MODULE, Math.floor(labelWidth / (modules + 2 * QUIET_MODULES)));

/** the full code, or its longest ending that still prints with 2-dot bars */
function fitBarcode(code: string, labelWidth: number, heightDots: number) {
  for (let length = code.length; ; length--) {
    const value = code.slice(-length);
    const bars = barcodeModules(value, heightDots);
    const module = moduleFor(bars.width, labelWidth);
    if (module >= MIN_MODULE || length <= MIN_CODE_LENGTH) {
      return { value, bars, module: Math.max(1, module) };
    }
  }
}

export interface RenderedLabel {
  canvas: HTMLCanvasElement;
  widthMm: number;
  heightMm: number;
  /** what the barcode holds: the serial, or its ending if the serial is too long */
  barcodeValue: string;
}

export function renderInventoryLabel(
  product: LabelProduct,
  sizeId: LabelSizeId,
): RenderedLabel {
  const size = LABEL_SIZES.find((s) => s.id === sizeId) ?? LABEL_SIZES[0];
  const W = size.widthMm * DOTS_PER_MM;
  const H = size.heightMm * DOTS_PER_MM;
  const margin = 2 * DOTS_PER_MM; // 2 mm
  const inner = W - 2 * margin;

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

  // ── barcode ──
  const code = labelCode(product);
  const idTextHeight = idSize + 4;
  const barHeight = Math.max(32, H - y - idTextHeight - margin + 6);
  const { value, bars, module } = fitBarcode(code, W, barHeight);
  const modules = bars.width;
  const barWidth = modules * module;
  const barX = Math.max(0, Math.round((W - barWidth) / 2));
  ctx.drawImage(bars, 0, 0, modules, barHeight, barX, y, barWidth, barHeight);
  y += barHeight + 3;

  // ── IMEI / serial in text (type it in if a scan fails) ──
  ctx.font = `bold ${idSize}px ${FONT}`;
  const idText = fitText(ctx, code, inner);
  ctx.fillText(idText, Math.round((W - ctx.measureText(idText).width) / 2), y);

  return {
    canvas,
    widthMm: size.widthMm,
    heightMm: size.heightMm,
    barcodeValue: value,
  };
}

/** print through the NIIMBOT Windows driver (or any printer) — one label per page */
export function printLabel(label: RenderedLabel, copies = 1) {
  const src = label.canvas.toDataURL("image/png");
  const { widthMm: w, heightMm: h } = label;
  const pages = Array.from({ length: Math.max(1, copies) })
    .map(() => `<div class="page"><img src="${src}" alt="label" /></div>`)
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
    img { width: ${w}mm; height: ${h}mm; display: block; image-rendering: pixelated; }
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
