import { useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { SupportedTokens } from "@rhino.fi/sdk";
import { useSession } from "@clerk/clerk-expo";
import { rhinoSdk } from "@/helpers/bridge/config";
import { stacAccount } from "@/helpers/stacapi/account";
import {
  createTransaction,
  getTransactions,
  retriveTransaction,
} from "@/helpers/stacapi/transactions";
import { storage } from "@/utils/storage";
import { getTokenBalance, TOKENS } from "@/helpers/transactions";

const getUsdTokenPrice = async ({
  token = SupportedTokens.USDC,
}: {
  token?: string;
}): Promise<number> => {
  const prices = await rhinoSdk.api.usdPrices.getTokenPrice(token);
  return prices?.price ?? 0;
};

export const useTransactions = (args: {
  token?: string;
  transactionId?: string;
  tokenaddress?: string;
  owneraddress?: string;
}) => {
  const { session, isLoaded, isSignedIn } = useSession();
  const EXCHANGE_RATE_USD = 127;
  const accaddress = storage.getString("accaddress");

  const tokenBalanceQuery = useQuery({
    queryKey: ["token-balance", accaddress],
    enabled: isLoaded && isSignedIn,
    queryFn: () =>
      getTokenBalance({
        tokenaddress: args.tokenaddress ?? TOKENS.STRK_SEPOLIA,
        recipient: args?.owneraddress ?? accaddress,
      }),
  });

  const tokenPriceQuery = useQuery({
    queryKey: ["token-price"],
    queryFn: () => getUsdTokenPrice({ token: args?.token }),
  });

  const createTransactionMutation = useMutation({
    mutationFn: createTransaction,
  });

  const transactionsQuery = useQuery({
    queryKey: ["get-transactions"],
    enabled: isLoaded && isSignedIn,
    queryFn: () => getTransactions({ sessionId: session?.id! }),
  });

  const retreievTransactionQuery = useQuery({
    queryKey: ["retrieve-transactions", args.transactionId],
    enabled: isLoaded && isSignedIn,
    queryFn: () =>
      retriveTransaction({
        sessionId: session?.id!,
        tx_id: args.transactionId,
      }),
  });

  const sent_transactions = useMemo(() => {
    return !transactionsQuery?.isPending && transactionsQuery?.data
      ? transactionsQuery?.data?.filter((trxn) => {
          const sender: stacAccount = trxn?.sender as stacAccount;
          return sender?.address == accaddress;
        })
      : [];
  }, [transactionsQuery?.data, transactionsQuery?.isPending]);

  const received_transactions = useMemo(() => {
    return !transactionsQuery?.isPending && transactionsQuery?.data
      ? transactionsQuery?.data?.filter((trxn) => {
          const receipient: stacAccount = trxn?.receipient as stacAccount;
          return receipient?.address == accaddress;
        })
      : [];
  }, [transactionsQuery?.data, transactionsQuery?.isPending]);

  return {
    EXCHANGE_RATE_USD,
    tokenBalanceQuery,
    tokenPriceQuery,
    sent_transactions,
    received_transactions,
    transactionsQuery,
    retreievTransactionQuery,
    createTransactionMutation,
  };
};
