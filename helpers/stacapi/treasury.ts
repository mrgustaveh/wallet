import { BASE_URL, TREASURY_URLS } from "./config";
import { stacAccount } from "./account";

export interface Member {
  id: string;
  account: stacAccount;
  assigned_number: number;
  joined: string;
}

export interface Contribution {
  id: string;
  member: Member;
  amount: number;
  amount_kes: number;
  transaction_hash: string;
  created: string;
}

export interface Distribution {
  id: string;
  receipient: Member;
  amount: number;
  amount_kes: number;
  transaction_hash: string;
  created: string;
}

export interface Treasury {
  treasury_id: string;
  treasurer: stacAccount;
  members: Member[];
  contributions: Contribution[];
  distributions: Distribution[];
  treasury_name: string;
  treasury_address: string;
  minimum_contribution: number;
  monthlycontrib_day: number;
  created: string;
}

interface functionArgs {
  sessionId: string;
}

interface createTreasuryArgs extends functionArgs {
  treasury_name: string;
  treasury_address: string;
  minimum_contribution: number;
  monthlycontrib_day: number;
}

interface createMemberArgs extends functionArgs {
  treasury: string;
  account: string;
  assigned_number: number;
}

interface createContributionArgs extends functionArgs {
  treasury: string;
  member: string; // member-id
  amount: number; // float
  amount_kes: number; // integer
  transaction_hash: string;
}

interface createDistributionArgs extends functionArgs {
  treasury: string;
  receipient: string; // member-id
  amount: number; // float
  amount_kes: number; // integer
  transaction_hash: string;
}

export const getTreasuries = async (
  args: Partial<createTreasuryArgs>
): Promise<Treasury[]> => {
  const URL = BASE_URL + TREASURY_URLS.treasury;

  const res = await fetch(URL, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: args.sessionId!,
    },
  });

  const data: Treasury[] = await res.json();
  return data;
};

export const createTreasury = async (
  args: createTreasuryArgs
): Promise<Partial<Treasury>> => {
  const URL = BASE_URL + TREASURY_URLS.treasury;

  const res = await fetch(URL, {
    method: "POST",
    body: JSON.stringify(args),
    headers: {
      "Content-Type": "application/json",
      Authorization: args.sessionId,
    },
  });

  const data: Partial<Treasury> = await res.json();
  return data;
};

export const updateTreasury = async (
  args: Partial<createTreasuryArgs>
): Promise<Partial<Treasury>> => {
  const URL = BASE_URL + TREASURY_URLS.treasury;

  const res = await fetch(URL, {
    method: "PATCH",
    body: JSON.stringify(args),
    headers: {
      "Content-Type": "application/json",
      Authorization: args.sessionId!,
    },
  });

  const data: Partial<Treasury> = await res.json();
  return data;
};

export const createTreasuryMember = async (
  args: createMemberArgs
): Promise<Partial<Member>> => {
  const URL = BASE_URL + TREASURY_URLS.members;

  const res = await fetch(URL, {
    method: "POST",
    body: JSON.stringify(args),
    headers: {
      "Content-Type": "application/json",
      Authorization: args.sessionId,
    },
  });

  const data: Partial<Member> = await res.json();
  return data;
};

export const deleteTreasuryMember = async (args: {
  sessionId: string;
  memberId: string;
}): Promise<void> => {
  const URL = BASE_URL + TREASURY_URLS.members + `${args.memberId}/`;

  await fetch(URL, {
    method: "DELETE",
    body: JSON.stringify(args),
    headers: {
      "Content-Type": "application/json",
      Authorization: args.sessionId,
    },
  });
};

export const createTreasuryContribution = async (
  args: createContributionArgs
): Promise<Partial<Contribution>> => {
  const URL = BASE_URL + TREASURY_URLS.contributions;

  const res = await fetch(URL, {
    method: "POST",
    body: JSON.stringify(args),
    headers: {
      "Content-Type": "application/json",
      Authorization: args.sessionId,
    },
  });

  const data: Partial<Contribution> = await res.json();
  return data;
};

export const createTreasuryDistribution = async (
  args: createDistributionArgs
): Promise<Partial<Distribution>> => {
  const URL = BASE_URL + TREASURY_URLS.distribute;

  const res = await fetch(URL, {
    method: "POST",
    body: JSON.stringify(args),
    headers: {
      "Content-Type": "application/json",
      Authorization: args.sessionId,
    },
  });

  const data: Partial<Distribution> = await res.json();
  return data;
};
