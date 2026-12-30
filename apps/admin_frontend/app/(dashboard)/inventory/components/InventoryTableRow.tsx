"use client";
import {
  Pencil,
  Trash2,
  BadgeCheck,
  Eye,
  FileText,
  MapPin,
  Barcode,
} from "lucide-react";
import { Button, Badge } from "@repo/ui";
import { HiddenInventoryPrices } from "@repo/validations";
import { TableRow } from "../../../../components/table/TableRow";
import { TableCell } from "../../../../components/table/TableCell";
import { InventoryProduct } from "../types";
import { statusInfo } from "../status";
import { fileUrl } from "../../../../lib/utils/fileUrl";
import { LastUpdatedCell } from "../../../../components/ui/LastUpdated";

const paymentModeLabel: Record<string, string> = {
  CASH: "Cash",
  UPI: "UPI",
  CREDIT_CARD: "Credit Card",
  DEBIT_CARD: "Debit Card",
  SPLIT_PAYMENT: "Split Payment",
  RAZORPAY: "Razorpay",
};

interface InventoryTableRowProps {
  product: InventoryProduct;
  /** prices this account may not see */
  hidden: HiddenInventoryPrices;
  selected: boolean;
  onToggleSelect: (id: string) => void;
  onView: (product: InventoryProduct) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onMarkAsSold: (product: InventoryProduct) => void;
  onPrintLabel: (product: InventoryProduct) => void;
}

