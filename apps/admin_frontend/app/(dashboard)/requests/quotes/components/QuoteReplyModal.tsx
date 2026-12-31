"use client";
import React, { useEffect, useState } from "react";
import { useMutation } from "@apollo/client/react";
import { Button, Modal } from "@repo/ui";
import { QUOTE_REPLY_MAX, QUOTE_REPLY_MIN } from "@repo/validations";
import { toast } from "sonner";
import { SEND_QUOTE_REPLY } from "../../../../../lib/graphql/mutations/quoteRequest.mutations";
import type { QuoteRequest } from "../types";
import { MessageEditor } from "./MessageEditor";

interface Props {
  request: QuoteRequest | null;
  onClose: () => void;
  onSent: () => void;
}

export const QuoteReplyModal: React.FC<Props> = ({
  request,
  onClose,
  onSent,
}) => {
  const [message, setMessage] = useState({ html: "", length: 0 });
  const [send, { loading }] = useMutation<{ adminSendQuoteReply: boolean }>(
    SEND_QUOTE_REPLY,
  );
  const id = request?.id;

  // every request starts with an empty message
  useEffect(() => setMessage({ html: "", length: 0 }), [id]);

  const { length } = message;
  const valid = length >= QUOTE_REPLY_MIN && length <= QUOTE_REPLY_MAX;

  const submit = async () => {
    if (!id || !valid || loading) return;
    try {
      const { data } = await send({ variables: { id, message: message.html } });
      if (data?.adminSendQuoteReply) toast.success("Email is being sent");
      else
        toast.warning(
          "Reply saved, but emails are turned off on this server. Nothing was sent.",
        );
      onSent();
      onClose();
    } catch {
      // errorLink shows the message; the typed text stays
      onSent();
    }
  };

  return (
    <Modal
      isOpen={!!request}
      onClose={onClose}
      closeOnBackdrop={false}
      title="Send Email Response"
      description={request?.reqNo}
      size="xl"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button onClick={submit} disabled={!valid || loading}>
            {loading ? "Sending…" : "Send Email"}
          </Button>
        </>
      }
    >
      {request && (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-gray-500">
            Sending to:
            <span className="block break-words text-gray-900">
              <strong>{request.name}</strong> - {request.email}
            </span>
          </p>
          <MessageEditor
            key={request.id}
            placeholder={`Enter your message here (minimum ${QUOTE_REPLY_MIN} characters)...`}
            onChange={(html, text) =>
              setMessage({ html, length: text.length })
            }
          />
          <p className={`text-xs ${valid ? "text-gray-500" : "text-red-600"}`}>
            {length > QUOTE_REPLY_MAX
              ? `${length} / ${QUOTE_REPLY_MAX} characters (too long)`
              : length < QUOTE_REPLY_MIN
                ? `${length} / ${QUOTE_REPLY_MIN} characters (minimum ${QUOTE_REPLY_MIN} characters required)`
                : `${length} characters`}
          </p>
        </div>
      )}
    </Modal>
  );
};
