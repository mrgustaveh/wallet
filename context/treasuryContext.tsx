import { createContext, ReactNode, useContext } from "react";
import { string, z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, UseFormReturn } from "react-hook-form";
import { useBottomSheet } from "@/hooks/usebottomsheet";
import { Contribution, Distribution, Member } from "@/helpers/stacapi/treasury";
import { stacAccount } from "@/helpers/stacapi/account";

const treasuryStateSchema = z.object({
  selectedMember: z.object<Member>({} as Member),
  selectedContribution: z.object<Contribution>({} as Contribution),
  selectedBeneficiary: z.object<Distribution>({} as Distribution),
  selectedTreasuryId: z.string(),
  selectedAccounToadd: z.object<stacAccount>({} as stacAccount),
  accountToAddAssignedNumber: z.number(),
  groupTreasurer: z.object<stacAccount>({} as stacAccount),
  treasuryStatus: z.enum(["processing", "success", "failed", "none"]),
});

type TREASURY_STATE_SCHEMA_TYPE = z.infer<typeof treasuryStateSchema>;

interface sendContext {
  state: UseFormReturn<TREASURY_STATE_SCHEMA_TYPE>;
  memberInfoBtmSheet: ReturnType<typeof useBottomSheet>;
  contribInfoBtmSheet: ReturnType<typeof useBottomSheet>;
  beneficiaryInfoBtmSheet: ReturnType<typeof useBottomSheet>;
  confirmAddAMemberBtmSheet: ReturnType<typeof useBottomSheet>;
}

const sendContext = createContext<sendContext>({
  state: {} as any,
  memberInfoBtmSheet: {} as ReturnType<typeof useBottomSheet>,
  contribInfoBtmSheet: {} as ReturnType<typeof useBottomSheet>,
  beneficiaryInfoBtmSheet: {} as ReturnType<typeof useBottomSheet>,
  confirmAddAMemberBtmSheet: {} as ReturnType<typeof useBottomSheet>,
});

export const TreasuryIdContextProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const memberInfoBtmSheet = useBottomSheet();
  const contribInfoBtmSheet = useBottomSheet();
  const beneficiaryInfoBtmSheet = useBottomSheet();
  const confirmAddAMemberBtmSheet = useBottomSheet();

  const state = useForm<TREASURY_STATE_SCHEMA_TYPE>({
    resolver: zodResolver(treasuryStateSchema),
    defaultValues: {
      selectedMember: {} as Member,
      selectedContribution: {} as Contribution,
      selectedBeneficiary: {} as Distribution,
      groupTreasurer: {} as stacAccount,
      selectedTreasuryId: "",
      selectedAccounToadd: {} as stacAccount,
      accountToAddAssignedNumber: 0,
      treasuryStatus: "none",
    },
  });

  return (
    <sendContext.Provider
      value={{
        state,
        memberInfoBtmSheet,
        contribInfoBtmSheet,
        beneficiaryInfoBtmSheet,
        confirmAddAMemberBtmSheet,
      }}
    >
      {children}
    </sendContext.Provider>
  );
};

export const useTreasuryIdCtx = () => useContext(sendContext);
