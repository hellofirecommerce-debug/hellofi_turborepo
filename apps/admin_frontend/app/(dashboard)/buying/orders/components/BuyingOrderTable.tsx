"use client";
import React from "react";
import Link from "next/link";
import { Eye } from "lucide-react";
import { Badge, Button } from "@repo/ui";
import { Table } from "../../../../../components/table/Table";
import { TableScroll } from "../../../../../components/table/TableScroll";
import { TableHeader } from "../../../../../components/table/TableHeader";
import { TableBody } from "../../../../../components/table/TableBody";
import { TableRow } from "../../../../../components/table/TableRow";
import { TableCell } from "../../../../../components/table/TableCell";
import { Pagination } from "../../../../../components/table/Pagination";
import { SkeletonRow } from "../../../../../components/ui/SkeletonRow";
import { formatCreatedAt, formatINR } from "../../../../../lib/orders/format";
import type { BuyingOrder } from "../types";
import { badgeOf, fileUrl, labelOf } from "../helpers";
import { LastUpdatedCell } from "../../../../../components/ui/LastUpdated";

export type OrderPopup = "payment" | "customer" | "items" | "invoice";

const HEADERS = [
  "Sl No.",
  "Order No.",
  "Product",
  "Customer",
  "Order Status",
  "Items",
  "Payment Status",
  "Order Type",
  "Total Amount",
  "Pending Amount",
  "Delivery Charges",
  "Coupon Discount",
  "Payment Info",
  "User Info",
  "Created At",
  "Last Updated",
  "Invoice",
];

interface Props {
  data: BuyingOrder[];
  total: number;
  currentPage: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onOpen: (popup: OrderPopup, order: BuyingOrder) => void;
  canEdit: boolean;
  /** the invoice form belongs to Inventory, so it needs that access too */
  canCreateInvoice: boolean;
  loading?: boolean;
}

const EyeButton: React.FC<{ label: string; onClick: () => void }> = ({
  label,
  onClick,
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={label}
    title={label}
    className="rounded-lg border border-gray-200 p-1.5 text-gray-500 hover:border-[rgb(33,76,123)] hover:bg-blue-50 hover:text-[rgb(33,76,123)]"
  >
    <Eye size={15} />
  </button>
);

export const BuyingOrderTable: React.FC<Props> = ({
  data,
  total,
  currentPage,
  pageSize,
  onPageChange,
  onPageSizeChange,
  onOpen,
  canEdit,
  canCreateInvoice,
  loading,
}) => (
  <div>
    <TableScroll resetKey={currentPage}>
      <div className="min-w-[2380px]">
        <Table>
          <TableHeader>
            {HEADERS.map((h) => (
              <TableCell key={h} isHeader className="whitespace-nowrap">
                {h}
              </TableCell>
            ))}
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: pageSize }, (_, i) => (
                <SkeletonRow key={i} colSpan={HEADERS.length} />
              ))
            ) : data.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={HEADERS.length}
                  className="py-12 text-center text-gray-400"
                >
                  No orders found
                </TableCell>
              </TableRow>
            ) : (
              data.map((o, i) => {
                // items can be at different steps → show every status once
                const statuses = [...new Set(o.items.map((it) => it.status))];
                return (
                  <TableRow key={o.id}>
                    <TableCell>
                      {(currentPage - 1) * pageSize + i + 1}
                    </TableCell>
                    <TableCell className="whitespace-nowrap font-mono text-xs">
                      {o.orderNo}
                    </TableCell>
                    <TableCell className="min-w-[230px] font-medium text-gray-800">
                      {o.items[0]?.productName ?? "—"}
                      {o.items.length > 1 && (
                        <span className="block text-xs font-normal text-gray-400">
                          +{o.items.length - 1} more
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="min-w-[160px]">
                      {o.customer.name || o.address.name}
                      <span className="block text-xs text-gray-400">
                        {o.customer.phone}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col items-start gap-1 whitespace-nowrap">
                        {statuses.map((s) => (
                          <Badge key={s} variant={badgeOf(s)} size="sm">
                            {labelOf(s)}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell>
                      <EyeButton
                        label={`Items of ${o.orderNo}`}
                        onClick={() => onOpen("items", o)}
                      />
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <Badge variant={badgeOf(o.paymentStatus)} size="sm">
                        {labelOf(o.paymentStatus)}
                      </Badge>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {labelOf(o.orderType)}
                    </TableCell>
                    <TableCell className="font-medium">
                      {formatINR(o.totalAmount)}
                    </TableCell>
                    <TableCell
                      className={
                        o.pendingAmount > 0 ? "font-semibold text-amber-700" : ""
                      }
                    >
                      {o.pendingAmount > 0 ? formatINR(o.pendingAmount) : "—"}
                    </TableCell>
                    <TableCell>{formatINR(o.deliveryCharges)}</TableCell>
                    <TableCell>{formatINR(o.couponDiscount)}</TableCell>
                    <TableCell>
                      <EyeButton
                        label={`Payment of ${o.orderNo}`}
                        onClick={() => onOpen("payment", o)}
                      />
                    </TableCell>
                    <TableCell>
                      <EyeButton
                        label={`Customer of ${o.orderNo}`}
                        onClick={() => onOpen("customer", o)}
                      />
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {formatCreatedAt(o.createdAt)}
                    </TableCell>
                    <LastUpdatedCell entity="BUYING_ORDER" id={o.id} />
                    <TableCell className="whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        {o.invoice && (
                          <a
                            href={fileUrl(o.invoice)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-medium text-[rgb(33,76,123)] underline"
                          >
                            View
                          </a>
                        )}
                        {canCreateInvoice && o.canCreateInvoice && (
                          <Link
                            href={`/inventory/invoices/create?order=${o.id}`}
                            className="rounded-md bg-[rgb(33,76,123)] px-3 py-1.5 text-xs font-medium text-white! hover:bg-[rgb(28,64,104)]"
                          >
                            Create Invoice
                          </Link>
                        )}
                        {canEdit && (
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={!o.canAddInvoice}
                            title={
                              o.canAddInvoice
                                ? undefined
                                : "Available after the order is delivered"
                            }
                            onClick={() => onOpen("invoice", o)}
                          >
                            {o.invoice ? "Replace" : "Upload PDF"}
                          </Button>
                        )}
                        {!canEdit && !o.invoice && "—"}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </TableScroll>
    {total > 0 && (
      <Pagination
        currentPage={currentPage}
        totalItems={total}
        pageSize={pageSize}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
      />
    )}
  </div>
);
