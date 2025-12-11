import { useQuery } from "@tanstack/react-query";
import { useAccount } from "@reown/appkit-react-native";
import { getAllBalancesEvm } from "@/helpers/bridge/evmbalances";

export const useBalancesEvm = () => {
  const { address } = useAccount();

  const balancesQuery = useQuery({
    queryKey: ["evm-balances", address],
    queryFn: () => getAllBalancesEvm(address!),
  });

  return { balancesQuery };
};
