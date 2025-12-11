import { SupportedTokens } from "@rhino.fi/sdk";

export interface Token {
  id: string;
  name: string;
  description: string;
  icon: string;
}

export const tokens: Array<Token> = [
  {
    id: "ethereum",
    name: SupportedTokens.ETH,
    description: "Ethereum",
    icon: "https://github.com/trustwallet/assets/blob/master/blockchains/ethereum/info/logo.png?raw=true",
  },
  {
    id: "usd-coin",
    name: SupportedTokens.USDC,
    description: "USDC",
    icon: "https://coin-images.coingecko.com/coins/images/6319/large/usdc.png?1696506694",
  },
  {
    id: "tether",
    name: SupportedTokens.USDT,
    description: "Tether",
    icon: "https://coin-images.coingecko.com/coins/images/325/large/Tether.png?1696501661",
  },
];
