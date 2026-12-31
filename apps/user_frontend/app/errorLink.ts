import { ApolloLink } from "@apollo/client";
import { map } from "rxjs";
import { toast } from "sonner";

// Operations whose component shows its OWN message for errors — the global red
// toast would be a duplicate (e.g. "already in your cart" shown twice).
const SILENT_OPERATIONS: string[] = [
  "AddToCart",
  "UpdateCartItem",
  "RemoveCartItem",
  "SetAllCartItemsSelected",
  "DeleteAddress",
  "CreateBuyingOrder",
  "VerifyBuyingPayment",
  "CancelBuyingPayment",
  "GetCheckoutPaymentOptions",
  "GetBuyingOrderSummary",
  "CreateQuoteRequest",
];

export function createErrorLink() {
  return new ApolloLink((operation, forward) => {
    return forward(operation).pipe(
      map((response: any) => {
        const opName = operation.operationName;

        if (opName && SILENT_OPERATIONS.includes(opName)) {
          return response;
        }

        const errors = response?.errors;

        if (Array.isArray(errors) && errors.length > 0) {
          errors.forEach((err: any) => {
            const fieldErrors = err.extensions?.fieldErrors as
              | Record<string, string[]>
              | undefined;

            if (fieldErrors && Object.keys(fieldErrors).length > 0) {
              Object.values(fieldErrors).forEach((arr) => {
                arr.forEach((msg) => toast.error(msg));
              });
            } else {
              toast.error(err.message);
            }
          });
        }

        return response;
      }),
    );
  });
}
