import { useCallback, useEffect } from "react";
import { View, Text, StyleSheet, BackHandler } from "react-native";
import Animated, { FadeInDown, FadeOutDown } from "react-native-reanimated";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useAuth } from "@clerk/clerk-expo";
import { useToast } from "@/hooks/usetoast";
import { NumericKeyboard } from "@/components/global/Keyboard";
import { PinIndicator } from "@/components/global/PinIndicator";
import { useDialog } from "@/hooks/usedialog";
import { hashPlainText } from "@/helpers/crypto";
import { storage } from "@/utils/storage";
import { flexCol, textBold, textRegular } from "@/constants/styles";
import { colors } from "@/constants/colors";

const pinAuthStateSchema = z.object({
  pin: z.string().max(6),
  shouldResetKeyboard: z.boolean(),
});

type PIN_AUTH_STATE_SCHEMA = z.infer<typeof pinAuthStateSchema>;

type Props = {
  pinAuthSuccess: (pinStr?: string) => void;
  dialogDescription?: string;
  dismissable?: boolean;
} & ReturnType<typeof useDialog>;

export const PinDialog = ({
  isOpen,
  hideDialog,
  pinAuthSuccess,
  dialogDescription = "Use your PIN to access your account",
  dismissable = true,
}: Props) => {
  const { userId } = useAuth();
  const { showToast } = useToast();

  const s_pinhash = storage.getString("s_pinhash");

  const auth_state = useForm<PIN_AUTH_STATE_SCHEMA>({
    resolver: zodResolver(pinAuthStateSchema),
    defaultValues: {
      pin: "",
      shouldResetKeyboard: false,
    },
  });

  const PIN = auth_state.watch("pin");
  const SHOULD_RESET_KEYBOARD = auth_state.watch("shouldResetKeyboard");

  const pinCallCallback = useCallback(async () => {
    if (PIN.length == 6) {
      auth_state.setValue("shouldResetKeyboard", !SHOULD_RESET_KEYBOARD);

      const pinHash = await hashPlainText(userId + PIN);

      if (pinHash === s_pinhash) {
        auth_state.reset();
        hideDialog();
        pinAuthSuccess(PIN);
      } else {
        auth_state.reset();
        showToast("ERROR", "PIN verification failed, try again...");
      }
    }
  }, [PIN]);

  useEffect(() => {
    pinCallCallback();
  }, [PIN]);

  useEffect(() => {
    if (isOpen && dismissable) {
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
  }, [isOpen, dismissable]);

  if (!isOpen) return null;

  return (
    <Animated.View
      entering={FadeInDown}
      exiting={FadeOutDown}
      style={[StyleSheet.absoluteFill, styles.container]}
    >
      <View style={[flexCol, { marginTop: 48, gap: 0 }]}>
        <Text style={[textBold, { fontSize: 16 }]} allowFontScaling={false}>
          Enter your PIN
        </Text>
        <Text style={textRegular} allowFontScaling={false}>
          {dialogDescription}
        </Text>
      </View>

      <View style={{ marginTop: 32 }}>
        <PinIndicator pin={PIN} />
      </View>

      <NumericKeyboard
        visible={isOpen}
        disableperiod
        kbvaluemaxlen={6}
        onValueChange={(kbValue) => {
          auth_state.setValue("pin", kbValue);
        }}
        shouldreset={SHOULD_RESET_KEYBOARD}
      />
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.primary,
    zIndex: 10000,
  },
});
