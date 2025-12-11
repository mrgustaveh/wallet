import { StyleSheet, Text, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useBottomSheet } from "@/hooks/usebottomsheet";
import { Button } from "../global/Buttons";
import { BottomSheet } from "../global/BottomSheet";
import { bottomCtr, flexRow, textBold, textLight } from "@/constants/styles";
import { colors } from "@/constants/colors";

type Props = {
  onSubmitDrawer: () => void;
} & ReturnType<typeof useBottomSheet>;

export const RevealKeyDrawer = ({
  onSubmitDrawer,
  isOpen,
  hideBottomSheet,
}: Props) => {
  const onSubmit = () => {
    onSubmitDrawer();
    hideBottomSheet();
  };

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={hideBottomSheet}
      sheet_height={320}
      show_anchor={false}
    >
      <View style={styles.container}>
        <Text
          style={[textBold, { textAlign: "center" }]}
          allowFontScaling={false}
        >
          Reveal my private key
        </Text>
        <Text
          style={[textLight, { fontSize: 10, textAlign: "center" }]}
          allowFontScaling={false}
        >
          Are you sure you want to reveal your private key ?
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
            If your private key is exposed, your funds can be stolen instantly
            and cannot be recovered.
          </Text>
        </View>

        <View style={bottomCtr}>
          <Button onPressButton={onSubmit}>
            <Ionicons name="folder" size={20} color={colors.primary} />
            <Text
              style={[textBold, { color: colors.primary }]}
              allowFontScaling={false}
            >
              Reveal Private Key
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
    paddingTop: 16,
  },
  infoctr: {
    marginTop: -6,
    paddingTop: 20,
    borderStyle: "dashed",
    borderTopWidth: 1,
    borderTopColor: colors.dividerlight,
  },
});
