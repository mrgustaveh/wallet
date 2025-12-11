import { Contract } from "starknet";
import { rpcprovider } from "../../helpers/providers";
import prefunderAbi from "../abi/prefunder.json";

const PREFUNDER_CONTRACT_ADDRESS =
  "0x00e69a0100c4eb01feb7209e4a15ecaa46b7d07f1914e416c82bf214a198acb2";

export const prefunderContract = new Contract(
  prefunderAbi,
  PREFUNDER_CONTRACT_ADDRESS,
  rpcprovider
);
