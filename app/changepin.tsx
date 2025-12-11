import { useCallback, useEffect } from "react";
import { View, Text } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useSession, useAuth } from "@clerk/clerk-expo";
import { useStacqAuth } from "@/hooks/stacq/useStacqAuth";
import { useToast } from "@/hooks/usetoast";
import { NumericKeyboard } from "@/components/global/Keyboard";
import { PinIndicator } from "@/components/global/PinIndicator";
import { LoadingDialog } from "@/components/global/Dialog";
import { createEncryptedBackupBlob, hashPlainText } from "@/helpers/crypto";
import { storage } from "@/utils/storage";
import { container, flexCol, textBold, textRegular } from "@/constants/styles";
import { colors } from "@/constants/colors";

const authStateSchema = z.object({
  pin: z.string().max(6),
  retypedPin: z.string().max(6),
  watching: z.enum(["pin", "retypedin"]),
  processing: z.boolean(),
  shouldResetKeyboard: z.boolean(),
});

type AUTH_STATE_SCHEMA = z.infer<typeof authStateSchema>;

export default function ChangePin() {
  const router = useRouter();
  const { session } = useSession();
  const { userId } = useAuth();
  const { showToast } = useToast();
  const { updateUserMutation, getUserQuery } = useStacqAuth({});

  const textencoder = new TextEncoder();

  const auth_state = useForm<AUTH_STATE_SCHEMA>({
    resolver: zodResolver(authStateSchema),
    defaultValues: {
      pin: "",
      retypedPin: "",
      watching: "pin",
      processing: false,
      shouldResetKeyboard: false,
    },
  });

  const PIN = auth_state.watch("pin");
  const RETYPED_PIN = auth_state.watch("retypedPin");
  const WATCHING = auth_state.watch("watching");
  const PROCESSING = auth_state.watch("processing");
  const SHOULD_RESET_KEYBOARD = auth_state.watch("shouldResetKeyboard");

  const retypePinCallback = useCallback(async () => {
    if (RETYPED_PIN.length == 6) {
      if (PIN == RETYPED_PIN) {
        showToast("SUCCESS", "Please wait...");
        auth_state.setValue("processing", true);

        try {
          auth_state.setValue("processing", true);
          const rPin = textencoder.encode(userId + PIN);
          const pinHash = await hashPlainText(userId + PIN);

          const rPrivateKey = storage.getString("r_secretkey");
          const newBackupBlocb = await createEncryptedBackupBlob(
            rPrivateKey!,
            rPin
          );

          updateUserMutation
            .mutateAsync({
              sessionId: session?.id!,
              blob: JSON.stringify(newBackupBlocb),
              phrase_blob: pinHash,
              user_id: getUserQuery?.data?.user_id,
            })
            .then(() => {
              storage.set("s_pinhash", pinHash);
              showToast("SUCCESS", "PIN changed successfully");

              router.back();
            });
        } catch (err) {
          showToast("ERROR", "An unexpected error occurred, try again");
        }
      } else {
        auth_state.reset();
        showToast("ERROR", "PIN confirmation failed, try again...");
      }
    }
  }, [RETYPED_PIN]);

  const pinCallCallback = useCallback(() => {
    if (PIN.length == 6) {
      auth_state.setValue("shouldResetKeyboard", !SHOULD_RESET_KEYBOARD);
      auth_state.setValue("watching", "retypedin");
    }
  }, [PIN]);

  useEffect(() => {
    pinCallCallback();
  }, [PIN]);

  useEffect(() => {
    retypePinCallback();
  }, [RETYPED_PIN]);

  return (
    <SafeAreaView style={container}>
      <View style={[flexCol, { marginTop: 48, gap: 0 }]}>
        <Text style={[textBold, { fontSize: 16 }]} allowFontScaling={false}>
          Change PIN
        </Text>
        <Text style={textRegular} allowFontScaling={false}>
          {WATCHING == "pin" ? "Enter a new PIN" : "Re-enter your PIN"}
        </Text>
      </View>

      <View style={{ marginTop: 32 }}>
        <PinIndicator pin={WATCHING == "pin" ? PIN : RETYPED_PIN} />
      </View>

      <View style={{ marginTop: 56 }}>
        <Text
          style={[
            textBold,
            {
              textDecorationLine: "underline",
              textDecorationStyle: "solid",
              textDecorationColor: colors.textprimary,
              fontSize: 14,
            },
          ]}
          allowFontScaling={false}
        >
          Changing your PIN
        </Text>
        <Text style={textRegular} allowFontScaling={false}>
          Please make sure you choose a PIN you will remember {"\n"}since Stacq
          can't help you recover it.{"\n"}
          Avoid using common PINs such as 000000 or 123456.
        </Text>
      </View>

      <NumericKeyboard
        visible
        disableperiod
        kbvaluemaxlen={6}
        onValueChange={(kbValue) => {
          WATCHING == "pin"
            ? auth_state.setValue("pin", kbValue)
            : auth_state.setValue("retypedPin", kbValue);
        }}
        shouldreset={SHOULD_RESET_KEYBOARD}
      />

      {(getUserQuery?.isPending ||
        updateUserMutation?.isPending ||
        PROCESSING) && <LoadingDialog message="Please wait..." />}
    </SafeAreaView>
  );
}
