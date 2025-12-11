import {
  Account,
  Call,
  uint256,
  UniversalDeployerContractPayload,
} from "starknet";
import { rpcprovider, paymasterrpcprovider } from "./providers";
import { deriveStarkFromRawPrivateHex } from "./stark";
import { decToUint256 } from "@/utils/format";
import { TOKENS } from "./transactions";

const TREASURY_SEPOLIA_CLASSHASH =
  "0x430dfff87f3c17773f81b23546e140995d401975cadca6d0267465654e3d005"; // TODO: Add mainnet

export const deployTreasuryContract = async (args: { rPrivateKey: string }) => {
  const { starkPrivateKey, address } = deriveStarkFromRawPrivateHex(
    args.rPrivateKey
  );

  const OZaccount = new Account(
    rpcprovider,
    address,
    starkPrivateKey,
    "1",
    "0x3",
    paymasterrpcprovider
  );

  const constructorCalldata = [
    address, // treasurer address
    TOKENS.STRK_SEPOLIA, // treasury token
  ];

  const c_args: UniversalDeployerContractPayload = {
    classHash: TREASURY_SEPOLIA_CLASSHASH,
    constructorCalldata,
  };

  const res = await OZaccount.deployContract(c_args);

  return {
    treasuryAddress: res?.address,
    transactionHash: res?.transaction_hash,
  };
};

export const distributeToBeneficiary = async (args: {
  rPrivateKey: string;
  distAmount: string;
  treasuryTokenDecimals?: number;
  treasuryAddress: string;
  recipientAddr: string;
}) => {
  const { low, high } = decToUint256(
    args.distAmount,
    args?.treasuryTokenDecimals ?? 18
  );

  const contract_call: Call = {
    contractAddress: args.treasuryAddress,
    entrypoint: "distribute",
    calldata: [args.recipientAddr, low, high],
  };

  const { starkPrivateKey, address } = deriveStarkFromRawPrivateHex(
    args.rPrivateKey
  );

  const OZaccount = new Account(
    rpcprovider,
    address,
    starkPrivateKey,
    "1",
    "0x3",
    paymasterrpcprovider
  );

  const res = await OZaccount.execute(contract_call);
  return { transactionHash: res?.transaction_hash };
};

export const getTreasuryBalance = async (args: { treasuryAddress: string }) => {
  const contract_call: Call = {
    contractAddress: args.treasuryAddress!,
    entrypoint: "get_balance",
    calldata: [],
  };

  const balance_res = await rpcprovider.callContract(contract_call);
  const balanceBN = uint256.uint256ToBN({
    low: balance_res[0],
    high: balance_res[1],
  });

  return balanceBN;
};
