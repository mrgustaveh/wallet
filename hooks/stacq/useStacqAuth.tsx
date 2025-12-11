import { useQuery, useMutation } from "@tanstack/react-query";
import { useSession } from "@clerk/clerk-expo";
import {
  createUser,
  getUser,
  updatetUser,
  deletetUser,
} from "@/helpers/stacapi/users";
import {
  createAccount,
  getAccount,
  updateAccount,
  listUserAccounts,
  retrieveUserAccount,
} from "@/helpers/stacapi/account";

export const useStacqAuth = (args: { accountId?: string }) => {
  const { session, isLoaded } = useSession();

  const createUserMutation = useMutation({ mutationFn: createUser });

  const updateUserMutation = useMutation({ mutationFn: updatetUser });

  const deleteUserMutation = useMutation({ mutationFn: deletetUser });

  const createAccountMutation = useMutation({ mutationFn: createAccount });

  const getUserQuery = useQuery({
    queryKey: ["get-user", session?.id],
    enabled: isLoaded,
    queryFn: () => getUser({ sessionId: session?.id! }),
  });

  const getAccountQuery = useQuery({
    queryKey: ["get-account"],
    enabled: isLoaded && !!session,
    queryFn: () => getAccount({ sessionId: session?.id! }),
  });

  const updateAccountMutation = useMutation({ mutationFn: updateAccount });

  const listUsersAccountsQuery = useQuery({
    queryKey: ["list-users-accounts"],
    enabled: isLoaded && !!session,
    queryFn: () => listUserAccounts({ sessionId: session?.id! }),
  });

  const retrieveUserAccountQuery = useQuery({
    queryKey: ["retreieve-user-account", args.accountId],
    enabled: isLoaded && !!session,
    queryFn: () =>
      retrieveUserAccount({
        sessionId: session?.id!,
        account_id: args.accountId,
      }),
  });

  return {
    createUserMutation,
    getUserQuery,
    updateUserMutation,
    deleteUserMutation,
    createAccountMutation,
    getAccountQuery,
    updateAccountMutation,
    listUsersAccountsQuery,
    retrieveUserAccountQuery,
  };
};
