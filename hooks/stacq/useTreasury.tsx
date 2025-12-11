import { useMutation, useQuery } from "@tanstack/react-query";
import { useSession } from "@clerk/clerk-expo";
import {
  getTreasuries,
  createTreasury,
  updateTreasury,
  createTreasuryMember,
  deleteTreasuryMember,
  createTreasuryContribution,
  createTreasuryDistribution,
} from "@/helpers/stacapi/treasury";
import { getTreasuryBalance } from "@/helpers/treasury";

export const useTreasury = (args: { treasuryAddress?: string }) => {
  const { session, isLoaded } = useSession();

  const treasuryBalanceQuery = useQuery({
    queryKey: ["treasury-balance", args?.treasuryAddress],
    queryFn: () =>
      getTreasuryBalance({ treasuryAddress: args?.treasuryAddress ?? "" }),
  });

  const getTreasuriesQuery = useQuery({
    queryKey: ["get-user", session?.id],
    enabled: isLoaded,
    queryFn: () => getTreasuries({ sessionId: session?.id! }),
  });

  const createTreasuryMutation = useMutation({ mutationFn: createTreasury });

  const updateTreasuryMutation = useMutation({ mutationFn: updateTreasury });

  const createMemberMutation = useMutation({
    mutationFn: createTreasuryMember,
  });

  const deleteMemberMutation = useMutation({
    mutationFn: deleteTreasuryMember,
  });

  const contributionMutation = useMutation({
    mutationFn: createTreasuryContribution,
  });

  const distributionMutation = useMutation({
    mutationFn: createTreasuryDistribution,
  });

  return {
    treasuryBalanceQuery,
    getTreasuriesQuery,
    createTreasuryMutation,
    updateTreasuryMutation,
    createMemberMutation,
    deleteMemberMutation,
    contributionMutation,
    distributionMutation,
  };
};
