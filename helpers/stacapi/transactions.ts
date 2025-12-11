import { stacAccount } from "./account";
import { BASE_URL, TRANSACTION_URLS } from "./config";

export type transactionType = {
  tx_id: string;
  amount: number;
  amountkes: number;
  exchangerate: number;
  tokenprice: number;
  sender: stacAccount | string;
  receipient: stacAccount | string;
  transaction_hash: string;
  created: string;
};

interface functionArgs extends Partial<transactionType> {
  sessionId: string;
}

export const createTransaction = async (
  args: functionArgs
): Promise<transactionType> => {
  const URL = BASE_URL + TRANSACTION_URLS.transactions;

  const res = await fetch(URL, {
    method: "POST",
    body: JSON.stringify(args),
    headers: {
      "Content-Type": "application/json",
      Authorization: args.sessionId,
    },
  });

  const data: transactionType = await res.json();
  return data;
};

export const getTransactions = async (
  args: functionArgs
): Promise<transactionType[]> => {
  const URL = BASE_URL + TRANSACTION_URLS.transactions;

  const res = await fetch(URL, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: args.sessionId,
    },
  });

  const data: transactionType[] = await res.json();
  return data;
};

export const retriveTransaction = async (
  args: functionArgs
): Promise<transactionType> => {
  const URL = BASE_URL + TRANSACTION_URLS.transactions + `${args.tx_id}/`;

  const res = await fetch(URL, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: args.sessionId,
    },
  });

  const data: transactionType = await res.json();
  return data;
};
