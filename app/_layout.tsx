import "@walletconnect/react-native-compat";
import { useEffect } from "react";
import { StyleSheet } from "react-native";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as NavigationBar from "expo-navigation-bar";
import * as AuthSession from "expo-auth-session";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ClerkProvider } from "@clerk/clerk-expo";
import { tokenCache } from "@clerk/clerk-expo/token-cache";
import {
  createAppKit,
  AppKitProvider,
  AppKit,
} from "@reown/appkit-react-native";
import { EthersAdapter } from "@reown/appkit-ethers-react-native";
import {
  mainnet,
  polygon,
  base,
  arbitrum,
  avalanche,
  optimism,
} from "viem/chains";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ToastProvider } from "@/hooks/usetoast";
import { Toast } from "@/components/global/Toast";
import { reownStorage } from "@/utils/storage";
import { ASSETS_IMAGES } from "@/constants/imgblur";

const reownAppId = process.env.EXPO_PUBLIC_REOWN_APP_ID ?? "";
const ethersAdapter = new EthersAdapter();
const query_client = new QueryClient();

export const appKit = createAppKit({
  projectId: reownAppId,
  networks: [mainnet, polygon, base, arbitrum, avalanche, optimism],
  adapters: [ethersAdapter],
  metadata: {
    name: "Stacq",
    description: "Stacq Wallet",
    icons: [ASSETS_IMAGES.appicon],
    url: "",
    redirect: {
      native: AuthSession.makeRedirectUri({
        scheme: "stacq",
      }),
    },
  },
  storage: reownStorage,
  features: {
    onramp: false,
    swaps: false,
    socials: [],
  },
  themeMode: "light",
});

function AppLicationStack() {
  const [loaded] = useFonts({
    bcglight: require("../assets/fonts/BricolageGrotesque-Light.ttf"),
    bcgregular: require("../assets/fonts/BricolageGrotesque-Regular.ttf"),
    bcgbold: require("../assets/fonts/BricolageGrotesque-SemiBold.ttf"),
  });

  useEffect(() => {
    NavigationBar.setPositionAsync("absolute");
    NavigationBar.setBackgroundColorAsync("#ffffff01");
    NavigationBar.setButtonStyleAsync("dark");
  }, []);

  if (!loaded) {
    return null;
  }

  return (
    <Stack
      screenOptions={{
        orientation: "portrait",
        headerShown: false,
        animation: "ios_from_right",
        animationTypeForReplace: "push",
      }}
    >
      <Stack.Screen name="index" options={{ title: "Index" }} />
      <Stack.Screen name="splash" options={{ title: "Splash" }} />
      <Stack.Screen name="clerkauth" options={{ title: "Clerk Auth" }} />
      <Stack.Screen name="cryptoauth" options={{ title: "Crypto Auth" }} />
      <Stack.Screen name="home" options={{ title: "Home" }} />
      <Stack.Screen name="bridge" options={{ title: "Brdge" }} />
      <Stack.Screen name="treasuries" options={{ title: "Treasuries" }} />
      <Stack.Screen
        name="treasuryid"
        options={{ title: "Treasury Details" }}
        initialParams={{ treasuryId: "", treasuryAddress: "" }}
      />
      <Stack.Screen
        name="treasuryaddmember"
        options={{ title: "Add Treasury Member" }}
        initialParams={{ treasuryId: "" }}
      />
      <Stack.Screen
        name="treasurycreate"
        options={{ title: "CReate Treasury" }}
      />
      <Stack.Screen
        name="acivityhistory"
        options={{ title: "Transaction History" }}
      />
      <Stack.Screen
        name="activity"
        options={{ title: "Transaction History Item" }}
        initialParams={{ txId: "" }}
      />
      <Stack.Screen
        name="send"
        options={{ title: "Send" }}
        initialParams={{ receipient: "" }}
      />
      <Stack.Screen name="qrcode" options={{ title: "ScanMe" }} />
      <Stack.Screen name="settings" options={{ title: "Settings" }} />
      <Stack.Screen name="changepin" options={{ title: "Change PIN" }} />
      <Stack.Screen
        name="privatekey"
        options={{ title: "Reveal Private Key" }}
      />
      <Stack.Screen name="account" options={{ title: "Account" }} />
      <Stack.Screen
        name="updateaccount"
        options={{ title: "Update Account" }}
        initialParams={{ accountId: "" }}
      />
    </Stack>
  );
}

export default function AppProvider() {
  return (
    <SafeAreaProvider>
      <ClerkProvider tokenCache={tokenCache}>
        <QueryClientProvider client={query_client}>
          <AppKitProvider instance={appKit}>
            <GestureHandlerRootView style={StyleSheet.absoluteFill}>
              <ToastProvider>
                <AppKit />
                <AppLicationStack />
                <Toast />
              </ToastProvider>
            </GestureHandlerRootView>
          </AppKitProvider>
        </QueryClientProvider>
      </ClerkProvider>

      <StatusBar style="dark" />
    </SafeAreaProvider>
  );
}
