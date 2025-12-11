import { BASE_URL, AUTH_URLS } from "./config";

export interface stacAccount {
  account_id: string;
  username: string | null;
  display_pic: string | null;
  display_emoji: string | null;
  address: string | null;
  notification_id: string | null;
}

export interface accountArgs extends Partial<stacAccount> {
  sessionId: string;
}

export const createAccount = async (
  args: accountArgs
): Promise<stacAccount> => {
  const URL = BASE_URL + AUTH_URLS.account;

  const res = await fetch(URL, {
    method: "POST",
    body: JSON.stringify(args),
    headers: {
      "Content-Type": "application/json",
      Authorization: args.sessionId,
    },
  });

  const data: stacAccount = await res.json();
  return data;
};

export const getAccount = async (args: accountArgs): Promise<stacAccount> => {
  const URL = BASE_URL + AUTH_URLS.account;

  const res = await fetch(URL, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: args.sessionId,
    },
  });

  const data: stacAccount[] = await res?.json();
  return data[0];
};

export const updateAccount = async (
  args: accountArgs
): Promise<stacAccount> => {
  const URL = BASE_URL + AUTH_URLS.account + `${args?.account_id}/`;

  const res = await fetch(URL, {
    method: "PATCH",
    body: JSON.stringify(args),
    headers: {
      "Content-Type": "application/json",
      Authorization: args.sessionId,
    },
  });

  const data: stacAccount = await res.json();
  return data;
};

export const listUserAccounts = async (
  args: accountArgs
): Promise<stacAccount[]> => {
  const URL = BASE_URL + AUTH_URLS.accounts;

  const res = await fetch(URL, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: args.sessionId,
    },
  });

  const data: stacAccount[] = await res?.json();
  return data;
};

export const retrieveUserAccount = async (
  args: accountArgs
): Promise<stacAccount> => {
  const URL = BASE_URL + AUTH_URLS.accounts + `${args.account_id}/`;

  const res = await fetch(URL, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: args.sessionId,
    },
  });

  const data: stacAccount = await res?.json();
  return data;
};
