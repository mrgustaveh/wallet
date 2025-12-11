import { useEffect, useCallback } from "react";
import { Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { PinDialog } from "@/components/auth/PinDialog";
import { useDialog } from "@/hooks/usedialog";
import { sleep } from "@/utils/sleep";
import { container, flexCol, textBold } from "@/constants/styles";
import { storage } from "@/utils/storage";

export default function Splash() {
  const router = useRouter();
  const pindialog = useDialog();

  const authenticated_callback = useCallback(async () => {
    const accaddress = storage.getString("accaddress");

    if (accaddress) {
      pindialog.openDialog();
    } else {
      sleep(1500).then(() => {
        router.replace("/splash");
      });
    }
  }, []);

  useEffect(() => {
    authenticated_callback();
  }, []);

  return (
    <SafeAreaView style={[container, flexCol]}>
      <Text style={[textBold, { fontSize: 48 }]} allowFontScaling={false}>
        Stacq.
      </Text>

      <PinDialog
        {...pindialog}
        dismissable={false}
        pinAuthSuccess={() => router.replace("/home")}
      />
    </SafeAreaView>
  );
}
