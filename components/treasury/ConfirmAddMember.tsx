import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSession } from "@clerk/clerk-expo";
import { Image } from "expo-image";
import { stacAccount } from "@/helpers/stacapi/account";
import { useTreasuryIdCtx } from "@/context/treasuryContext";
import { useTreasury } from "@/hooks/stacq/useTreasury";
import { useToast } from "@/hooks/usetoast";
import { useBottomSheet } from "@/hooks/usebottomsheet";
import { BottomSheet } from "../global/BottomSheet";
import { Button } from "../global/Buttons";
import {
  bottomCtr,
  flexCol,
  flexRow,
  radius,
  textBold,
} from "@/constants/styles";
import { blurhash } from "@/constants/imgblur";
import { colors } from "@/constants/colors";
import { shortenString } from "@/utils/string";

type props = {} & ReturnType<typeof useBottomSheet>;

export const ConfirmAddMember = ({ hideBottomSheet, isOpen }: props) => {
  const insets = useSafeAreaInsets();
  const { session } = useSession();
  const { createMemberMutation } = useTreasury({});
  const { state: treasuryIdState } = useTreasuryIdCtx();
  const { showToast } = useToast();

  const selectedAccount: stacAccount = treasuryIdState.watch(
    "selectedAccounToadd"
  ) as unknown as stacAccount;
  const assignedNumber = treasuryIdState.watch("accountToAddAssignedNumber");
  const treasuryId = treasuryIdState.watch("selectedTreasuryId");

  const addMember = () => {
    showToast("SUCCESS", "Processing, please wait...");

    createMemberMutation
      .mutateAsync({
        account: selectedAccount?.account_id,
        treasury: treasuryId,
        sessionId: session?.id!,
        assigned_number: assignedNumber,
      })
      .then(() => {
        showToast(
          "SUCCESS",
          `${selectedAccount?.username} was addedd successfully`
        );
        hideBottomSheet();
      })
      .catch(() => {
        showToast("ERROR", "An unexpected error occurred, try again");
      });
  };

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={hideBottomSheet}
      sheet_height={230}
      show_anchor={false}
    >
      <View style={styles.container}>
        <View style={[flexCol, { marginTop: 10 }]}>
          <Image
            source={{
              uri: selectedAccount?.display_pic!,
            }}
            placeholder={{ blurhash }}
            contentPosition="center"
            contentFit="fill"
            transition={1000}
            style={styles.accountimg}
          />

          <Text
            style={[textBold, styles.textcenter, { fontSize: 14 }]}
            allowFontScaling={false}
          >
            #{assignedNumber}
          </Text>
          <Text style={[textBold, styles.textcenter]} allowFontScaling={false}>
            {selectedAccount?.username}
          </Text>
        </View>

        <View style={[flexRow, { marginTop: 4 }]}>
          <View style={[flexRow, styles.address]}>
            <Text
              style={[textBold, { fontSize: 10, color: colors.textsecondary }]}
              allowFontScaling={false}
            >
              {shortenString(selectedAccount?.address ?? "", {
                leading: 6,
                trailing: 6,
              })}
            </Text>
          </View>
        </View>
      </View>

      <View style={[bottomCtr, { bottom: insets.bottom }]}>
        <Button
          onPressButton={addMember}
          disabled={createMemberMutation.isPending}
          loading={createMemberMutation.isPending}
        >
          <Text
            style={[textBold, { color: colors.primary }]}
            allowFontScaling={false}
          >
            Add Member
          </Text>
        </Button>
      </View>
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "100%",
    height: "100%",
    padding: 10,
    paddingHorizontal: 0,
  },
  accountimg: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  textcenter: {
    textAlign: "center",
    textAlignVertical: "center",
  },
  address: {
    padding: 2,
    paddingHorizontal: 4,
    paddingLeft: 6,
    borderRadius: radius.md,
    gap: 0,
    backgroundColor: colors.secondaryalt,
  },
});
