import { memo } from "react";
import { TouchableOpacity, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import Animated, { FadeInUp, FadeOutDown } from "react-native-reanimated";
import { useRouter } from "expo-router";
import { flexRow, textBold, textRegular } from "@/constants/styles";
import { transactionType } from "@/helpers/stacapi/transactions";
import { stacAccount } from "@/helpers/stacapi/account";
import { dateDistance } from "@/utils/dates";
import { blurhash } from "@/constants/imgblur";
import { colors } from "@/constants/colors";
import { formatFloatNumber, formatNumberSuffix } from "@/utils/format";
import { storage } from "@/utils/storage";

interface props {
  transaction: transactionType;
}

export const Activity = memo(
  ({ transaction }: props) => {
    const router = useRouter();

    const accaddress = storage.getString("accaddress");

    const sender: stacAccount = transaction?.sender as stacAccount;
    const receipient: stacAccount = transaction?.receipient as stacAccount;

    const userisSender: boolean = sender?.address === accaddress;

    const goToTxDetails = () => {
      router.push({
        pathname: "/activity",
        params: { txId: transaction?.tx_id! },
      });
    };

    return (
      <Animated.View entering={FadeInUp} exiting={FadeOutDown}>
        <TouchableOpacity
          onPress={goToTxDetails}
          style={[flexRow, styles.container]}
        >
          <View style={[flexRow, { justifyContent: "flex-start", gap: 8 }]}>
            <Image
              source={{
                uri: userisSender
                  ? receipient?.display_pic!
                  : sender?.display_pic!,
              }}
              placeholder={{ blurhash }}
              contentPosition="center"
              contentFit="fill"
              transition={1000}
              style={styles.image}
            />

            <View>
              <Text style={textBold} allowFontScaling={false}>
                {userisSender ? receipient?.username : sender?.username}
              </Text>
              <Text
                style={[
                  textRegular,
                  { fontSize: 10, color: colors.textsecondary },
                ]}
                allowFontScaling={false}
              >
                {dateDistance(transaction?.created)}
              </Text>
            </View>
          </View>

          <View>
            <Text
              style={[textBold, { textAlign: "right" }]}
              allowFontScaling={false}
            >
              {userisSender ? "-" : "+"}{" "}
              {formatNumberSuffix(
                Math.floor(
                  transaction?.amount *
                    transaction?.tokenprice *
                    transaction?.exchangerate
                )
              )}{" "}
              KES
            </Text>
            <Text
              style={[
                textRegular,
                {
                  fontSize: 10,
                  color: colors.textsecondary,
                  textAlign: "right",
                },
              ]}
              allowFontScaling={false}
            >
              {formatNumberSuffix(formatFloatNumber(transaction?.amount))} USDC
            </Text>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  },
  (prevProps, nextProps) => {
    return prevProps.transaction.tx_id === nextProps.transaction.tx_id;
  }
);

const styles = StyleSheet.create({
  container: {
    paddingVertical: 6,
    justifyContent: "space-between",
  },
  image: {
    width: 40,
    height: 40,
    borderRadius: 30,
  },
});
