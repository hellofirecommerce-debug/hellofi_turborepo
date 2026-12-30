"use client";

import { hiddenInventoryPrices } from "@repo/validations";
import { useCurrentAdmin } from "./useAdminAuth";

/**
 * Inventory prices hidden from the logged-in staff user. Only decides what the
 * page draws: the server already leaves these values out of its answers.
 */
export const useHiddenPrices = () => hiddenInventoryPrices(useCurrentAdmin());
