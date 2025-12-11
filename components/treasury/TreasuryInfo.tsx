import { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useBottomSheet } from "@/hooks/usebottomsheet";
import { useTreasury } from "@/hooks/stacq/useTreasury";
import { useTransactions } from "@/hooks/stacq/useTransactions";
import { BottomSheet } from "../global/BottomSheet";
import { AccountInfoCtr } from "../account/AccountInfo";
import { colors } from "@/constants/colors";
import {
  flexCol,
  flexRow,
  radius,
  textBold,
  textLight,
} from "@/constants/styles";
import { ASSETS_IMAGES, blurhash } from "@/constants/imgblur";
import { stacAccount } from "@/helpers/stacapi/account";
import { dateDistance, formatDateToStr } from "@/utils/dates";
import { shortenString } from "@/utils/string";
import {
  formatFloatNumber,
  formatNumberSuffix,
  formatTokentUnits,
} from "@/utils/format";

type props = {
  treasuryName: string;
  created: string;
  treasurer: stacAccount;
  treasuryAddress: string;
} & ReturnType<typeof useBottomSheet>;

export const TreasuryInfo = ({
  isOpen,
  hideBottomSheet,
  treasuryName,
  created,
  treasurer,
  treasuryAddress,
}: props) => {
  const { EXCHANGE_RATE_USD, tokenPriceQuery } = useTransactions({});
  const { treasuryBalanceQuery } = useTreasury({ treasuryAddress });

  const balance = useMemo(() => {
    const usdc_balance = formatFloatNumber(
      Number(formatTokentUnits(treasuryBalanceQuery?.data ?? BigInt(0), 18))
    );
    const kes_balance =
      usdc_balance * EXCHANGE_RATE_USD * (tokenPriceQuery?.data || 0);

    return { usdc_balance, kes_balance };
  }, [isOpen, treasuryAddress, treasuryBalanceQuery?.isPending]);

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={hideBottomSheet}
      sheet_height={320}
      show_anchor={false}
    >
      <View style={styles.container}>
        <View style={[flexCol, { marginTop: 10 }]}>
          <Image
            source={{
              uri: treasurer?.display_pic!,
            }}
            placeholder={{ blurhash }}
            contentPosition="center"
            contentFit="fill"
            transition={1000}
            style={styles.treasuerimage}
          />

          <View style={flexRow}>
            <Text
              style={[textBold, styles.textcenter, { fontSize: 14 }]}
              allowFontScaling={false}
            >
              {treasuryName}
            </Text>
          </View>
        </View>

        <AccountInfoCtr
          icon={
            <Image
              source={{
                uri: treasurer?.display_pic!,
              }}
              placeholder={{ blurhash }}
              contentPosition="center"
              contentFit="fill"
              transition={1000}
              style={{
                width: 30,
                height: 30,
                borderRadius: 30,
              }}
            />
          }
          title={treasurer?.username!}
          placeholder="Created by / Treasurer"
          ctrsxstyles={[
            {
              marginTop: 8,
              borderTopWidth: 0.5,
              borderTopColor: colors.dividerlight,
            },
            styles.detailctr,
          ]}
          disabled
        />
        <AccountInfoCtr
          icon={
            <Image
              source={{
                uri: ASSETS_IMAGES.usdc,
              }}
              placeholder={{ blurhash }}
              contentPosition="center"
              contentFit="fill"
              transition={1000}
              style={{
                width: 30,
                height: 30,
                borderRadius: 30,
              }}
            />
          }
          title={`${formatNumberSuffix(
            formatFloatNumber(balance?.kes_balance)
          )} Kes / ${formatNumberSuffix(
            formatFloatNumber(balance?.usdc_balance)
          )} USDC`}
          placeholder="Treasury Balance"
          ctrsxstyles={styles.detailctr}
          disabled
        />
        <AccountInfoCtr
          icon={
            <MaterialIcons
              name="alternate-email"
              size={18}
              color={colors.textprimary}
            />
          }
          title={shortenString(treasuryAddress, { leading: 6, trailing: 6 })}
          placeholder="Treasury Address"
          ctrsxstyles={styles.detailctr}
          disabled
        />

        <View style={[flexCol, { marginTop: 8, gap: 0 }]}>
          <Text
            allowFontScaling={false}
            style={[textLight, styles.placeholder, { fontSize: 10 }]}
          >
            Created
          </Text>
          <Text allowFontScaling={false} style={[textBold, { fontSize: 10 }]}>
            {formatDateToStr(created)} ({dateDistance(created)})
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
  treaduryaddress: {
    padding: 2,
    paddingHorizontal: 4,
    paddingLeft: 6,
    borderRadius: radius.md,
    gap: 0,
    backgroundColor: colors.secondaryalt,
  },
  textcenter: {
    textAlign: "center",
    textAlignVertical: "center",
  },
  placeholder: {
    color: colors.textsecondary,
  },
  detailctr: {
    paddingVertical: 8,
  },
});
