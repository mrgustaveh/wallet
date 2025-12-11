import { BASE_URL, AUTH_URLS } from "./config";

export interface stacUser {
  user_id: string;
  blob: string;
  phrase_blob: string;
  created: string;
}

export interface userArgs extends Partial<stacUser> {
  sessionId: string;
}

export const createUser = async (args: userArgs): Promise<stacUser> => {
  const URL = BASE_URL + AUTH_URLS.user;

  const res = await fetch(URL, {
    method: "POST",
    body: JSON.stringify({
      blob: args.blob,
      phrase_blob: args.phrase_blob,
    }),
    headers: {
      "Content-Type": "application/json",
      Authorization: args.sessionId,
    },
  });

  const data: stacUser = await res.json();
  return data;
};

export const getUser = async (args: userArgs): Promise<stacUser> => {
  const URL = BASE_URL + AUTH_URLS.user;

  const res = await fetch(URL, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: args.sessionId,
    },
  });

  const data: stacUser[] = await res.json();
  return data[0];
};

export const updatetUser = async (args: userArgs): Promise<stacUser> => {
  const URL = BASE_URL + AUTH_URLS.user + `${args?.user_id}/`;

  const res = await fetch(URL, {
    method: "PATCH",
    body: JSON.stringify(args),
    headers: {
      "Content-Type": "application/json",
      Authorization: args.sessionId,
    },
  });

  const data: stacUser = await res.json();
  return data;
};

export const deletetUser = async (
  args: userArgs
): Promise<{ status: number }> => {
  const URL = BASE_URL + AUTH_URLS.user + `${args?.user_id}/`;

  const res = await fetch(URL, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      Authorization: args.sessionId,
    },
  });

  return { status: res.status };
};
