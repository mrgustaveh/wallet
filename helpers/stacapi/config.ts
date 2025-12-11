export const BASE_URL = "https://e781ad1d95c5.ngrok-free.app/";

export const AUTH_URLS = {
  user: "auth/user/", // create, get & delete user
  account: "auth/account/", // create, get & delete account
  accounts: "auth/accounts/", // list & retrieve accounts
};

export const TRANSACTION_URLS = {
  transactions: "transactions/", // get & create transactions
};

export const TREASURY_URLS = {
  treasury: "treasury/", // list/create/treasury
  members: "treasury/members/", // create/treasury-members
  contributions: "treasury/contribute/", // create/contributions
  distribute: "treasury/distribute/", // create/distribution
};
