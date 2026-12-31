"use client";
import React from "react";
import { Eye, History, Inbox, Mail } from "lucide-react";
import { Badge } from "@repo/ui";
import { Table } from "../../../../../components/table/Table";
import { TableScroll } from "../../../../../components/table/TableScroll";
import { TableHeader } from "../../../../../components/table/TableHeader";
import { TableBody } from "../../../../../components/table/TableBody";
import { TableRow } from "../../../../../components/table/TableRow";
import { TableCell } from "../../../../../components/table/TableCell";
import { Pagination } from "../../../../../components/table/Pagination";
import { SkeletonRow } from "../../../../../components/ui/SkeletonRow";
import { LastUpdatedCell } from "../../../../../components/ui/LastUpdated";
import { formatCreatedAt } from "../../../../../lib/orders/format";
import type { QuoteRequest, QuoteStatus } from "../types";
import { REPLY_STATUS, STATUS, STATUS_KEYS } from "../helpers";

export type QuotePopup = "reply" | "customer" | "device" | "history";

interface Props {
  data: QuoteRequest[];
  total: number;
  currentPage: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onOpen: (popup: QuotePopup, request: QuoteRequest) => void;
  onStatus: (request: QuoteRequest, status: QuoteStatus) => void;
  /** request whose status is being saved */
  savingId: string | null;
  canEdit: boolean;
  loading?: boolean;
}

const IconButton: React.FC<{
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}> = ({ label, onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={label}
    title={label}
    className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 p-1.5 text-xs font-medium text-gray-500 hover:border-[rgb(33,76,123)] hover:bg-blue-50 hover:text-[rgb(33,76,123)]"
  >
    {children}
  </button>
);

export const QuoteTable: React.FC<Props> = ({
  data,
  total,
  currentPage,
  pageSize,
  onPageChange,
  onPageSizeChange,
  onOpen,
  onStatus,
  savingId,
  canEdit,
  loading,
}) => {
  const headers = [
    "Sl No.",
    "Request No.",
    "Customer Name",
    "Product Name",
    ...(canEdit ? ["Send Mail"] : []),
    "Customer Details",
    "Device Details",
    "Email History",
    "Email Status",
    "Status",
    "Order Fulfilled",
    "Created At",
    "Last Updated",
    ...(canEdit ? ["Actions"] : []),
  ];

  // outside the wide table, so the message is always in the middle of the screen
  if (!loading && data.length === 0)
    return (
      <div className="flex flex-col items-center gap-2 px-4 py-16 text-center">
        <span className="mb-1 rounded-full bg-gray-100 p-3 text-gray-400">
          <Inbox size={24} />
        </span>
        <p className="text-sm font-semibold text-gray-800">
          No quote requests found
        </p>
        <p className="text-sm text-gray-500">
          Change the date or the search above to see other requests.
        </p>
      </div>
    );

  return (
    <div>
      <TableScroll resetKey={currentPage}>
        <div className="min-w-[2000px]">
          <Table>
            <TableHeader>
              {headers.map((h) => (
                <TableCell key={h} isHeader className="whitespace-nowrap">
                  {h}
                </TableCell>
              ))}
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: pageSize }, (_, i) => (
                  <SkeletonRow key={i} colSpan={headers.length} />
                ))
              ) : (
                data.map((r, i) => {
                  const last = r.replies[0];
                  const fulfilled = r.status === "COMPLETED";
                  return (
                    <TableRow key={r.id}>
                      <TableCell>
                        {(currentPage - 1) * pageSize + i + 1}
                      </TableCell>
                      <TableCell className="whitespace-nowrap font-mono text-xs">
                        {r.reqNo}
                      </TableCell>
                      <TableCell className="min-w-[160px]">{r.name}</TableCell>
                      <TableCell className="min-w-[220px] font-medium text-gray-800">
                        {r.productName}
                      </TableCell>
                      {canEdit && (
                        <TableCell>
                          <IconButton
                            label={`Send mail for ${r.reqNo}`}
                            onClick={() => onOpen("reply", r)}
                          >
                            <Mail size={15} />
                          </IconButton>
                        </TableCell>
                      )}
                      <TableCell>
                        <IconButton
                          label={`Customer of ${r.reqNo}`}
                          onClick={() => onOpen("customer", r)}
                        >
                          <Eye size={15} />
                        </IconButton>
                      </TableCell>
                      <TableCell>
                        <IconButton
                          label={`Device of ${r.reqNo}`}
                          onClick={() => onOpen("device", r)}
                        >
                          <Eye size={15} />
                        </IconButton>
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        {last ? (
                          <IconButton
                            label={`Emails of ${r.reqNo}`}
                            onClick={() => onOpen("history", r)}
                          >
                            <History size={15} />
                            {r.replies.length}{" "}
                            {r.replies.length === 1 ? "email" : "emails"}
                          </IconButton>
                        ) : (
                          <span className="text-gray-400">No emails</span>
                        )}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        {last ? (
                          <Badge
                            variant={REPLY_STATUS[last.status].badge}
                            size="sm"
                          >
                            {REPLY_STATUS[last.status].label}
                          </Badge>
                        ) : (
                          "Not Sent"
                        )}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        <Badge variant={STATUS[r.status].badge} size="sm">
                          {STATUS[r.status].label}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={fulfilled ? "success" : "warning"}
                          size="sm"
                        >
                          {fulfilled ? "Yes" : "No"}
                        </Badge>
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        {formatCreatedAt(r.createdAt)}
                      </TableCell>
                      <LastUpdatedCell entity="QUOTE_REQUEST" id={r.id} />
                      {canEdit && (
                        <TableCell>
                          <select
                            title={`Change status of ${r.reqNo}`}
                            value={r.status}
                            disabled={savingId === r.id}
                            onChange={(e) =>
                              onStatus(r, e.target.value as QuoteStatus)
                            }
                            className="h-9 rounded-lg border border-gray-200 bg-white px-2 text-sm text-gray-900 focus:border-[rgb(33,76,123)] focus:outline-none disabled:opacity-50"
                          >
                            {STATUS_KEYS.map((s) => (
                              <option key={s} value={s}>
                                {STATUS[s].label}
                              </option>
                            ))}
                          </select>
                        </TableCell>
                      )}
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
};
