import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Image } from "expo-image";
import * as WebBrowser from "expo-web-browser";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import Feather from "@expo/vector-icons/Feather";
import { Distribution } from "@/helpers/stacapi/treasury";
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

export const BeneficiaryInfo = ({ hideBottomSheet, isOpen }: props) => {
  const { state: treasuryIdState } = useTreasuryIdCtx();
  const distribution: Distribution = treasuryIdState.watch(
    "selectedBeneficiary"
  ) as unknown as Distribution;
  const groupTreasurer: stacAccount = treasuryIdState.watch(
    "groupTreasurer"
  ) as unknown as stacAccount;

  const launchDistribTx = async () => {
    hideBottomSheet();
    const explorer = `https://sepolia.voyager.online/tx/${distribution?.transaction_hash}`;
    await WebBrowser.openBrowserAsync(explorer);
  };

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={hideBottomSheet}
      sheet_height={200}
      show_anchor={false}
    >
      <View style={styles.container}>
        <View style={[flexCol, { marginTop: 10 }]}>
          <View>
            <Image
              source={{
                uri: distribution?.receipient?.account?.display_pic!,
              }}
              placeholder={{ blurhash }}
              contentPosition="center"
              contentFit="fill"
              transition={1000}
              style={styles.treasuerimage}
            />

            {groupTreasurer?.address ===
              distribution?.receipient?.account?.address && (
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
            #{distribution?.receipient?.assigned_number}
          </Text>
          <Text style={[textBold, styles.textcenter]} allowFontScaling={false}>
            {distribution?.receipient?.account?.username}
          </Text>
        </View>

        <View style={[flexRow, { marginTop: 4 }]}>
          <TouchableOpacity
            style={[flexRow, styles.address]}
            onPress={launchDistribTx}
          >
            <Text
              style={[textBold, { fontSize: 10, color: colors.textsecondary }]}
              allowFontScaling={false}
            >
              {shortenString(distribution?.transaction_hash ?? "", {
                leading: 6,
                trailing: 6,
              })}
            </Text>

            <Feather
              name="arrow-up-right"
              size={10}
              color={colors.textsecondary}
            />
          </TouchableOpacity>
        </View>

        <View style={[flexCol, { marginTop: 8, gap: 0 }]}>
          <Text allowFontScaling={false} style={[textBold, { fontSize: 10 }]}>
            {formatDateToStr(distribution?.created ?? "")} (
            {dateDistance(distribution?.created ?? "")})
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
