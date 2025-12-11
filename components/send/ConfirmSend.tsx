import { useCallback, useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import Feather from "@expo/vector-icons/Feather";
import { uint256 } from "starknet";
import { useBottomSheet } from "@/hooks/usebottomsheet";
import { useStacqAuth } from "@/hooks/stacq/useStacqAuth";
import { useSendCtx } from "@/context/sendContext";
import { useTransactions } from "@/hooks/stacq/useTransactions";
import { BottomSheet } from "../global/BottomSheet";
import { Button } from "../global/Buttons";
import { AccountInfoCtr } from "../account/AccountInfo";
import { estimateGasFee, TOKENS } from "@/helpers/transactions";
import { shortenString } from "@/utils/string";
import { formatFloatNumber, formatTokentUnits } from "@/utils/format";
import { storage } from "@/utils/storage";
import { colors } from "@/constants/colors";
import {
  bottomCtr,
  flexRow,
  radius,
  textBold,
  textRegular,
} from "@/constants/styles";
import { blurhash } from "@/constants/imgblur";

type props = {
  onSubmitDrawer: () => void;
} & ReturnType<typeof useBottomSheet>;

export const ConfirmSend = ({
  isOpen,
  hideBottomSheet,
  onSubmitDrawer,
}: props) => {
  const { state: send_state } = useSendCtx();

  const secretkey = storage.getString("r_secretkey") as string;
  const RECEIPIENT_ID = send_state.watch("selectReceipientId");
  const RECEIPIENT_ADDRESS = send_state.watch("selectReceipientAddress");
  const AMOUNT_KES = send_state.watch("amountKes");
  const AMOUNT_USDC = send_state.watch("amountUsdc");
  const TX_GAS_FEE = send_state.watch("txGasFee");

  const { EXCHANGE_RATE_USD, tokenPriceQuery } = useTransactions({});
  const { retrieveUserAccountQuery, getAccountQuery } = useStacqAuth({
    accountId: RECEIPIENT_ID,
  });

  const submit = () => {
    hideBottomSheet();
    onSubmitDrawer();
  };

  const feecallback = useCallback(async () => {
    try {
      const { suggested_max_fee_in_strk } = await estimateGasFee({
        rPrivateKey: secretkey,
        tokenaddress: TOKENS.STRK_SEPOLIA,
        recipient: RECEIPIENT_ADDRESS,
        amount: AMOUNT_USDC,
        tokendecimals: 18,
      });

      const feeBigInt = uint256.uint256ToBN({
        low: suggested_max_fee_in_strk,
        high: 0,
      });

      send_state.setValue("txGasFee", Number(formatTokentUnits(feeBigInt, 18)));
    } catch (error) {}
  }, [AMOUNT_USDC, RECEIPIENT_ADDRESS]);

  useEffect(() => {
    feecallback();
  }, [AMOUNT_USDC, RECEIPIENT_ADDRESS]);

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={hideBottomSheet}
      sheet_height={340}
      show_anchor={false}
    >
      <View style={styles.container}>
        <Text
          style={[textBold, { textAlign: "center" }]}
          allowFontScaling={false}
        >
          Confirm Transaction
        </Text>
        <Text
          style={[textBold, { fontSize: 28, textAlign: "center" }]}
          allowFontScaling={false}
        >
          {AMOUNT_KES}
          <Text style={textRegular} allowFontScaling={false}>
            Kes
          </Text>
        </Text>
        <Text
          style={[
            textRegular,
            { fontSize: 10, color: colors.textsecondary, textAlign: "center" },
          ]}
          allowFontScaling={false}
        >
          {AMOUNT_USDC} USDC
        </Text>

        <View style={styles.sender_receipient_ctr}>
          <View style={[flexRow, styles.sender_receipient]}>
            <View style={styles.sender_ctr}>
              <Text
                style={[textBold, styles.placeholdertxt]}
                allowFontScaling={false}
              >
                From (You)
              </Text>

              <View style={[flexRow, { marginTop: 4, gap: 8 }]}>
                <View style={[flexRow, { justifyContent: "flex-start" }]}>
                  <Image
                    source={{
                      uri: getAccountQuery?.data?.display_pic!,
                    }}
                    placeholder={{ blurhash }}
                    contentPosition="center"
                    contentFit="fill"
                    transition={1000}
                    style={styles.sender_receipient_image}
                  />
                  <View style={[flexRow, styles.emojictr]}>
                    <Text style={styles.emoji} allowFontScaling={false}>
                      {getAccountQuery?.data?.display_emoji}
                    </Text>
                  </View>
                </View>

                <View>
                  <Text style={textBold} allowFontScaling={false}>
                    {getAccountQuery?.data?.username?.length! > 12
                      ? shortenString(getAccountQuery?.data?.username ?? "")
                      : getAccountQuery?.data?.username}
                  </Text>
                  <Text
                    style={[textRegular, styles.placeholdertxt]}
                    allowFontScaling={false}
                  >
                    {shortenString(getAccountQuery?.data?.address ?? "")}
                  </Text>
                </View>
              </View>
            </View>

            <View style={[flexRow, styles.direction]}>
              <Feather
                name="chevrons-right"
                size={24}
                color={colors.brandlight}
              />
            </View>

            <View style={[styles.sender_ctr, styles.receipient_ctr]}>
              <Text
                style={[textBold, styles.placeholdertxt]}
                allowFontScaling={false}
              >
                To
              </Text>

              <View style={[flexRow, { marginTop: 4, gap: 8 }]}>
                <View style={[flexRow, { justifyContent: "flex-start" }]}>
                  <Image
                    source={{
                      uri: retrieveUserAccountQuery?.data?.display_pic!,
                    }}
                    placeholder={{ blurhash }}
                    contentPosition="center"
                    contentFit="fill"
                    transition={1000}
                    style={styles.sender_receipient_image}
                  />
                  <View style={[flexRow, styles.emojictr]}>
                    <Text style={styles.emoji} allowFontScaling={false}>
                      {retrieveUserAccountQuery?.data?.display_emoji}
                    </Text>
                  </View>
                </View>

                <View>
                  <Text style={textBold} allowFontScaling={false}>
                    {retrieveUserAccountQuery?.data?.username?.length! > 12
                      ? shortenString(
                          retrieveUserAccountQuery?.data?.username ?? ""
                        )
                      : retrieveUserAccountQuery?.data?.username}
                  </Text>
                  <Text
                    style={[textRegular, styles.placeholdertxt]}
                    allowFontScaling={false}
                  >
                    {shortenString(
                      retrieveUserAccountQuery?.data?.address ?? ""
                    )}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        <View
          style={{
            marginTop: 8,
            borderWidth: 0.5,
            borderColor: colors.dividerlight,
            borderRadius: radius.md,
          }}
        >
          <AccountInfoCtr
            icon={
              <Feather
                name="refresh-ccw"
                size={20}
                color={colors.textprimary}
              />
            }
            title={`${formatFloatNumber(
              TX_GAS_FEE * EXCHANGE_RATE_USD * (tokenPriceQuery?.data || 0)
            )} Kes`}
            placeholder="Transaction Fee"
            onclick={() => feecallback()}
            islast
          />
        </View>

        <View style={bottomCtr}>
          <Button onPressButton={submit}>
            <Text
              style={[textBold, { fontSize: 14, color: colors.primary }]}
              allowFontScaling={false}
            >
              Send
            </Text>
          </Button>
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
  },
  absoluteimagectr: {
    position: "absolute",
    transform: [{ translateX: 35 }, { translateY: 35 }],
    padding: 4,
    borderWidth: 0.5,
    borderColor: colors.dividerlight,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
  },
  sender_receipient_ctr: {
    marginTop: 16,
    borderRadius: radius.md,
    borderWidth: 0.5,
    borderColor: colors.dividerlight,
  },
  sender_receipient: {
    padding: 6,
    justifyContent: "space-between",
  },
  sender_receipient_image: {
    width: 48,
    height: 48,
    borderRadius: 30,
  },
  emojictr: {
    width: 26,
    height: 26,
    gap: 0,
    position: "absolute",
    transform: [{ translateX: 26 }, { translateY: 14 }],
    borderWidth: 0.5,
    borderColor: colors.dividerlight,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
  },
  emoji: {
    textAlign: "center",
    textAlignVertical: "center",
  },
  placeholdertxt: {
    color: colors.textsecondary,
  },
  sender_ctr: {},
  receipient_ctr: {},
  direction: {
    width: 32,
    height: 32,
    borderWidth: 0.5,
    borderColor: colors.dividerlight,
    borderRadius: radius.sm,
  },
});
