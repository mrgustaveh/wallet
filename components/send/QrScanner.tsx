import { useCallback, useEffect } from "react";
import { BackHandler, StyleSheet, Text, View } from "react-native";
import {
  CameraView,
  useCameraPermissions,
  BarcodeScanningResult,
} from "expo-camera";
import Entypo from "@expo/vector-icons/Entypo";
import { useSendCtx } from "@/context/sendContext";
import { useHaptics } from "@/hooks/usehaptics";
import { useDialog } from "@/hooks/usedialog";
import { useToast } from "@/hooks/usetoast";
import { Button } from "../global/Buttons";
import { colors } from "@/constants/colors";
import { flexCol, textBold } from "@/constants/styles";

type props = {} & ReturnType<typeof useDialog>;

export const QrScanner = ({ isOpen, hideDialog }: props) => {
  const [permission, requestPermission] = useCameraPermissions();
  const { impactLight } = useHaptics();
  const { showToast } = useToast();
  const { state: send_state } = useSendCtx();

  const handleQrCodeScanned = useCallback((res: BarcodeScanningResult) => {
    if (res?.data) {
      showToast("SUCCESS", "Getting user details, please wait");
      send_state.setValue("selectReceipientId", res?.data);
      impactLight();
      hideDialog();
    } else {
      showToast("ERROR", "Failed to scan QR code");
    }
  }, []);

  useEffect(() => {
    if (isOpen && !permission?.granted) {
      showToast("ERROR", "Camera permission required");
      requestPermission();
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      const subscription = BackHandler.addEventListener(
        "hardwareBackPress",
        () => {
          hideDialog();
          return true;
        }
      );

      return () => {
        subscription.remove();
      };
    }
  }, [isOpen]);

  if (isOpen && !permission?.granted) {
    return (
      <View
        style={[
          StyleSheet.absoluteFill,
          flexCol,
          styles.container,
          { backgroundColor: colors.textprimary },
        ]}
      >
        <Text
          style={[textBold, { color: colors.primary, textAlign: "center" }]}
          allowFontScaling={false}
        >
          To scan the receipient's Scan me QR Code,
          {"\n"}
          you need to grant permission to use the camera
        </Text>
        <Button
          onPressButton={requestPermission}
          sxstyles={{ width: "90%", marginTop: 8 }}
        >
          <Entypo name="camera" size={20} color={colors.primary} />
          <Text
            style={[textBold, { color: colors.primary }]}
            allowFontScaling={false}
          >
            Allow Camera Access
          </Text>
        </Button>
      </View>
    );
  }

  if (!isOpen) return null;

  return (
    <CameraView
      style={[StyleSheet.absoluteFill, styles.container]}
      facing="back"
      barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
      onBarcodeScanned={handleQrCodeScanned}
    />
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    zIndex: 20000,
  },
});
