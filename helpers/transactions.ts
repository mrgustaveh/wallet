import {
  Account,
  Call,
  PaymasterDetails,
  PaymasterFeeEstimate,
  uint256,
} from "starknet";
import { paymasterrpcprovider, rpcprovider } from "./providers";
import { deriveStarkFromRawPrivateHex } from "./stark";
import { decToUint256 } from "@/utils/format";

export enum TOKENS {
  USDC_SEPOLIA = "0x53b40a647cedfca6ca84f542a0fe36736031905a9639a7f19a3c1e66bfd5080", // 10e6
  USDC_MAINNET = "0x53b40a647cedfca6ca84f542a0fe36736031905a9639a7f19a3c1e66bfd5080", // 10e6
  STRK_SEPOLIA = "0x04718f5a0Fc34cC1AF16A1cdee98fFB20C31f5cD61D6Ab07201858f4287c938D", // 10e18
  STRK_MAINNET = "0x04718f5a0Fc34cC1AF16A1cdee98fFB20C31f5cD61D6Ab07201858f4287c938D", // 10e18
}

interface contractCallArgs {
  tokenaddress: string;
  recipient: string;
  amount: number;
  tokendecimals?: number;
}

interface tranferTokenArgs extends contractCallArgs {
  rPrivateKey: string;
  actualfee?: number;
}

export const craeteContractCall = ({
  recipient,
  amount,
  tokenaddress,
  tokendecimals = 6,
}: contractCallArgs): Call => {
  const { low, high } = decToUint256(amount.toString(), tokendecimals);

  const contract_call: Call = {
    contractAddress: tokenaddress,
    entrypoint: "transfer",
    calldata: [recipient, low, high],
  };

  return contract_call;
};

export const getTokenBalance = async ({
  tokenaddress,
  recipient, // owner address
}: Partial<contractCallArgs>): Promise<bigint> => {
  const contract_call: Call = {
    contractAddress: tokenaddress!,
    entrypoint: "balance_of",
    calldata: [recipient!],
  };

  const balance_res = await rpcprovider.callContract(contract_call);
  const balanceBN = uint256.uint256ToBN({
    low: balance_res[0],
    high: balance_res[1],
  });

  return balanceBN;
};

export const estimateGasFee = async ({
  rPrivateKey,
  tokenaddress,
  recipient,
  amount,
  tokendecimals,
}: tranferTokenArgs): Promise<PaymasterFeeEstimate> => {
  const { starkPrivateKey, address } =
    deriveStarkFromRawPrivateHex(rPrivateKey);

  const OZaccount = new Account(
    rpcprovider,
    address,
    starkPrivateKey,
    "1",
    "0x3",
    paymasterrpcprovider
  );

  const feesDetails: PaymasterDetails = {
    feeMode: {
      mode: "default",
      gasToken: tokenaddress,
    },
  };

  const token_call = craeteContractCall({
    recipient,
    amount,
    tokenaddress,
    tokendecimals,
  });

  const fees = await OZaccount.estimatePaymasterTransactionFee(
    [token_call],
    feesDetails
  );
  return fees;
};

export const performTokenTransaction = async ({
  rPrivateKey,
  tokenaddress,
  recipient,
  amount,
  tokendecimals,
}: tranferTokenArgs): Promise<{
  transactionhash: string;
  issuccess: boolean;
}> => {
  const { starkPrivateKey, address } =
    deriveStarkFromRawPrivateHex(rPrivateKey);

  const OZaccount = new Account(
    rpcprovider,
    address,
    starkPrivateKey,
    "1",
    "0x3",
    paymasterrpcprovider
  );

  const feesDetails: PaymasterDetails = {
    feeMode: {
      mode: "default",
      gasToken: tokenaddress,
    },
  };

  const fees = await estimateGasFee({
    rPrivateKey: rPrivateKey,
    recipient: recipient,
    amount: amount,
    tokenaddress: tokenaddress,
  });

  const token_call = craeteContractCall({
    recipient: recipient,
    amount: amount,
    tokenaddress: tokenaddress,
    tokendecimals: tokendecimals,
  });

  const trxn = await OZaccount.executePaymasterTransaction(
    [token_call],
    feesDetails,
    fees.suggested_max_fee_in_strk
  );
  const rpc_status = await rpcprovider.waitForTransaction(
    trxn.transaction_hash
  );

  return {
    transactionhash: trxn.transaction_hash,
    issuccess: rpc_status.isSuccess(),
  };
};
