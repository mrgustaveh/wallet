import { Account, ec, hash, CallData } from "starknet";
import { to0x } from "./crypto";
import { paymasterrpcprovider, rpcprovider } from "./providers";
import { prefunderContract } from "../contracts/utils/prefunder";

interface StarkKeyResult {
  starkPrivateKey: string;
  starkPublicKey: string;
  address: string;
}

export const deriveStarkFromRawPrivateHex = (
  rawPrivateHex: string
): StarkKeyResult => {
  const starkPriv = ec.starkCurve.grindKey(
    rawPrivateHex.startsWith("0x") ? rawPrivateHex.slice(2) : rawPrivateHex
  );
  const starkPub = ec.starkCurve.getStarkKey(starkPriv);

  const OZaccountClassHash =
    "0x540d7f5ec7ecf317e68d48564934cb99259781b1ee3cedbbc37ec5337f8e688";
  const OZaccountConstructorCallData = CallData.compile({
    publicKey: starkPub,
  });

  const OZcontractAddress = hash.calculateContractAddressFromHash(
    starkPub,
    OZaccountClassHash,
    OZaccountConstructorCallData,
    0
  );

  return {
    starkPrivateKey: to0x(starkPriv),
    starkPublicKey: to0x(starkPub),
    address: OZcontractAddress,
  };
};

export const deployAccountContract = async (args: {
  rawPrivateKey: string;
}) => {
  const { starkPrivateKey } = deriveStarkFromRawPrivateHex(args.rawPrivateKey);

  const starkPublicKey = ec.starkCurve.getStarkKey(starkPrivateKey);

  const OZaccountClassHash =
    "0x540d7f5ec7ecf317e68d48564934cb99259781b1ee3cedbbc37ec5337f8e688";
  const OZaccountConstructorCallData = CallData.compile({
    publicKey: starkPublicKey,
  });

  // compute a future account address
  const OZcontractAddress = hash.calculateContractAddressFromHash(
    starkPublicKey,
    OZaccountClassHash,
    OZaccountConstructorCallData,
    0
  );

  // prefund account
  const prefunderAccount = new Account(
    rpcprovider,
    process?.env?.EXPO_PUBLIC_PREFUNDER_ADDRESS ?? "",
    process?.env?.EXPO_PUBLIC_PREFUNDER_PRIVATE_KEY ?? ""
  );

  prefunderContract.connect(prefunderAccount);
  const { transaction_hash: prefundTxHash } = await prefunderContract.invoke(
    "request_funds",
    [OZcontractAddress]
  );
  await rpcprovider.waitForTransaction(prefundTxHash);

  // initialise account
  const OZaccount = new Account(
    rpcprovider,
    OZcontractAddress,
    starkPrivateKey,
    "1",
    "0x3",
    paymasterrpcprovider
  );

  // deploy account
  const { transaction_hash, contract_address } = await OZaccount.deployAccount({
    classHash: OZaccountClassHash,
    constructorCalldata: OZaccountConstructorCallData,
    addressSalt: starkPublicKey,
  });

  await rpcprovider.waitForTransaction(transaction_hash);

  return { contract_address };
};

export const retrieveAccountAddress = (args: { rawPrivateKey: string }) => {
  const { starkPrivateKey } = deriveStarkFromRawPrivateHex(args.rawPrivateKey);

  const starkPublicKey = ec.starkCurve.getStarkKey(starkPrivateKey);

  const OZaccountClassHash =
    "0x540d7f5ec7ecf317e68d48564934cb99259781b1ee3cedbbc37ec5337f8e688";
  const OZaccountConstructorCallData = CallData.compile({
    publicKey: starkPublicKey,
  });

  const OZcontractAddress = hash.calculateContractAddressFromHash(
    starkPublicKey,
    OZaccountClassHash,
    OZaccountConstructorCallData,
    0
  );

  return { OZcontractAddress };
};
