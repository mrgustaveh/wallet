import { useCallback, useEffect } from "react";
import { StyleSheet, Text, View, Switch } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import * as Application from "expo-application";
import Octicons from "@expo/vector-icons/Octicons";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useSession } from "@clerk/clerk-expo";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useStacqAuth } from "@/hooks/stacq/useStacqAuth";
import { useNotification } from "@/hooks/usenotifications";
import { useToast } from "@/hooks/usetoast";
import { useDialog } from "@/hooks/usedialog";
import { useBottomSheet } from "@/hooks/usebottomsheet";
import { AccountInfoCtr } from "@/components/account/AccountInfo";
import { PinDialog } from "@/components/auth/PinDialog";
import { RevealKeyDrawer } from "@/components/settings/RevealKeyDrawer";
import {
  bottomCtr,
  container,
  flexRow,
  radius,
  textBold,
  textLight,
  textRegular,
} from "@/constants/styles";
import { storage } from "@/utils/storage";
import { colors } from "@/constants/colors";

const settingsStateSchema = z.object({
  unhideWithPin: z.boolean(),
});

type SETTINGS_STATE_SCHEMA_TYPE = z.infer<typeof settingsStateSchema>;

export default function Settings() {
  const { session } = useSession();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    getDeviceNotificationToken,
    setupNotificationChannel,
    triggerLocalNotification,
  } = useNotification();
  const { showToast } = useToast();
  const changePinDialog = useDialog();
  const exportKeyDialog = useDialog();
  const unhidePinDialog = useDialog();
  const revealKeyBtmSheet = useBottomSheet();
  const { getAccountQuery, updateAccountMutation } = useStacqAuth({});

  const settings_state = useForm<SETTINGS_STATE_SCHEMA_TYPE>({
    resolver: zodResolver(settingsStateSchema),
    defaultValues: {
      unhideWithPin: false,
    },
  });

  const UNHIDE_WITH_PIN = settings_state.watch("unhideWithPin");

  const toggleUnhideWithPin = () => {
    const unhidewithpin = storage.getBoolean("unhidewithpin");

    if (unhidewithpin == null || unhidewithpin == undefined) {
      storage.set("unhidewithpin", true);
      settings_state.setValue("unhideWithPin", !UNHIDE_WITH_PIN);
    } else {
      unhidePinDialog.openDialog();
    }
  };

  const handlePushNotifications = async () => {
    try {
      const devicenotificationtoken = await getDeviceNotificationToken();

      if (getAccountQuery?.data?.notification_id) {
        updateAccountMutation
          .mutateAsync({
            sessionId: session?.id!,
            account_id: getAccountQuery?.data?.account_id,
            notification_id: null,
          })
          .then(() => {
            getAccountQuery.refetch();
            showToast("SUCCESS", "You disabled notifications");
          })
          .catch(() => {
            showToast("ERROR", "Failed to disable notifications");
          });
      } else {
        updateAccountMutation
          .mutateAsync({
            sessionId: session?.id!,
            account_id: getAccountQuery?.data?.account_id,
            notification_id: devicenotificationtoken,
          })
          .then(() => {
            showToast("SUCCESS", "You enabled notifications");

            setupNotificationChannel();
            triggerLocalNotification({
              title: "Hi 👋",
              body: "Notifications will look like this",
            });

            getAccountQuery.refetch();
          })
          .catch(() => {
            showToast("ERROR", "Failed to setup notifications");
          });
      }
    } catch (error) {
      showToast("ERROR", "Failed to setup notifications");
    }
  };

  const handleChangePin = () => {
    router.push("/changepin");
  };

  const handleExportPrivatekey = () => {
    router.push("/privatekey");
  };

  const unhidepin_callback = useCallback(() => {
    const unhidewithpin = storage.getBoolean("unhidewithpin");

    if (unhidewithpin == null || unhidewithpin == undefined) {
      settings_state.setValue("unhideWithPin", false);
    } else {
      settings_state.setValue("unhideWithPin", true);
    }
  }, [UNHIDE_WITH_PIN]);

  useEffect(() => {
    unhidepin_callback();
  }, [UNHIDE_WITH_PIN]);

  return (
    <SafeAreaView style={container}>
      <Text
        style={[textBold, { marginTop: 48, fontSize: 20, textAlign: "center" }]}
        allowFontScaling={false}
      >
        Settings
      </Text>

      <View style={{ marginTop: 32 }}>
        <Text
          style={[textLight, styles.settingsplaceholder]}
          allowFontScaling={false}
        >
          General
        </Text>

        <View style={styles.settingsctr}>
          <View style={[flexRow, { justifyContent: "space-between" }]}>
            <View style={{ flex: 1 }}>
              <AccountInfoCtr
                icon={
                  <Octicons
                    name="bell-fill"
                    size={20}
                    color={colors.textprimary}
                  />
                }
                title="Notifications"
                placeholder={
                  getAccountQuery?.data?.notification_id
                    ? "Disable notifications"
                    : "Enable notifications"
                }
                islast
                onclick={handlePushNotifications}
              />
            </View>

            <Switch
              trackColor={{
                false: colors.dividerlight,
                true: colors.dividerlight,
              }}
              thumbColor={
                getAccountQuery?.data?.notification_id
                  ? colors.success
                  : colors.secondary
              }
              ios_backgroundColor="#3e3e3e"
              value={getAccountQuery?.data?.notification_id ? true : false}
              onChange={handlePushNotifications}
            />
          </View>
        </View>
      </View>

      <View style={{ marginTop: 24 }}>
        <Text
          style={[textLight, styles.settingsplaceholder]}
          allowFontScaling={false}
        >
          Security
        </Text>

        <View style={styles.settingsctr}>
          <AccountInfoCtr
            icon={
              <MaterialIcons
                name="password"
                size={22}
                color={colors.textprimary}
              />
            }
            title="PIN"
            placeholder="Change PIN"
            onclick={() => changePinDialog.openDialog()}
          />

          <View style={[flexRow, { justifyContent: "space-between" }]}>
            <View style={{ flex: 1 }}>
              <AccountInfoCtr
                icon={
                  <Ionicons
                    name="eye-off"
                    size={20}
                    color={colors.textprimary}
                  />
                }
                title="Unhide balance with PIN"
                placeholder="Use your PIN to unhide your total balance"
                islast
                onclick={toggleUnhideWithPin}
              />
            </View>

            <Switch
              trackColor={{
                false: colors.dividerlight,
                true: colors.dividerlight,
              }}
              thumbColor={UNHIDE_WITH_PIN ? colors.success : colors.secondary}
              ios_backgroundColor="#3e3e3e"
              value={UNHIDE_WITH_PIN}
              onChange={toggleUnhideWithPin}
            />
          </View>
        </View>
      </View>

      <View style={{ marginTop: 24 }}>
        <Text
          style={[textLight, styles.settingsplaceholder]}
          allowFontScaling={false}
        >
          Advanced
        </Text>

        <View style={styles.settingsctr}>
          <AccountInfoCtr
            icon={
              <Ionicons name="folder" size={20} color={colors.textprimary} />
            }
            title="Private Key"
            placeholder="Reveal my private key"
            islast
            onclick={() => revealKeyBtmSheet.openBottomSheet()}
          />
        </View>
      </View>

      <View style={[bottomCtr, { bottom: insets.bottom }]}>
        <Text
          allowFontScaling={false}
          style={[
            textRegular,
            { textAlign: "center", color: colors.textsecondary },
          ]}
        >
          version {Application.nativeApplicationVersion} :{" "}
          {Application.nativeBuildVersion}
        </Text>
      </View>

      <PinDialog
        {...unhidePinDialog}
        dialogDescription="Disable PIN verifictaion to show your balance"
        pinAuthSuccess={() => {
          storage.delete("unhidewithpin");
          settings_state.setValue("unhideWithPin", !UNHIDE_WITH_PIN);
        }}
      />
      <PinDialog
        dialogDescription="Change my PIN"
        pinAuthSuccess={handleChangePin}
        {...changePinDialog}
      />
      <PinDialog
        dialogDescription="Reveal my private Key"
        pinAuthSuccess={handleExportPrivatekey}
        {...exportKeyDialog}
      />

      <RevealKeyDrawer
        onSubmitDrawer={() => exportKeyDialog.openDialog()}
        {...revealKeyBtmSheet}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  settingsplaceholder: {
    fontSize: 10,
    color: colors.textsecondary,
  },
  settingsctr: {
    marginTop: 6,
    borderWidth: 0.5,
    borderRadius: radius.md,
    borderColor: colors.dividerlight,
  },
});
