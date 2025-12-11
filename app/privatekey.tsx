import { StyleSheet, Text, View } from "react-native";
import * as Clipboard from "expo-clipboard";
import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "@expo/vector-icons/Ionicons";
import Octicons from "@expo/vector-icons/Octicons";
import { Button } from "@/components/global/Buttons";
import {
  container,
  flexRow,
  radius,
  textBold,
  textLight,
  textRegular,
} from "@/constants/styles";
import { deriveStarkFromRawPrivateHex } from "@/helpers/stark";
import { storage } from "@/utils/storage";
import { colors } from "@/constants/colors";

export default function RevealPrivateKey() {
  const r_secretkey = storage.getString("r_secretkey");
  const { starkPrivateKey, starkPublicKey } = deriveStarkFromRawPrivateHex(
    r_secretkey!
  );

  const copyPrivateKey = async () => {
    await Clipboard.setStringAsync(starkPrivateKey);
  };

  const copyPublicKey = async () => {
    await Clipboard.setStringAsync(starkPublicKey);
  };

  return (
    <SafeAreaView style={container}>
      <Text
        style={[textBold, { marginTop: 48, fontSize: 16, textAlign: "center" }]}
        allowFontScaling={false}
      >
        Private Key
      </Text>

      <View style={[flexRow, { zIndex: 2, transform: [{ translateY: 10 }] }]}>
        <View
          style={[
            flexRow,
            {
              width: 32,
              height: 32,
              backgroundColor: colors.primary,
            },
          ]}
        >
          <Ionicons name="warning" size={30} color={colors.danger} />
        </View>
      </View>
      <View style={styles.infoctr}>
        <Text style={[textLight, { fontSize: 10 }]} allowFontScaling={false}>
          Your private key is the most important secret in your account.{"\n"}
          Anyone who has access to it can take full control of your funds.
        </Text>

        <Text
          style={[textLight, { marginTop: 6, fontSize: 10 }]}
          allowFontScaling={false}
        >
          Never share your private key with anyone.
        </Text>

        <Text
          style={[textLight, { marginTop: 6, fontSize: 10 }]}
          allowFontScaling={false}
        >
          Do not store it in plain text (e.g., on your phone, email, or cloud
          storage).
        </Text>

        <Text
          style={[textLight, { marginTop: 6, fontSize: 10 }]}
          allowFontScaling={false}
        >
          If your private key is exposed, your funds can be stolen instantly and
          cannot be recovered.
        </Text>
      </View>

      <View style={styles.keyctr}>
        <View style={{ padding: 8, paddingVertical: 10 }}>
          <Text
            style={[textBold, { fontSize: 10, color: colors.textsecondary }]}
            allowFontScaling={false}
          >
            Private Key
          </Text>
          <Text style={[textBold, { marginTop: 4 }]} allowFontScaling={false}>
            {starkPrivateKey}
          </Text>
        </View>

        <Button sxstyles={styles.custombtn} onPressButton={copyPrivateKey}>
          <Text style={textRegular} allowFontScaling={false}>
            Copy
          </Text>
          <Octicons name="copy" size={12} color={colors.textprimary} />
        </Button>
      </View>

      <View style={[styles.keyctr, { marginTop: 10 }]}>
        <View style={{ padding: 8, paddingVertical: 10 }}>
          <Text
            style={[textBold, { fontSize: 10, color: colors.textsecondary }]}
            allowFontScaling={false}
          >
            Public Key
          </Text>
          <Text style={[textBold, { marginTop: 4 }]} allowFontScaling={false}>
            {starkPublicKey}
          </Text>
        </View>

        <Button sxstyles={styles.custombtn} onPressButton={copyPublicKey}>
          <Text style={textRegular} allowFontScaling={false}>
            Copy
          </Text>
          <Octicons name="copy" size={12} color={colors.textprimary} />
        </Button>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  infoctr: {
    marginTop: -6,
    paddingTop: 20,
    borderStyle: "dashed",
    borderTopWidth: 1,
    borderTopColor: colors.dividerlight,
  },
  keyctr: {
    marginTop: 24,
    borderWidth: 0.5,
    borderRadius: radius.sm,
    borderColor: colors.dividerlight,
  },
  custombtn: {
    height: 38,
    borderTopRightRadius: 0,
    borderTopLeftRadius: 0,
    borderTopWidth: 0.5,
    borderTopColor: colors.dividerlight,
    backgroundColor: colors.primary,
  },
});