export const InventoryTableRow: React.FC<InventoryTableRowProps> = ({
  product,
  hidden,
  selected,
  onToggleSelect,
  onView,
  onEdit,
  onDelete,
  onMarkAsSold,
  onPrintLabel,
}) => {
  const bills = product.originalBills ?? [];

  return (
    <TableRow key={product.id}>
      <TableCell>
        <input
          type="checkbox"
          title="Select product"
          checked={selected}
          onChange={() => onToggleSelect(product.id)}
          className="h-4 w-4 rounded border-gray-300 accent-[rgb(33,76,123)] cursor-pointer"
        />
      </TableCell>
      <TableCell className="text-xs text-gray-600">{product.orderId}</TableCell>
      <TableCell className="font-medium text-gray-800">
        {product.productName}
        {(product?.ram || product?.storage) && (
          <span className="text-gray-500 font-normal ml-1 text-sm">
            ({[product?.ram, product?.storage].filter(Boolean).join("/")})
          </span>
        )}
      </TableCell>
      <TableCell className="font-mono text-xs text-gray-500">
        <div className="flex flex-col gap-1">
          <span>{product.imeiOrSerial}</span>
          {product.cupboard && (
            <span className="self-start px-1.5 py-0.5 rounded bg-indigo-50 border border-indigo-200 text-indigo-600 font-sans text-[10px] font-medium">
              {product.cupboard.replace("CUPBOARD_", "Cupboard ")}
            </span>
          )}
        </div>
      </TableCell>
      <TableCell className="text-gray-500">
        {product.brand?.name ?? product.manualBrand ?? "—"}
      </TableCell>
      <TableCell className="text-gray-500">{product.category?.name}</TableCell>

      {/* Location */}
      <TableCell>
        {product.productLocation ? (
          <span
            title={product.productLocation}
            className="inline-flex items-center gap-1 max-w-[130px] px-2 py-1 rounded-md border border-teal-200 bg-teal-50 text-teal-700 text-xs font-medium"
          >
            <MapPin size={12} className="shrink-0" />
            <span className="truncate">{product.productLocation}</span>
          </span>
        ) : (
          <span className="text-gray-400">—</span>
        )}
      </TableCell>

      {!hidden.cost && (
        <TableCell className="font-medium text-gray-800">
          {product.costPrice != null
            ? `₹${Number(product.costPrice).toLocaleString("en-IN")}`
            : "—"}
        </TableCell>
      )}
      {!hidden.selling && (
        <TableCell className="font-medium text-gray-800">
          {product.sellingPrice
            ? `₹${Number(product.sellingPrice).toLocaleString("en-IN")}`
            : "—"}
        </TableCell>
      )}
      <TableCell className="text-gray-500">
        {new Date(product.purchaseDate).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })}
      </TableCell>
      <TableCell className="text-gray-500">
        {product.sellingDate
          ? new Date(product.sellingDate).toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })
          : "—"}
      </TableCell>
      <TableCell className="text-gray-500">
        <div className="flex flex-col">
          <span className="text-sm font-medium text-gray-700">
            {product.customerName}
          </span>
          <span className="text-xs text-gray-400">{product.customerPhone}</span>
          {product.purchasePaymentMode && (
            <span className="mt-1 self-start px-1.5 py-0.5 rounded bg-gray-100 border border-gray-200 text-gray-600 text-[10px] font-medium">
              Paid via{" "}
              {paymentModeLabel[product.purchasePaymentMode] ??
                product.purchasePaymentMode}
            </span>
          )}
        </div>
      </TableCell>
      <TableCell className="text-gray-500">
        {product.tat != null ? (
          <span className="px-2 py-0.5 bg-orange-50 border border-orange-200 text-orange-600 rounded text-xs font-medium">
            {product.tat}d
          </span>
        ) : (
          "—"
        )}
      </TableCell>
      {!hidden.margin && (
        <TableCell>
          {product.grossProfit != null ? (
            <span
              className={`font-semibold text-sm ${Number(product.grossProfit) >= 0 ? "text-green-600" : "text-red-500"}`}
            >
              ₹{Number(product.grossProfit).toLocaleString("en-IN")}
            </span>
          ) : (
            "—"
          )}
        </TableCell>
      )}
      <TableCell>
        <Badge variant={statusInfo(product.status).variant} size="sm">
          {statusInfo(product.status).label}
        </Badge>
      </TableCell>

      {/* Original Bills — every bill is shown and opens in a new tab */}
      <TableCell>
        {bills.length === 0 ? (
          <span className="text-gray-400">—</span>
        ) : (
          <div className="flex flex-wrap items-center gap-1.5">
            {bills.map((bill, i) => (
              <a
                key={bill.id}
                href={fileUrl(bill.fileKey) ?? "#"}
                target="_blank"
                rel="noopener noreferrer"
                title={bill.fileName}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-green-200 bg-green-50 text-green-700 text-xs font-medium hover:bg-green-100 hover:border-green-300 transition-colors"
              >
                <FileText size={12} />
                Bill {i + 1}
              </a>
            ))}
          </div>
        )}
      </TableCell>

      <LastUpdatedCell entity="INVENTORY" id={product.id} />

      <TableCell>
        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onView(product)}
            className="h-8 w-8 border border-gray-200 text-gray-500 hover:border-[rgb(33,76,123)] hover:text-[rgb(33,76,123)] hover:bg-blue-50"
            title="View Details"
          >
            <Eye size={14} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onPrintLabel(product)}
            className="h-8 w-8 border border-gray-200 text-gray-500 hover:border-[rgb(33,76,123)] hover:text-[rgb(33,76,123)] hover:bg-blue-50"
            title="Print Barcode Label"
          >
            <Barcode size={14} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onEdit(product.id)}
            className="h-8 w-8 border border-gray-200 text-gray-500 hover:border-[rgb(33,76,123)] hover:text-[rgb(33,76,123)] hover:bg-blue-50"
            title="Edit Purchase Details"
          >
            <Pencil size={14} />
          </Button>
          {/* needs the selling price */}
          {!hidden.selling && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onMarkAsSold(product)}
              className={`h-8 w-8 border border-gray-200 text-gray-500 ${
                product.status !== "SOLD"
                  ? "hover:border-green-400 hover:text-green-600 hover:bg-green-50"
                  : "hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50"
              }`}
              title={
                product.status !== "SOLD"
                  ? "Mark as Sold"
                  : "Edit Selling Details"
              }
            >
              <BadgeCheck size={14} />
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onDelete(product.id)}
            className="h-8 w-8 border border-gray-200 text-gray-500 hover:border-red-300 hover:text-red-500 hover:bg-red-50"
            title="Delete"
          >
            <Trash2 size={14} />
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
};
