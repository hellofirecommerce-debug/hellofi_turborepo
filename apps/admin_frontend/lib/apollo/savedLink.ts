import { ApolloLink } from "@apollo/client";
import { tap } from "rxjs";
import { notifyRecordSaved } from "../lastEdit/events";

/** after every save, the "Last Updated" columns on screen are read again */
export const savedLink = new ApolloLink((operation, forward) =>
  String(operation.operationType) === "mutation"
    ? forward(operation).pipe(tap(() => notifyRecordSaved()))
    : forward(operation),
);
