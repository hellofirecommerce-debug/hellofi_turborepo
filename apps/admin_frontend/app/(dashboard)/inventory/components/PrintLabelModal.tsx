"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Download, Printer, X } from "lucide-react";
import { Button } from "@repo/ui";
import {
  LABEL_SIZES,
  LabelProduct,
  LabelSizeId,
  downloadLabel,
  printLabels,
  renderInventoryLabel,
} from "../../../../lib/utils/inventoryLabel";

interface PrintLabelModalProps {
  products: LabelProduct[];
  onClose: () => void;
}

const SIZE_KEY = "inventoryLabelSize";

export function PrintLabelModal({ products, onClose }: PrintLabelModalProps) {
  const [sizeId, setSizeId] = useState<LabelSizeId>("50x30");
  const [copies, setCopies] = useState(1);
  const previewRef = useRef<HTMLDivElement>(null);

  // remember the label size the shop uses
  useEffect(() => {
    const saved = localStorage.getItem(SIZE_KEY) as LabelSizeId | null;
    if (saved && LABEL_SIZES.some((s) => s.id === saved)) setSizeId(saved);
  }, []);

  const labels = useMemo(
    () => products.map((p) => renderInventoryLabel(p, sizeId)),
    [products, sizeId],
  );
  const label = labels[0];

  // show the exact label canvases as the preview
  useEffect(() => {
    const box = previewRef.current;
    if (!box) return;
    box.innerHTML = "";
    for (const { canvas } of labels) {
      canvas.style.width = "100%";
      canvas.style.height = "auto";
      canvas.style.imageRendering = "pixelated";
      canvas.className = "block bg-white shadow-sm rounded-sm";
      box.appendChild(canvas);
    }
  }, [labels]);

  if (!label) return null;
  const tooWide = labels.some((l) => l.tooWide);
  const thinBars = labels.some((l) => l.moduleMm < 0.25);

  const changeSize = (id: LabelSizeId) => {
    setSizeId(id);
    localStorage.setItem(SIZE_KEY, id);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md">
        <div className="border-b border-gray-100 px-6 py-4 flex items-start justify-between">
          <div>
            <h2 className="text-base font-semibold text-gray-900">{labels.length > 1
                ? `Print ${labels.length} barcode labels`
                : "Print barcode label"}
            </h2>
            <p className="text-xs text-gray-500 mt-0.5 font-mono">{labels.length > 1 ? "One label per product" : products[0]?.orderId}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            title="Close"
            className="p-1 rounded-md text-gray-400 hover:text-gray-700 hover:bg-gray-100"
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-6 py-5 flex flex-col gap-4">
          {/* preview, drawn on a light grey "label roll" */}
          <div className="rounded-lg bg-gray-100 p-4 flex justify-center max-h-72 overflow-y-auto">
            <div
              ref={previewRef}
              className="flex flex-col gap-3"
              style={{ width: `${label.widthMm * 5}px`, maxWidth: "100%" }}
            />
          </div>

          {tooWide && (
            <p className="text-xs text-red-600">
              The barcode is too long for this label width. Use a wider label.
            </p>
          )}
          {!tooWide && thinBars && (
            <p className="text-xs text-amber-600">
              Bars are very thin on this label size. If the scanner can&apos;t read it, use a
              50 mm wide label, or type the ID shown under the barcode.
            </p>
          )}

          <div className="flex gap-3">
            <label className="flex-1 flex flex-col gap-1 text-xs font-medium text-gray-600">
              Label size
              <select
                value={sizeId}
                onChange={(e) => changeSize(e.target.value as LabelSizeId)}
                className="h-9 rounded-md border border-gray-300 px-2 text-sm text-gray-800"
              >
                {LABEL_SIZES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="w-24 flex flex-col gap-1 text-xs font-medium text-gray-600">
              Copies
              <input
                type="number"
                min={1}
                max={20}
                value={copies}
                onChange={(e) =>
                  setCopies(Math.min(20, Math.max(1, Number(e.target.value) || 1)))
                }
                className="h-9 rounded-md border border-gray-300 px-2 text-sm text-gray-800"
              />
            </label>
          </div>

          <div className="flex gap-2">
            <Button
              onClick={() => printLabels(labels, copies)}
              disabled={tooWide}
              className="flex-1 bg-[rgb(33,76,123)] hover:bg-[rgb(26,61,99)] text-white"
            >
              <Printer size={16} />
              Print
            </Button>
            <Button
              variant="outline"
              onClick={() =>
                labels.forEach((l, i) => downloadLabel(l, products[i]!.orderId))
              }
              className="flex-1"
            >
              <Download size={16} />
              Download PNG
            </Button>
          </div>

          <p className="text-[11px] leading-relaxed text-gray-500">
            <b>Print</b> works from this computer once the NIIMBOT Windows driver is installed
            (niim.cc → third-party driver). In the print dialog pick the NIIMBOT printer, paper
            size {label.widthMm}×{label.heightMm} mm, scale 100%, margins none.
            <br />
            <b>Download PNG</b> to print from the NIIMBOT phone app instead (add as image).
          </p>
        </div>
      </div>
    </div>
  );
}
