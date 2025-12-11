import { StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Member } from "@/helpers/stacapi/treasury";
import { useTreasuryIdCtx } from "@/context/treasuryContext";
import { useBottomSheet } from "@/hooks/usebottomsheet";
import { BottomSheet } from "../global/BottomSheet";
import {
  flexCol,
  flexRow,
  radius,
  textBold,
  textLight,
} from "@/constants/styles";
import { blurhash } from "@/constants/imgblur";
import { colors } from "@/constants/colors";
import { shortenString } from "@/utils/string";
import { dateDistance, formatDateToStr } from "@/utils/dates";
import { stacAccount } from "@/helpers/stacapi/account";

type props = {} & ReturnType<typeof useBottomSheet>;

export const MemberInfo = ({ hideBottomSheet, isOpen }: props) => {
  const { state: treasuryIdState } = useTreasuryIdCtx();
  const selectedMember: Member = treasuryIdState.watch(
    "selectedMember"
  ) as unknown as Member;
  const groupTreasurer: stacAccount = treasuryIdState.watch(
    "groupTreasurer"
  ) as unknown as stacAccount;

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={hideBottomSheet}
      sheet_height={215}
      show_anchor={false}
    >
      <View style={styles.container}>
        <View style={[flexCol, { marginTop: 10 }]}>
          <View>
            <Image
              source={{
                uri: selectedMember?.account?.display_pic!,
              }}
              placeholder={{ blurhash }}
              contentPosition="center"
              contentFit="fill"
              transition={1000}
              style={styles.treasuerimage}
            />

            {groupTreasurer?.address === selectedMember?.account?.address && (
              <View style={[flexRow, styles.treasurybadge]}>
                <MaterialIcons
                  name="verified"
                  size={20}
                  color={colors.success}
                />
              </View>
            )}
          </View>

          <Text
            style={[textBold, styles.textcenter, { fontSize: 14 }]}
            allowFontScaling={false}
          >
            #{selectedMember?.assigned_number}
          </Text>
          <Text style={[textBold, styles.textcenter]} allowFontScaling={false}>
            {selectedMember?.account?.username}
          </Text>
        </View>

        <View style={[flexRow, { marginTop: 4 }]}>
          <View style={[flexRow, styles.address]}>
            <Text
              style={[textBold, { fontSize: 10, color: colors.textsecondary }]}
              allowFontScaling={false}
            >
              {shortenString(selectedMember?.account?.address ?? "", {
                leading: 6,
                trailing: 6,
              })}
            </Text>
          </View>
        </View>

        <View style={[flexCol, { marginTop: 8, gap: 0 }]}>
          <Text
            allowFontScaling={false}
            style={[textLight, { fontSize: 10, color: colors.textsecondary }]}
          >
            Joined
          </Text>
          <Text allowFontScaling={false} style={[textBold, { fontSize: 10 }]}>
            {formatDateToStr(selectedMember?.joined ?? "")} (
            {dateDistance(selectedMember?.joined ?? "")})
          </Text>
        </View>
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
  treasuerimage: {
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
  treasurybadge: {
    width: 30,
    height: 30,
    position: "absolute",
    transform: [{ translateX: 50 }, { translateY: 50 }],
    borderWidth: 0.5,
    borderColor: colors.dividerlight,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
  },
});
