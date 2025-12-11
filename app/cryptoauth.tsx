import { useCallback, useEffect } from "react";
import { View, Text } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useSession, useUser, useAuth } from "@clerk/clerk-expo";
import { useStacqAuth } from "@/hooks/stacq/useStacqAuth";
import { useToast } from "@/hooks/usetoast";
import { useDialog } from "@/hooks/usedialog";
import { NumericKeyboard } from "@/components/global/Keyboard";
import { PinIndicator } from "@/components/global/PinIndicator";
import { PinDialog } from "@/components/auth/PinDialog";
import { LoadingDialog } from "@/components/global/Dialog";
import {
  generateRawPrivateKeyHex,
  createEncryptedBackupBlob,
  decryptBackupBlob,
  hashPlainText,
  EncryptedWalletBlob,
} from "@/helpers/crypto";
import { deployAccountContract, retrieveAccountAddress } from "@/helpers/stark";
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

export default function CryptoAuth() {
  const router = useRouter();
  const { session, isLoaded } = useSession();
  const { userId, isSignedIn } = useAuth();
  const { user } = useUser();
  const pinVerificationDialog = useDialog();
  const { showToast } = useToast();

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

  const { getUserQuery, createUserMutation, createAccountMutation } =
    useStacqAuth({});

  const PIN = auth_state.watch("pin");
  const RETYPED_PIN = auth_state.watch("retypedPin");
  const WATCHING = auth_state.watch("watching");
  const SHOULD_RESET_KEYBOARD = auth_state.watch("shouldResetKeyboard");
  const PROCESSING = auth_state.watch("processing");

  const onPinVerificationSuccess = async (pinstr: string) => {
    const rPin = textencoder.encode(userId + pinstr);

    const keyBlob: EncryptedWalletBlob = JSON.parse(getUserQuery?.data?.blob!);
    const rPrivateKey = await decryptBackupBlob(keyBlob, rPin);
    const { OZcontractAddress } = retrieveAccountAddress({
      rawPrivateKey: rPrivateKey,
    });

    storage.set("s_pinhash", getUserQuery?.data?.phrase_blob!);
    storage.set("r_secretkey", rPrivateKey);
    storage.set("accaddress", OZcontractAddress);
    showToast("SUCCESS", "You signed in successfully");

    router.replace("/home");
  };

  const retypePinCallback = useCallback(async () => {
    if (RETYPED_PIN.length == 6) {
      if (PIN == RETYPED_PIN) {
        showToast("SUCCESS", "Setting things up, please wait...");
        auth_state.setValue("processing", true);
        auth_state.setValue("shouldResetKeyboard", !SHOULD_RESET_KEYBOARD);

        try {
          const rPrivateKey = generateRawPrivateKeyHex();
          const pinHash = await hashPlainText(userId + PIN);
          const rPin = textencoder.encode(userId + PIN);

          const rKeyBlob = await createEncryptedBackupBlob(rPrivateKey, rPin);

          deployAccountContract({
            rawPrivateKey: rPrivateKey,
          })
            .then(async (res) => {
              storage.set("s_pinhash", pinHash);
              storage.set("r_secretkey", rPrivateKey);
              storage.set("accaddress", res.contract_address);

              await createUserMutation.mutateAsync({
                sessionId: session?.id!,
                blob: JSON.stringify(rKeyBlob),
                phrase_blob: pinHash,
              });

              await createAccountMutation.mutateAsync({
                sessionId: session?.id!,
                address: res.contract_address,
                display_pic: user?.imageUrl ?? "",
                username: `user${res?.contract_address?.slice(-4)}`,
              });

              router.replace("/home");
            })
            .catch((err) => {
              auth_state.setValue("processing", false);
              showToast("ERROR", "An unexpected error occurred, try again");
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
      auth_state.setValue("shouldResetKeyboard", true);
      auth_state.setValue("watching", "retypedin");
    }
  }, [PIN]);

  useEffect(() => {
    pinCallCallback();
  }, [PIN]);

  useEffect(() => {
    retypePinCallback();
  }, [RETYPED_PIN]);

  useEffect(() => {
    if (isLoaded && isSignedIn && session && getUserQuery?.data?.blob) {
      storage.set("s_pinhash", getUserQuery?.data?.phrase_blob);
      pinVerificationDialog.openDialog();
    }
  }, [
    isLoaded,
    isSignedIn,
    session,
    getUserQuery?.data,
    getUserQuery?.isPending,
  ]);

  return (
    <SafeAreaView style={container}>
      <View style={[flexCol, { marginTop: 48, gap: 0 }]}>
        <Text style={[textBold, { fontSize: 16 }]} allowFontScaling={false}>
          Create a PIN
        </Text>
        <Text style={textRegular} allowFontScaling={false}>
          {WATCHING == "pin"
            ? "Create a PIN to secure your account"
            : "Re-enter your PIN"}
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
          Creating a PIN
        </Text>
        <Text style={textRegular} allowFontScaling={false}>
          Please make sure you choose a PIN you will remember as Stacq can't
          help you recover it.{"\n"}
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

      <PinDialog
        {...pinVerificationDialog}
        dialogDescription="Use your PIN to access to your account"
        pinAuthSuccess={(pinStr) => onPinVerificationSuccess(pinStr!)}
      />

      {(!isLoaded ||
        getUserQuery?.isPending ||
        createUserMutation?.isPending ||
        createAccountMutation?.isPending ||
        PROCESSING) && <LoadingDialog message="Please wait..." />}
    </SafeAreaView>
  );
}
