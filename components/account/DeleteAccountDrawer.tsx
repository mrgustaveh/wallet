import { StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useBottomSheet } from "@/hooks/usebottomsheet";
import { Button } from "../global/Buttons";
import { BottomSheet } from "../global/BottomSheet";
import { bottomCtr, flexRow, textBold, textLight } from "@/constants/styles";
import { colors } from "@/constants/colors";

type Props = {
  onSubmitDrawer: () => void;
} & ReturnType<typeof useBottomSheet>;

export const DeleteAccountDrawer = ({
  onSubmitDrawer,
  isOpen,
  hideBottomSheet,
}: Props) => {
  const router = useRouter();

  const onSubmit = () => {
    onSubmitDrawer();
    hideBottomSheet();
  };

  const onExportKey = () => {
    hideBottomSheet();
    router.push("/settings");
  };

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={hideBottomSheet}
      sheet_height={300}
      show_anchor={false}
    >
      <View style={styles.container}>
        <Text
          style={[textBold, { textAlign: "center" }]}
          allowFontScaling={false}
        >
          Delete my account
        </Text>
        <Text
          style={[textLight, { fontSize: 10, textAlign: "center" }]}
          allowFontScaling={false}
        >
          Are you sure you want to delete your account ?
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
            Deleting your Stacq account won't delete your wallet.
          </Text>

          <Text
            style={[textLight, { marginTop: 4, fontSize: 10 }]}
            allowFontScaling={false}
          >
            Before deleting your account, make sure you export your private key.
            This will allow you to access your funds outside of Stacq.
          </Text>

          <Text
            style={[textBold, styles.export]}
            allowFontScaling={false}
            onPress={onExportKey}
          >
            Export My Private Key
          </Text>
        </View>

        <View style={bottomCtr}>
          <Button onPressButton={onSubmit}>
            <Ionicons name="trash-outline" size={20} color={colors.primary} />
            <Text
              style={[textBold, { color: colors.primary }]}
              allowFontScaling={false}
            >
              Delete My Account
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
  export: {
    marginTop: 14,
    paddingTop: 8,
    borderStyle: "dashed",
    borderTopWidth: 1,
    borderTopColor: colors.dividerlight,
    textDecorationLine: "underline",
    textDecorationColor: colors.brand,
    color: colors.brand,
  },
});
