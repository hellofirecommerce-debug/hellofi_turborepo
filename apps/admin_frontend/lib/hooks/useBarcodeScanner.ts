"use client";
import { useEffect, useRef } from "react";

// A USB barcode scanner is a keyboard: it types the code very fast and presses
// Enter. This reads a scan wherever the cursor is, and keeps it from typing
// into a field or pressing the focused button with that Enter.
const MAX_KEY_GAP_MS = 100;
const MAX_AVERAGE_GAP_MS = 50; // nobody types this fast
const MIN_CODE_LENGTH = 6;

type Field = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

const isField = (el: Element | null): el is Field =>
  el instanceof HTMLInputElement ||
  el instanceof HTMLTextAreaElement ||
  el instanceof HTMLSelectElement;

/** put a field back to what it held before the scan (also tells React) */
function restoreField(field: Field, value: string) {
  const prototype = Object.getPrototypeOf(field);
  Object.getOwnPropertyDescriptor(prototype, "value")?.set?.call(field, value);
  const event = field instanceof HTMLSelectElement ? "change" : "input";
  field.dispatchEvent(new Event(event, { bubbles: true }));
}

/**
 * Calls `onScan` for every barcode scanned on the page. An empty field inside
 * `[data-own-scan]` takes the scan itself.
 */
export function useBarcodeScanner(handlers: {
  /** first key of a possible scan, before it changes any field */
  onStart: () => void;
  onScan: (code: string) => void;
}) {
  const handlersRef = useRef(handlers);
  useEffect(() => {
    handlersRef.current = handlers;
  });

  useEffect(() => {
    let code = "";
    let startedAt = 0;
    let lastKeyAt = 0;
    let scannedAt = -Infinity;
    let field: Field | null = null;
    let fieldValue = "";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.altKey || e.metaKey) {
        code = "";
        return;
      }

      if (e.key === "Enter") {
        const isScan =
          code.length >= MIN_CODE_LENGTH &&
          e.timeStamp - lastKeyAt <= MAX_KEY_GAP_MS &&
          (lastKeyAt - startedAt) / (code.length - 1) <= MAX_AVERAGE_GAP_MS;
        const scanned = code;
        code = "";

        if (!isScan) {
          // some scanners send a second Enter
          if (e.timeStamp - scannedAt <= MAX_KEY_GAP_MS) {
            e.preventDefault();
            e.stopPropagation();
          }
          return;
        }

        scannedAt = e.timeStamp;
        e.preventDefault(); // don't press the focused button or submit a form
        if (field && !fieldValue && field.closest("[data-own-scan]")) return;
        e.stopPropagation();
        if (field) restoreField(field, fieldValue);
        // after React has applied the restored field
        setTimeout(() => handlersRef.current.onScan(scanned));
        return;
      }

      if (e.key.length !== 1) return; // Shift etc.
      if (!code || e.timeStamp - lastKeyAt > MAX_KEY_GAP_MS) {
        code = "";
        startedAt = e.timeStamp;
        field = isField(document.activeElement) ? document.activeElement : null;
        fieldValue = field?.value ?? "";
        handlersRef.current.onStart();
      }
      code += e.key;
      lastKeyAt = e.timeStamp;
    };

    // capture: runs before the fields' own key handlers
    document.addEventListener("keydown", onKeyDown, true);
    return () => document.removeEventListener("keydown", onKeyDown, true);
  }, []);
}
