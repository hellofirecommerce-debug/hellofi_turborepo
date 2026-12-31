"use client";
import { useCallback, useEffect, useSyncExternalStore } from "react";
import client from "../apollo/client";
import { ADMIN_LAST_EDITS } from "../graphql/queries/lastEdit.queries";
import { onRecordSaved } from "./events";

/** same names as ENTITY_MODULE in the backend (lastEdit.entities.ts) */
export type LastEditEntity =
  | "INVENTORY"
  | "INVOICE"
  | "INVOICE_SETTINGS"
  | "SELLING_PRODUCT"
  | "SELLING_ORDER"
  | "BUYING_PRODUCT"
  | "BUYING_ORDER"
  | "QUOTE_REQUEST"
  | "BRAND"
  | "CATEGORY"
  | "SERIES"
  | "BANNER"
  | "VIDEO_REVIEW"
  | "BLOG"
  | "BLOG_CATEGORY"
  | "SEO_TEMPLATE"
  | "SEO_PAGE"
  | "ASSESSMENT"
  | "ASSESSMENT_STEP"
  | "CONDITION"
  | "OPTION"
  | "PRICING_RULE"
  | "OPTION_SCORE"
  | "STAFF";

export interface LastEdit {
  entityId: string;
  editedByName: string;
  editedByUser: string | null;
  editedAt: string;
}

const BATCH = 200;

// All cells of a table ask at the same moment → they are sent as one request.
const values = new Map<string, LastEdit | null>();
const waiting = new Map<LastEditEntity, Set<string>>();
const mounted = new Map<
  string,
  { entity: LastEditEntity; id: string; listeners: Set<() => void> }
>();
let timer: ReturnType<typeof setTimeout> | null = null;

const keyOf = (entity: LastEditEntity, id: string) => `${entity}:${id}`;

const load = async (entity: LastEditEntity, ids: string[]) => {
  try {
    const { data } = await client.query<{ adminLastEdits: LastEdit[] }>({
      query: ADMIN_LAST_EDITS,
      variables: { entity, ids },
      fetchPolicy: "no-cache",
    });
    if (!data?.adminLastEdits) return;
    const found = new Map(data.adminLastEdits.map((e) => [e.entityId, e]));
    for (const id of ids) {
      const key = keyOf(entity, id);
      values.set(key, found.get(id) ?? null);
      mounted.get(key)?.listeners.forEach((l) => l());
    }
  } catch {
    // the page works without it; the cells show "—"
  }
};

const ask = (entity: LastEditEntity, id: string) => {
  if (!waiting.has(entity)) waiting.set(entity, new Set());
  waiting.get(entity)!.add(id);
  timer ??= setTimeout(() => {
    timer = null;
    const jobs = [...waiting];
    waiting.clear();
    for (const [name, set] of jobs) {
      const ids = [...set];
      for (let i = 0; i < ids.length; i += BATCH)
        void load(name, ids.slice(i, i + BATCH));
    }
  }, 20);
};

onRecordSaved(() => mounted.forEach((m) => ask(m.entity, m.id)));

export function useLastEdit(
  entity: LastEditEntity,
  id?: string | null,
): LastEdit | null {
  const key = id ? keyOf(entity, id) : "";

  const subscribe = useCallback(
    (listener: () => void) => {
      if (!id) return () => {};
      if (!mounted.has(key))
        mounted.set(key, { entity, id, listeners: new Set() });
      mounted.get(key)!.listeners.add(listener);
      return () => {
        const entry = mounted.get(key);
        entry?.listeners.delete(listener);
        if (entry?.listeners.size === 0) mounted.delete(key);
      };
    },
    [entity, id, key],
  );

  useEffect(() => {
    if (id) ask(entity, id);
  }, [entity, id]);

  return useSyncExternalStore(
    subscribe,
    () => values.get(key) ?? null,
    () => null,
  );
}
