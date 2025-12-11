import { Fragment } from "react";
import { StyleSheet, View, ToastAndroid } from "react-native";
import { useRouter } from "expo-router";
import * as Clipboard from "expo-clipboard";
import Ionicons from "@expo/vector-icons/Ionicons";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { useBottomSheet } from "@/hooks/usebottomsheet";
import { AddressDrawer } from "../account/AddressDrawer";
import { BottomSheet } from "../global/BottomSheet";
import { AccountInfoCtr } from "../account/AccountInfo";
import { colors } from "@/constants/colors";
import { storage } from "@/utils/storage";
import { sleep } from "@/utils/sleep";

type props = {} & ReturnType<typeof useBottomSheet>;

export const ReceiveDrawer = ({ isOpen, hideBottomSheet }: props) => {
  const router = useRouter();
  const addressBtmSheet = useBottomSheet();

  const address = storage.getString("accaddress");

  const copyAddress = async () => {
    await Clipboard.setStringAsync(address ?? "");
    ToastAndroid.show("Address copied to clipboard", ToastAndroid.LONG);
    hideBottomSheet();
    addressBtmSheet.openBottomSheet();
  };

  return (
    <Fragment>
      <BottomSheet
        isOpen={isOpen}
        onClose={hideBottomSheet}
        sheet_height={180}
        show_anchor={false}
      >
        <View style={styles.container}>
          <AccountInfoCtr
            icon={<Ionicons name="scan" size={24} color={colors.textprimary} />}
            title="Scan Me"
            placeholder="Reveal your Stacq QR Code"
            onclick={() => {
              hideBottomSheet();
              sleep(200).then(() => {
                router.push("/qrcode");
              });
            }}
            ctrsxstyles={styles.receivr}
          />

          <AccountInfoCtr
            icon={
              <MaterialIcons
                name="alternate-email"
                size={24}
                color={colors.textprimary}
              />
            }
            title="Address"
            placeholder="Copy your address"
            onclick={copyAddress}
            ctrsxstyles={styles.receivr}
          />

          <AccountInfoCtr
            icon={
              <MaterialCommunityIcons
                name="swap-horizontal-circle"
                size={24}
                color={colors.textprimary}
              />
            }
            title="Transfer to Stacq"
            placeholder="Move your funds from another wallet or network"
            onclick={() => {
              hideBottomSheet();
              sleep(200).then(() => {
                router.push("/bridge");
              });
            }}
            ctrsxstyles={styles.receivr}
            islast
          />
        </View>
      </BottomSheet>

      <AddressDrawer {...addressBtmSheet} />
    </Fragment>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "100%",
    height: "100%",
    paddingTop: 8,
  },
  receivr: {
    paddingLeft: 12,
  },
});
