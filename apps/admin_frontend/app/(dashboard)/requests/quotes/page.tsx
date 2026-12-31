"use client";
import React, { useEffect, useState } from "react";
import { useMutation, useQuery } from "@apollo/client/react";
import { toast } from "sonner";
import { PageHeader } from "../../../../components/ui/PageHeader";
import { canManage } from "../../../../lib/access";
import { useCurrentAdmin } from "../../../../lib/hooks/useAdminAuth";
import { UPDATE_QUOTE_REQUEST_STATUS } from "../../../../lib/graphql/mutations/quoteRequest.mutations";
import { GET_ADMIN_QUOTE_REQUESTS } from "../../../../lib/graphql/queries/quoteRequest.queries";
import { QuoteFilterBar } from "./components/QuoteFilterBar";
import {
  QuoteCustomerModal,
  QuoteDeviceModal,
  QuoteHistoryModal,
} from "./components/QuoteInfoModals";
import { QuoteReplyModal } from "./components/QuoteReplyModal";
import { QuoteTable, type QuotePopup } from "./components/QuoteTable";
import { STATUS, buildFilter } from "./helpers";
import {
  DEFAULT_QUOTE_FILTER,
  type QuoteFilterState,
  type QuoteRequest,
  type QuoteStatus,
} from "./types";

export default function QuoteRequestsPage() {
  const canEdit = canManage(useCurrentAdmin(), "QUOTE_REQUESTS");
  const [filter, setFilter] = useState(DEFAULT_QUOTE_FILTER);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [popup, setPopup] = useState<{
    name: QuotePopup;
    request: QuoteRequest;
  } | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);

  const { data, previousData, error, refetch, startPolling, stopPolling } =
    useQuery<{
      adminQuoteRequests: { requests: QuoteRequest[]; total: number };
    }>(GET_ADMIN_QUOTE_REQUESTS, {
      variables: { filter: buildFilter(filter, page, pageSize) },
      fetchPolicy: "cache-and-network",
    });
  const [updateStatus] = useMutation(UPDATE_QUOTE_REQUEST_STATUS);

  // the old rows stay while the next page loads
  const result = (data ?? previousData)?.adminQuoteRequests;

  // a mail is in the queue → look again until it is sent
  const sending = !!result?.requests.some(
    (r) => r.replies[0]?.status === "SENDING",
  );
  useEffect(() => {
    if (!sending) return;
    startPolling(5000);
    return stopPolling;
  }, [sending, startPolling, stopPolling]);

  const changeFilter = (patch: Partial<QuoteFilterState>) => {
    setFilter((prev) => ({ ...prev, ...patch }));
    setPage(1);
  };

  const changeStatus = async (request: QuoteRequest, status: QuoteStatus) => {
    setSavingId(request.id);
    try {
      await updateStatus({ variables: { id: request.id, status } });
      await refetch();
      toast.success(`${request.reqNo}: ${STATUS[status].label}`);
    } catch {
      // errorLink shows the message
    } finally {
      setSavingId(null);
    }
  };

  // always the newest version of the opened request
  const requestFor = (name: QuotePopup) =>
    popup?.name === name
      ? (result?.requests.find((r) => r.id === popup.request.id) ??
        popup.request)
      : null;
  const onClose = () => setPopup(null);

  return (
    <div>
      <PageHeader
        title="Quote Requests"
        breadcrumbs={[{ label: "Requests" }, { label: "Quote Requests" }]}
      />

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-gray-100 p-4">
          <QuoteFilterBar
            value={filter}
            onChange={changeFilter}
            onClear={() => {
              setFilter(DEFAULT_QUOTE_FILTER);
              setPage(1);
            }}
          />
          {error && <p className="text-sm text-red-600">{error.message}</p>}
        </div>

        <QuoteTable
          data={result?.requests ?? []}
          total={result?.total ?? 0}
          currentPage={page}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setPage(1);
          }}
          onOpen={(name, request) => setPopup({ name, request })}
          onStatus={changeStatus}
          savingId={savingId}
          canEdit={canEdit}
          loading={!result && !error}
        />
      </div>

      <QuoteReplyModal
        request={requestFor("reply")}
        onClose={onClose}
        onSent={() => refetch()}
      />
      <QuoteCustomerModal request={requestFor("customer")} onClose={onClose} />
      <QuoteDeviceModal request={requestFor("device")} onClose={onClose} />
      <QuoteHistoryModal request={requestFor("history")} onClose={onClose} />
    </div>
  );
}
