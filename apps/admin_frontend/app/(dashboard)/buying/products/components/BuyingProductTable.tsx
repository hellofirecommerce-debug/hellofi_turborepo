"use client";
import React, { useState } from "react";
import { Pencil, Trash2, Layers } from "lucide-react";
import { Button, Badge } from "@repo/ui";
import { Table } from "../../../../../components/table/Table";
import { TableScroll } from "../../../../../components/table/TableScroll";
import { TableHeader } from "../../../../../components/table/TableHeader";
import { TableBody } from "../../../../../components/table/TableBody";
import { TableRow } from "../../../../../components/table/TableRow";
import { TableCell } from "../../../../../components/table/TableCell";
import { Pagination } from "../../../../../components/table/Pagination";
import { BuyingProduct } from "../types";
import { VariantDetailsModal } from "./VariantDetailsModal";
import { LastUpdatedCell } from "../../../../../components/ui/LastUpdated";

interface Props {
  data: BuyingProduct[];
  total: number;
  currentPage: number;
  pageSize: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

export const BuyingProductTable: React.FC<Props> = ({
  data,
  total,
  currentPage,
  pageSize,
  totalPages,
  onPageChange,
  onPageSizeChange,
  onEdit,
  onDelete,
}) => {
  const [viewProduct, setViewProduct] = useState<BuyingProduct | null>(null);

  return (
    <div>
      <TableScroll resetKey={currentPage}>
        <div className="min-w-[1080px]">
          <Table>
            <TableHeader>
              <TableCell isHeader>Product Name</TableCell>
              <TableCell isHeader>Brand</TableCell>
              <TableCell isHeader>Category</TableCell>
              <TableCell isHeader>Variants</TableCell>
              <TableCell isHeader>Trending</TableCell>
              <TableCell isHeader>Created At</TableCell>
              <TableCell isHeader>Last Updated</TableCell>
              <TableCell isHeader>Action</TableCell>
            </TableHeader>
            <TableBody>
              {data.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    className="text-center py-12 text-gray-400"
                  >
                    No products found
                  </TableCell>
                </TableRow>
              ) : (
                data.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell className="font-medium text-gray-800">
                      <div>
                        <p>{product.productName}</p>
                        <p className="text-xs text-gray-400 font-mono">
                          {product.slug}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className="text-gray-600">
                      {product.brand?.name ?? product.manualBrand ?? "—"}
                    </TableCell>
                    <TableCell className="text-gray-600">
                      {product.category?.name ?? "—"}
                    </TableCell>
                    <TableCell>
                      <button
                        onClick={() => setViewProduct(product)}
                        className="flex items-center gap-1.5 text-xs text-[rgb(33,76,123)] hover:opacity-70"
                      >
                        <Layers size={13} />
                        {product.variants.length} variants
                      </button>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={product.isTrending ? "info" : "default"}
                        size="sm"
                      >
                        {product.isTrending ? "Trending" : "Normal"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-gray-500 text-sm">
                      {new Date(product.createdAt).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </TableCell>
                    <LastUpdatedCell entity="BUYING_PRODUCT" id={product.id} />
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => onEdit(product.id)}
                          className="h-8 w-8 border border-gray-200 text-gray-500 hover:border-[rgb(33,76,123)] hover:text-[rgb(33,76,123)] hover:bg-blue-50"
                        >
                          <Pencil size={14} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => onDelete(product.id)}
                          className="h-8 w-8 border border-gray-200 text-gray-500 hover:border-red-300 hover:text-red-500 hover:bg-red-50"
                        >
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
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
      <VariantDetailsModal
        product={viewProduct}
        onClose={() => setViewProduct(null)}
      />
    </div>
  );
};
