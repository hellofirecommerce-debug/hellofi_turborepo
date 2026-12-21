"use client";
import { useRouter } from "next/navigation";
import { useApolloClient, useMutation } from "@apollo/client/react";
import { USER_LOGOUT } from "../../../../lib/graphql/mutations/profile.mutations";

export function useLogout() {
  const router = useRouter();
  const client = useApolloClient();
  const [logout, { loading }] = useMutation<{
    userLogout: { success: boolean } | null;
  }>(USER_LOGOUT);

  return {
    loggingOut: loading,
    logout: async () => {
      const { data } = await logout();
      if (!data?.userLogout?.success) return; // the error toast is already shown
      router.push("/");
      // forget this customer's orders and addresses, and update the header
      await client.resetStore();
    },
  };
}
