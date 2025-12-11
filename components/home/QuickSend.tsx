import { memo } from "react";
import { TouchableOpacity, StyleSheet, Text } from "react-native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { transactionType } from "@/helpers/stacapi/transactions";
import { stacAccount } from "@/helpers/stacapi/account";
import { blurhash } from "@/constants/imgblur";
import { colors } from "@/constants/colors";
import { flexCol, radius, textBold } from "@/constants/styles";
import { shortenString } from "@/utils/string";

interface props {
  transaction: transactionType;
}

export const QuickSend = memo(
  ({ transaction }: props) => {
    const router = useRouter();
    const receipient: stacAccount = transaction?.receipient as stacAccount;

    return (
      <TouchableOpacity
        onPress={() =>
          router.push({
            pathname: "/send",
            params: { receipient: receipient.account_id },
          })
        }
        style={[flexCol, { gap: 0, marginRight: 16 }]}
      >
        <Image
          source={{ uri: receipient?.display_pic! }}
          placeholder={{ blurhash }}
          contentPosition="center"
          contentFit="fill"
          transition={1000}
          style={styles.image}
        />

        <Text style={textBold} allowFontScaling={false}>
          {shortenString(receipient?.username!, {
            leading: 4,
            trailing: 1,
            delimiter: "..",
          })}
        </Text>
      </TouchableOpacity>
    );
  },
  (prevProps, nextProps) => {
    return prevProps.transaction.tx_id === nextProps.transaction.tx_id;
  }
);

const styles = StyleSheet.create({
  image: {
    width: 48,
    height: 48,
    borderRadius: 30,
  },
  emojictr: {
    width: 28,
    height: 28,
    position: "absolute",
    transform: [{ translateX: 20 }, { translateY: 20 }],
    borderWidth: 0.5,
    borderColor: colors.dividerlight,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
  },
});
