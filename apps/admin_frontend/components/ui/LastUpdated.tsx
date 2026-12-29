"use client";
import React from "react";
import { TableCell } from "../table/TableCell";
import { LastEditEntity, useLastEdit } from "../../lib/lastEdit/useLastEdit";

interface Props {
  entity: LastEditEntity;
  id?: string | null;
}

const formatWhen = (value: string) =>
  new Date(value).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

/** table column: which account updated the record last, and when */
export const LastUpdatedCell: React.FC<
  Props & {
    /** shown when no account is saved yet (records from before this feature) */
    fallback?: React.ReactNode;
  }
> = ({ entity, id, fallback = "—" }) => {
  const edit = useLastEdit(entity, id);
  return (
    <TableCell className="min-w-[180px] whitespace-nowrap">
      {edit ? (
        <div title={edit.editedByUser ?? undefined}>
          <p className="font-medium text-gray-800">{edit.editedByName}</p>
          <p className="text-xs text-gray-500">{formatWhen(edit.editedAt)}</p>
        </div>
      ) : (
        <span className="text-gray-500">{fallback}</span>
      )}
    </TableCell>
  );
};

/** one line for edit pages, cards and lists; empty when nothing is saved yet */
export const LastUpdatedText: React.FC<Props & { className?: string }> = ({
  entity,
  id,
  className = "",
}) => {
  const edit = useLastEdit(entity, id);
  if (!edit) return null;
  return (
    <p
      className={`text-xs text-gray-500 ${className}`}
      title={edit.editedByUser ?? undefined}
    >
      Last updated by{" "}
      <span className="font-medium text-gray-700">{edit.editedByName}</span> ·{" "}
      {formatWhen(edit.editedAt)}
    </p>
  );
};
