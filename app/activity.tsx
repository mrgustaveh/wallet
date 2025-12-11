import {
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams } from "expo-router";
import { Image } from "expo-image";
import * as WebBrowser from "expo-web-browser";
import Animated, { FadeInUp } from "react-native-reanimated";
import Ionicons from "@expo/vector-icons/Ionicons";
import Feather from "@expo/vector-icons/Feather";
import { useTransactions } from "@/hooks/stacq/useTransactions";
import { LoadingContainer } from "@/components/global/LoadingContainer";
import {
  container,
  flexCol,
  flexRow,
  radius,
  textBold,
  textRegular,
} from "@/constants/styles";
import { storage } from "@/utils/storage";
import { stacAccount } from "@/helpers/stacapi/account";
import { colors } from "@/constants/colors";
import { formatFloatNumber, formatNumberSuffix } from "@/utils/format";
import { blurhash, ASSETS_IMAGES } from "@/constants/imgblur";
import { formatDateToStr } from "@/utils/dates";
import { shortenString } from "@/utils/string";

export default function TransactionActivity() {
  const { txId } = useLocalSearchParams<{ txId: string }>();
  const { retreievTransactionQuery } = useTransactions({
    transactionId: txId,
  });

  const accaddress = storage.getString("accaddress");

  const transaction = retreievTransactionQuery?.data;
  const sender: stacAccount = transaction?.sender as stacAccount;
  const receipient: stacAccount = transaction?.receipient as stacAccount;

  const userisSender: boolean = sender?.address === accaddress;
  const userisReceipient: boolean = receipient?.address === accaddress;

  const launchExplorer = async () => {
    const exlporerUrl = `https://sepolia.voyager.online/tx/${transaction?.transaction_hash}`;

    await WebBrowser.openBrowserAsync(exlporerUrl);
  };

  return (
    <SafeAreaView style={container}>
      <ScrollView style={{ flex: 1 }}>
        <View style={[flexRow, { marginTop: 48 }]}>
          {userisSender ? (
            <Ionicons
              name="arrow-up-circle"
              size={120}
              color={colors.brandlight}
            />
          ) : (
            <Ionicons
              name="arrow-down-circle"
              size={120}
              color={colors.brandlight}
            />
          )}

          <View style={styles.absoluteimagectr}>
            <Image
              source={{ uri: ASSETS_IMAGES.usdc }}
              placeholder={{ blurhash }}
              contentPosition="center"
              contentFit="fill"
              transition={1000}
              style={{
                width: 30,
                height: 30,
                borderRadius: 60,
              }}
            />
          </View>
        </View>

        {!retreievTransactionQuery?.isPending && (
          <Animated.View entering={FadeInUp} style={[flexCol, { gap: 0 }]}>
            <Text
              style={[textBold, { fontSize: 40, textAlign: "center" }]}
              allowFontScaling={false}
            >
              {userisSender ? "-" : "+"}
              {formatNumberSuffix(transaction?.amountkes ?? 0)}
              <Text
                style={[textRegular, { fontSize: 10 }]}
                allowFontScaling={false}
              >
                KES
              </Text>
            </Text>
            <Text
              style={[
                textRegular,
                { textAlign: "center", color: colors.textsecondary },
              ]}
              allowFontScaling={false}
            >
              {formatFloatNumber(formatFloatNumber(transaction?.amount ?? 0))}{" "}
              USDC
            </Text>
          </Animated.View>
        )}

        {!retreievTransactionQuery?.isPending && (
          <Animated.View
            entering={FadeInUp}
            style={[flexRow, { marginTop: 4 }]}
          >
            <Ionicons name="calendar" size={12} color={colors.textsecondary} />
            <Text
              style={[textRegular, { color: colors.textsecondary }]}
              allowFontScaling={false}
            >
              {formatDateToStr(transaction?.created ?? "")}
            </Text>
          </Animated.View>
        )}

        {!retreievTransactionQuery?.isPending && (
          <Animated.View
            entering={FadeInUp}
            style={styles.sender_receipient_ctr}
          >
            <View style={[flexRow, styles.sender_receipient]}>
              <View style={styles.sender_ctr}>
                <Text
                  style={[textBold, styles.placeholdertxt]}
                  allowFontScaling={false}
                >
                  From {userisSender && "(You)"}
                </Text>

                <View style={[flexRow, { marginTop: 4, gap: 8 }]}>
                  <View style={[flexRow, { justifyContent: "flex-start" }]}>
                    <Image
                      source={{
                        uri: sender?.display_pic!,
                      }}
                      placeholder={{ blurhash }}
                      contentPosition="center"
                      contentFit="fill"
                      transition={1000}
                      style={styles.sender_receipient_image}
                    />
                    <View style={[flexRow, styles.emojictr]}>
                      <Text style={styles.emoji} allowFontScaling={false}>
                        {sender?.display_emoji}
                      </Text>
                    </View>
                  </View>

                  <View>
                    <Text style={textBold} allowFontScaling={false}>
                      {sender?.username?.length! > 12
                        ? shortenString(sender?.username ?? "", {
                            leading: 8,
                            trailing: 2,
                          })
                        : sender?.username}
                    </Text>
                    <Text
                      style={[textRegular, styles.placeholdertxt]}
                      allowFontScaling={false}
                    >
                      {shortenString(sender?.address ?? "")}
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
                  To {userisReceipient && "(You)"}
                </Text>

                <View style={[flexRow, { marginTop: 4, gap: 8 }]}>
                  <View style={[flexRow, { justifyContent: "flex-start" }]}>
                    <Image
                      source={{
                        uri: receipient?.display_pic!,
                      }}
                      placeholder={{ blurhash }}
                      contentPosition="center"
                      contentFit="fill"
                      transition={1000}
                      style={styles.sender_receipient_image}
                    />
                    <View style={[flexRow, styles.emojictr]}>
                      <Text style={styles.emoji} allowFontScaling={false}>
                        {receipient?.display_emoji}
                      </Text>
                    </View>
                  </View>

                  <View>
                    <Text style={textBold} allowFontScaling={false}>
                      {receipient?.username?.length! > 12
                        ? shortenString(receipient?.username ?? "", {
                            leading: 8,
                            trailing: 2,
                          })
                        : receipient?.username}
                    </Text>
                    <Text
                      style={[textRegular, styles.placeholdertxt]}
                      allowFontScaling={false}
                    >
                      {shortenString(receipient?.address ?? "")}
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            <TouchableOpacity
              onPress={launchExplorer}
              style={[flexRow, styles.explorer]}
            >
              <View style={{ paddingVertical: 6 }}>
                <Text style={textBold} allowFontScaling={false}>
                  Verify transaction
                </Text>
                <Text
                  style={[textRegular, styles.placeholdertxt]}
                  allowFontScaling={false}
                >
                  {shortenString(transaction?.transaction_hash ?? "", {
                    leading: 6,
                    trailing: 8,
                  })}
                </Text>
              </View>

              <View
                style={[
                  flexRow,
                  {
                    height: "100%",
                    paddingHorizontal: 10,
                    borderLeftWidth: 0.5,
                    borderLeftColor: colors.dividerlight,
                  },
                ]}
              >
                <Feather name="arrow-up-right" size={20} color={colors.brand} />
              </View>
            </TouchableOpacity>
          </Animated.View>
        )}
      </ScrollView>

      {retreievTransactionQuery?.isPending && <LoadingContainer />}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  absoluteimagectr: {
    position: "absolute",
    transform: [{ translateX: 30 }, { translateY: 30 }],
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
  explorer: {
    marginTop: 6,
    padding: 6,
    paddingVertical: 0,
    borderTopWidth: 0.5,
    borderTopColor: colors.dividerlight,
    justifyContent: "space-between",
  },
});
