import { useMemo } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Image } from "expo-image";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useBottomSheet } from "@/hooks/usebottomsheet";
import { useTransactions } from "@/hooks/stacq/useTransactions";
import { BottomSheet } from "../global/BottomSheet";
import { AccountInfoCtr } from "../account/AccountInfo";
import { Button } from "../global/Buttons";
import { colors } from "@/constants/colors";
import {
  bottomCtr,
  flexCol,
  flexRow,
  radius,
  textBold,
  textRegular,
} from "@/constants/styles";
import { ASSETS_IMAGES, blurhash } from "@/constants/imgblur";
import { shortenString } from "@/utils/string";
import { formatFloatNumber } from "@/utils/format";

type props = {
  treasuryImage: string;
  treasuryName: string;
  treasuryAddress: string;
  contribAmount: number;
  onContribute: () => void;
} & ReturnType<typeof useBottomSheet>;

const stateSchema = z.object({
  currstep: z.enum(["info", "confirm"]),
});

type STATE_SCHEMA_TYPE = z.infer<typeof stateSchema>;

export const Contribute = ({
  isOpen,
  hideBottomSheet,
  treasuryImage,
  treasuryName,
  treasuryAddress,
  contribAmount,
  onContribute,
}: props) => {
  const insets = useSafeAreaInsets();
  const { EXCHANGE_RATE_USD, tokenPriceQuery } = useTransactions({});

  const state = useForm<STATE_SCHEMA_TYPE>({
    resolver: zodResolver(stateSchema),
    defaultValues: {
      currstep: "info",
    },
  });

  const CURRENT_STEP = state.watch("currstep");

  const contribamount_usdc = useMemo(() => {
    const amount_usdc =
      contribAmount / (EXCHANGE_RATE_USD * (tokenPriceQuery?.data || 0));

    return amount_usdc;
  }, [isOpen, contribAmount, tokenPriceQuery?.isPending]);

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={() => {
        hideBottomSheet();
        state.reset();
      }}
      sheet_height={CURRENT_STEP == "info" ? 290 : 180}
      show_anchor={false}
    >
      {CURRENT_STEP == "info" ? (
        <Animated.View
          key="info"
          entering={FadeInDown.springify().damping(0).mass(0).stiffness(0)}
          style={styles.container}
        >
          <View style={[flexCol, { marginTop: 10 }]}>
            <Image
              source={{
                uri: treasuryImage,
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
            title={`${formatFloatNumber(
              contribAmount
            )} Kes / ${formatFloatNumber(contribamount_usdc)} USDC`}
            placeholder="Contribution Amount"
            ctrsxstyles={[
              {
                marginTop: 8,
                borderTopWidth: 0.5,
                borderTopColor: colors.dividerlight,
              },
              ,
              styles.detailctr,
            ]}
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
            title={shortenString(treasuryAddress, {
              leading: 6,
              trailing: 6,
            })}
            placeholder="Treasury Address"
            ctrsxstyles={styles.detailctr}
            disabled
          />
        </Animated.View>
      ) : (
        <Animated.View
          key="confirm"
          entering={FadeInUp.springify().damping(0).mass(0).stiffness(0)}
          style={[styles.container, { paddingHorizontal: 8 }]}
        >
          <View style={[flexRow, { justifyContent: "flex-start" }]}>
            <TouchableOpacity
              style={[flexRow, styles.goback]}
              onPress={() => state.setValue("currstep", "info")}
            >
              <Ionicons
                name="arrow-back"
                size={12}
                color={colors.textprimary}
              />

              <Text style={textBold} allowFontScaling={false}>
                Go Back
              </Text>
            </TouchableOpacity>
          </View>

          <Text
            style={[textRegular, styles.textcenter, { marginTop: 24 }]}
            allowFontScaling={false}
          >
            Are you sure you want to contribute{"\n"}
            <Text style={textBold} allowFontScaling={false}>
              {contribAmount} Kes or {formatFloatNumber(contribamount_usdc)}{" "}
              USDC{" "}
            </Text>
            to{" "}
            <Text style={textBold} allowFontScaling={false}>
              {treasuryName}{" "}
            </Text>
            ?
          </Text>
        </Animated.View>
      )}

      <View style={[bottomCtr, { bottom: insets.bottom }]}>
        <Button
          onPressButton={
            CURRENT_STEP == "info"
              ? () => state.setValue("currstep", "confirm")
              : () => {
                  hideBottomSheet();
                  state.reset();
                  onContribute();
                }
          }
        >
          <Text
            style={[textBold, { color: colors.primary }]}
            allowFontScaling={false}
          >
            {CURRENT_STEP == "info" ? "Contribute" : "Yes Confirm"}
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
  goback: {
    padding: 2,
    paddingHorizontal: 6,
    borderRadius: radius.md,
    gap: 0,
    justifyContent: "flex-start",
    backgroundColor: colors.brandsoft,
  },
});
