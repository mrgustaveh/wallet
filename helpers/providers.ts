import { RpcProvider, PaymasterRpc } from "starknet";

export const rpcprovider = new RpcProvider({
  nodeUrl: "https://rpc.starknet-testnet.lava.build/rpc/v0_8",
  // nodeUrl: 'https://rpc.starknet.lava.build/rpc/v0_8',
});

export const paymasterrpcprovider = new PaymasterRpc({
  nodeUrl: "https://sepolia.paymaster.avnu.fi",
  // nodeUrl: "https://starknet.paymaster.avnu.fi/",
});
