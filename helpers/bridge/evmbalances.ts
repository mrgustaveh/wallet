import { TokenConfig } from "@rhino.fi/sdk";
import { getAllEvmBalances } from "@rhino.fi/sdk/adapters/evm";
import { rhinoSdk } from "./config";

export type Chain =
  | "ETHEREUM"
  | "MATIC_POS"
  | "BASE"
  | "ARBITRUM"
  | "AVALANCHE"
  | "OPTIMISM";

export type TokenSymbol = "ETH" | "USDC" | "USDT";

export interface TokenBalance {
  tokenConfig: TokenConfig;
  balance: bigint;
  balanceWithDecimals: number;
  balanceFormatted: string;
}

type AllEvmBalances = Partial<Record<Chain, Record<TokenSymbol, TokenBalance>>>;

export const getAllBalancesEvm = async (
  evmAddress: string
): Promise<AllEvmBalances> => {
  const bridgeConfig = await rhinoSdk.api.bridge.getBridgeConfig();
  const balances: AllEvmBalances = await getAllEvmBalances(
    bridgeConfig.data!,
    evmAddress
  );

  return balances as AllEvmBalances;
};
