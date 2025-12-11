import { SupportedChains } from "@rhino.fi/sdk";

export interface Chain {
  id: string;
  name: string;
  description: string;
  icon: string;
  chain_id?: string;
}

export const chains: Array<Chain> = [
  {
    id: "ethereum",
    name: SupportedChains.ETHEREUM,
    description: "Ethereum",
    icon: "https://github.com/trustwallet/assets/blob/master/blockchains/ethereum/info/logo.png?raw=true",
    chain_id: "1",
  },
  {
    id: "optimism",
    name: SupportedChains.OPTIMISM,
    description: "Optimism",
    icon: "https://github.com/trustwallet/assets/blob/master/blockchains/optimism/info/logo.png?raw=true",
    chain_id: "10",
  },
  {
    id: "matic-network",
    name: SupportedChains.POLYGON,
    description: "Polygon",
    icon: "https://github.com/trustwallet/assets/blob/master/blockchains/polygon/info/logo.png?raw=true",
    chain_id: "137",
  },
  {
    id: "arbitrum",
    name: SupportedChains.ARBITRUM_ONE,
    description: "Arbitrum",
    icon: "https://github.com/trustwallet/assets/blob/master/blockchains/arbitrum/info/logo.png?raw=true",
    chain_id: "42161",
  },
  {
    id: "base",
    name: "BASE",
    description: SupportedChains.BASE,
    icon: "https://github.com/trustwallet/assets/blob/master/blockchains/base/info/logo.png?raw=true",
    chain_id: "8453",
  },
  {
    id: "avalanche",
    name: SupportedChains.AVALANCHE,
    description: "Avalanche C-Chain",
    icon: "https://raw.githubusercontent.com/trustwallet/assets/refs/heads/master/blockchains/avalanchec/info/logo.png",
    chain_id: "43114",
  },
];
