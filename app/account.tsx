import {
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Text,
  View,
  ToastAndroid,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { Image } from "expo-image";
import * as Clipboard from "expo-clipboard";
import Ionicons from "@expo/vector-icons/Ionicons";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import AntDesign from "@expo/vector-icons/AntDesign";
import { useAuth, useSession } from "@clerk/clerk-expo";
import { useRouter } from "expo-router";
import { useToast } from "@/hooks/usetoast";
import { useStacqAuth } from "@/hooks/stacq/useStacqAuth";
import { useDialog } from "@/hooks/usedialog";
import { useBottomSheet } from "@/hooks/usebottomsheet";
import { Button } from "@/components/global/Buttons";
import { AccountInfoCtr } from "@/components/account/AccountInfo";
import { PinDialog } from "@/components/auth/PinDialog";
import { DeleteAccountDrawer } from "@/components/account/DeleteAccountDrawer";
import { AddressDrawer } from "@/components/account/AddressDrawer";
import {
  bottomCtr,
  container,
  flexRow,
  radius,
  textBold,
  textRegular,
} from "@/constants/styles";
import { colors } from "@/constants/colors";
import { blurhash } from "@/constants/imgblur";
import { storage } from "@/utils/storage";
import { shortenString } from "@/utils/string";

export default function Account() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { signOut } = useAuth();
  const { session } = useSession();
  const { showToast } = useToast();
  const deleteAccountBtmSheet = useBottomSheet();
  const addressBtmSheet = useBottomSheet();
  const deleteAccountPinDialog = useDialog();

  const accaddress = storage.getString("accaddress");

  const { getAccountQuery, deleteUserMutation, getUserQuery } = useStacqAuth(
    {}
  );

  const onSignOut = async () => {
    try {
      await signOut();
      storage.clearAll();
      router.replace("/clerkauth");
    } catch (error) {
      showToast("ERROR", "An unexpected error occurred, try again");
    }
  };

  const onUpdateAccount = () => {
    router.push({
      pathname: "/updateaccount",
      params: { accountId: getAccountQuery?.data?.account_id },
    });
  };

  const copyAddress = async () => {
    await Clipboard.setStringAsync(getAccountQuery?.data?.address ?? "");
    ToastAndroid.show("Address copied to clipboard", ToastAndroid.LONG);
    addressBtmSheet.openBottomSheet();
  };

  const handleDeleteAccount = () => {
    deleteUserMutation
      .mutateAsync({
        sessionId: session?.id ?? "",
        user_id: getUserQuery?.data?.user_id,
      })
      .then(() => {
        storage.clearAll();
        showToast("SUCCESS", "Account deleted successfully");
        router.replace("/splash");
      })
      .catch(() => {
        showToast("ERROR", "An unexpected eror ocurred, try again");
      });
  };

  return (
    <SafeAreaView style={container}>
      <ScrollView style={{ flex: 1 }}>
        <View style={[flexRow, { marginTop: 64 }]}>
          <TouchableOpacity onPress={onUpdateAccount}>
            <Image
              source={{ uri: getAccountQuery?.data?.display_pic ?? "" }}
              placeholder={{ blurhash }}
              contentPosition="center"
              contentFit="fill"
              transition={1000}
              style={{
                width: 120,
                height: 120,
                borderRadius: 60,
              }}
            />
          </TouchableOpacity>
          <View style={[flexRow, styles.emojictr]}>
            <Text
              style={{
                fontSize: 18,
                textAlign: "center",
                textAlignVertical: "center",
              }}
              allowFontScaling={false}
            >
              {getAccountQuery?.data?.display_emoji}
            </Text>
          </View>
        </View>

        <View style={styles.infoctr}>
          <AccountInfoCtr
            title={
              getAccountQuery?.data?.username
                ? getAccountQuery?.data?.username
                : "Add a username"
            }
            placeholder="Username"
            icon={
              <MaterialCommunityIcons
                name="pencil-circle"
                size={26}
                color={colors.textprimary}
              />
            }
            onclick={onUpdateAccount}
          />
          <AccountInfoCtr
            title={shortenString(accaddress ?? "")}
            placeholder="Click to copy your wallet address"
            icon={
              <MaterialIcons
                name="alternate-email"
                size={24}
                color={colors.textprimary}
              />
            }
            islast
            onclick={copyAddress}
          />
        </View>

        <View style={[styles.infoctr, { marginTop: 16 }]}>
          <AccountInfoCtr
            title="Learn"
            placeholder="Learn more about Stacq, blockchain & cryptocurrencies"
            icon={
              <AntDesign name="questioncircle" size={24} color={colors.brand} />
            }
            islast
          />
        </View>

        <View style={[styles.infoctr, { marginTop: 16 }]}>
          <AccountInfoCtr
            icon={
              <Ionicons name="power-outline" size={22} color={colors.danger} />
            }
            title="Log Out"
            placeholder="Sign out of Stacq."
            islast
            onclick={onSignOut}
          />
        </View>
      </ScrollView>

      <View style={[bottomCtr, styles.deletectr, { bottom: insets?.bottom }]}>
        <Button
          onPressButton={() => deleteAccountBtmSheet.openBottomSheet()}
          cornerradius="sm"
          sxstyles={{
            backgroundColor: colors.primary,
          }}
        >
          <Ionicons name="trash-outline" size={20} color={colors.danger} />
          <Text
            style={[textBold, { color: colors.danger }]}
            allowFontScaling={false}
          >
            Delete My Account
          </Text>
        </Button>
      </View>

      <PinDialog
        pinAuthSuccess={handleDeleteAccount}
        dialogDescription="Delete my account"
        {...deleteAccountPinDialog}
      />
      <AddressDrawer {...addressBtmSheet} />
      <DeleteAccountDrawer
        onSubmitDrawer={() => deleteAccountPinDialog.openDialog()}
        {...deleteAccountBtmSheet}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  infoctr: {
    marginTop: 32,
    borderWidth: 0.5,
    borderRadius: radius.md,
    borderColor: colors.dividerlight,
  },
  emojictr: {
    width: 34,
    height: 34,
    position: "absolute",
    transform: [{ translateX: 40 }, { translateY: 48 }],
    borderWidth: 0.5,
    borderColor: colors.dividerlight,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
  },
  logoutctr: {
    marginTop: 24,
    paddingHorizontal: 4,
  },
  deletectr: {
    borderTopWidth: 0.5,
    borderTopColor: colors.dividerlight,
    backgroundColor: colors.primary,
  },
});
