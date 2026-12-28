import React from "react";

export const InfoRow: React.FC<{ label: string; children?: React.ReactNode }> = ({
  label,
  children,
}) => (
  <div className="grid grid-cols-[150px_minmax(0,1fr)] gap-3 border-b border-gray-100 py-2.5 text-sm last:border-b-0 sm:grid-cols-[190px_minmax(0,1fr)]">
    <span className="font-medium text-gray-700">{label}</span>
    <span className="break-words text-gray-900">{children || "—"}</span>
  </div>
);
