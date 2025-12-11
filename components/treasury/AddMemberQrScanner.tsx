import { Fragment, useCallback, useEffect, useState } from "react";
import { BackHandler, StyleSheet, Text, View } from "react-native";
import {
  CameraView,
  useCameraPermissions,
  BarcodeScanningResult,
} from "expo-camera";
import Entypo from "@expo/vector-icons/Entypo";
import { useTreasuryIdCtx } from "@/context/treasuryContext";
import { useHaptics } from "@/hooks/usehaptics";
import { useStacqAuth } from "@/hooks/stacq/useStacqAuth";
import { useDialog } from "@/hooks/usedialog";
import { stacAccount } from "@/helpers/stacapi/account";
import { useToast } from "@/hooks/usetoast";
import { Button } from "../global/Buttons";
import { LoadingDialog } from "../global/Dialog";
import { colors } from "@/constants/colors";
import { flexCol, textBold } from "@/constants/styles";

type props = {} & ReturnType<typeof useDialog>;

export const AddMemberQrScanner = ({ isOpen, hideDialog }: props) => {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanMeId, setScanMeId] = useState<string>("");

  const { impactLight } = useHaptics();
  const { showToast } = useToast();
  const { state: treasuryIdCtx, confirmAddAMemberBtmSheet } =
    useTreasuryIdCtx();
  const { retrieveUserAccountQuery } = useStacqAuth({ accountId: scanMeId });

  const handleQrCodeScanned = useCallback((res: BarcodeScanningResult) => {
    if (res?.data) {
      setScanMeId(res?.data);
      showToast("SUCCESS", "Getting user details, please wait...");
      impactLight();
    } else {
      showToast("ERROR", "Failed to scan QR code");
    }
  }, []);

  const userFoundcallback = useCallback(async () => {
    await retrieveUserAccountQuery.refetch();

    if (
      retrieveUserAccountQuery?.isFetched &&
      retrieveUserAccountQuery?.data?.address
    ) {
      setScanMeId("");
      treasuryIdCtx.setValue(
        "selectedAccounToadd",
        retrieveUserAccountQuery?.data
      );
      hideDialog();
      confirmAddAMemberBtmSheet.openBottomSheet();
    } else {
      setScanMeId("");
      showToast("ERROR", "We couldn't find that user, try again");
      hideDialog();
    }
  }, [scanMeId]);

  useEffect(() => {
    if (scanMeId !== "") {
      userFoundcallback();
    }
  }, [scanMeId]);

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

  if (isOpen && permission?.granted && scanMeId !== "") {
    return <LoadingDialog />;
  }

  if (!isOpen) return null;

  return (
    <Fragment>
      <CameraView
        style={[StyleSheet.absoluteFill, styles.container]}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
        onBarcodeScanned={handleQrCodeScanned}
      />
    </Fragment>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    zIndex: 20000,
  },
});
