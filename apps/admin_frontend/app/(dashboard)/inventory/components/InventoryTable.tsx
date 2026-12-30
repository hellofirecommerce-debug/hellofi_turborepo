"use client";
import React, { useState } from "react";
import { Table } from "../../../../components/table/Table";
import { TableScroll } from "../../../../components/table/TableScroll";
import { TableHeader } from "../../../../components/table/TableHeader";
import { TableBody } from "../../../../components/table/TableBody";
import { TableRow } from "../../../../components/table/TableRow";
import { TableCell } from "../../../../components/table/TableCell";
import { Pagination } from "../../../../components/table/Pagination";
import { InventoryProduct } from "../types";
import { SortableHeader, SortConfig } from "./InventorySortableHeader";
import { InventoryDetailsModal } from "./InventoryDetailsModal";
import { InventoryTableRow } from "./InventoryTableRow";
import { useHiddenPrices } from "../../../../lib/hooks/useHiddenPrices";
import { PrintLabelModal } from "./PrintLabelModal";

interface InventoryTableProps {
  data: InventoryProduct[];
  total: number;
  currentPage: number;
  pageSize: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onMarkAsSold: (product: InventoryProduct) => void;
  sortConfig?: SortConfig;
  onSort?: (field: string) => void;
  selectedIds: string[];
  onToggleSelect: (id: string) => void;
  onToggleAll: (checked: boolean) => void;
}

export const InventoryTable: React.FC<InventoryTableProps> = ({
  data,
  total,
  currentPage,
  pageSize,
  totalPages,
  onPageChange,
  onPageSizeChange,
  onEdit,
  onDelete,
  onMarkAsSold,
  sortConfig,
  onSort,
  selectedIds,
  onToggleSelect,
  onToggleAll,
}) => {
  const hidden = useHiddenPrices();
  const hiddenColumns = Object.values(hidden).filter(Boolean).length;
  const [viewProduct, setViewProduct] = useState<InventoryProduct | null>(null);
  const [labelProducts, setLabelProducts] = useState<InventoryProduct[]>([]);

  const selectedOnPage = data.filter((p) => selectedIds.includes(p.id)).length;
  const allSelected = data.length > 0 && selectedOnPage === data.length;
  const someSelected = selectedOnPage > 0 && !allSelected;

  return (
    <div>
      <TableScroll resetKey={currentPage}>
        <div className="min-w-[1980px]">
          <Table>
            <TableHeader>
              <TableCell isHeader className="min-w-[48px] w-[48px]">
                <input
                  type="checkbox"
                  title="Select all on this page"
                  checked={allSelected}
                  ref={(el) => {
                    if (el) el.indeterminate = someSelected;
                  }}
                  onChange={(e) => onToggleAll(e.target.checked)}
                  disabled={data.length === 0}
                  className="h-4 w-4 rounded border-gray-300 accent-[rgb(33,76,123)] cursor-pointer"
                />
              </TableCell>
              <TableCell isHeader className="min-w-[160px]">
                Order ID
              </TableCell>
              <TableCell isHeader className="min-w-[300px]">
                Product
              </TableCell>
              <TableCell isHeader className="min-w-[160px]">
                IMEI / Serial
              </TableCell>
              <TableCell isHeader className="min-w-[100px]">
                Brand
              </TableCell>
              <TableCell isHeader className="min-w-[140px]">
                Category
              </TableCell>
              <TableCell isHeader className="min-w-[140px]">
                Location
              </TableCell>
              {!hidden.cost && (
                <TableCell isHeader className="min-w-[130px]">
                  <SortableHeader
                    field="costPrice"
                    label="Cost Price"
                    sortConfig={sortConfig}
                    onSort={onSort}
                  />
                </TableCell>
              )}
              {!hidden.selling && (
                <TableCell isHeader className="min-w-[130px]">
                  Selling Price
                </TableCell>
              )}
              <TableCell isHeader className="min-w-[160px]">
                <SortableHeader
                  field="purchaseDate"
                  label="HelloFi Purchase Date"
                  sortConfig={sortConfig}
                  onSort={onSort}
                />
              </TableCell>
              <TableCell isHeader className="min-w-[130px]">
                <SortableHeader
                  field="sellingDate"
                  label="Selling Date"
                  sortConfig={sortConfig}
                  onSort={onSort}
                />
              </TableCell>
              <TableCell isHeader className="min-w-[150px]">
                Customer
              </TableCell>
              <TableCell isHeader className="min-w-[80px]">
                <SortableHeader
                  field="tat"
                  label="TAT"
                  sortConfig={sortConfig}
                  onSort={onSort}
                />
              </TableCell>
              {!hidden.margin && (
                <TableCell isHeader className="min-w-[130px]">
                  <SortableHeader
                    field="grossProfit"
                    label="Gross Profit"
                    sortConfig={sortConfig}
                    onSort={onSort}
                  />
                </TableCell>
              )}
              <TableCell isHeader className="min-w-[120px]">
                Status
              </TableCell>
              <TableCell isHeader className="min-w-[200px]">
                Original Bills
              </TableCell>
              <TableCell isHeader className="min-w-[180px]">
                Last Updated
              </TableCell>
              <TableCell isHeader className="min-w-[130px]">
                Action
              </TableCell>
            </TableHeader>
            <TableBody>
              {data.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={18 - hiddenColumns}
                    className="text-center py-12 text-gray-400"
                  >
                    No products found
                  </TableCell>
                </TableRow>
              ) : (
                data.map((product) => (
                  <InventoryTableRow
                    key={product.id}
                    product={product}
                    hidden={hidden}
                    selected={selectedIds.includes(product.id)}
                    onToggleSelect={onToggleSelect}
                    onView={setViewProduct}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onMarkAsSold={onMarkAsSold}
                    onPrintLabel={(product) => setLabelProducts([product])}
                  />
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </TableScroll>

      <Pagination
        currentPage={currentPage}
        totalItems={total}
        pageSize={pageSize}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
      />

      <InventoryDetailsModal
        product={viewProduct}
        onClose={() => setViewProduct(null)}
      />

      <PrintLabelModal
        products={labelProducts}
        onClose={() => setLabelProducts([])}
      />
    </div>
  );
};
