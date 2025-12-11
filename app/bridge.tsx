import { Text, View } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useAppKit, useAppKitState } from "@reown/appkit-react-native";
import Animated, { FadeInDown, FadeOutDown } from "react-native-reanimated";
import Ionicons from "@expo/vector-icons/Ionicons";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { BridgeContextProvider, useBridgeCtx } from "@/context/bridgeContext";
import { WalletConnect } from "@/components/bridge/WalletConnect";
import { TokenAmount } from "@/components/bridge/TokenAmount";
import { Button } from "@/components/global/Buttons";
import { NumericKeyboard } from "@/components/global/Keyboard";
import { LoadingDialog } from "@/components/global/Dialog";
import {
  bottomCtr,
  container,
  flexRow,
  textBold,
  textLight,
  textRegular,
} from "@/constants/styles";
import { colors } from "@/constants/colors";
import { SCREEN_WIDTH } from "@/constants/dimensions";

function BridgeCtr() {
  const insets = useSafeAreaInsets();
  const { isConnected } = useAppKitState();
  const { open, disconnect } = useAppKit();
  const { state, bridgeAndSwapToken } = useBridgeCtx();

  const BRIDGE_CURRENT_STEP = state.watch("bridgeStep");
  const AMOUNT = state.watch("bridgeAmount");
  const AMOUNT_OUT = state.watch("bridgeAmountOut");
  const BRIDGE_TOKEN_BALANCE = state.watch("bridgeTokenBalance");
  const BRIDGE_STATUS = state.watch("bridgeTxStatus");
  const KEYBOARD_VISIBLE = state.watch("kbVisible");

  return (
    <SafeAreaView style={container}>
      <Text
        style={[
          textRegular,
          { marginTop: 32, textAlign: "center", fontSize: 18 },
        ]}
        allowFontScaling={false}
      >
        Transfer to Stacq
      </Text>
      <Text
        style={[
          textLight,
          { color: colors.textsecondary, textAlign: "center" },
        ]}
        allowFontScaling={false}
      >
        Move your funds from another network {"\n"} to your Stacq account
      </Text>

      <View style={{ marginTop: 20 }}>
        {BRIDGE_CURRENT_STEP == "walletconnect" ? (
          <WalletConnect />
        ) : (
          <TokenAmount />
        )}
      </View>

      <View style={[bottomCtr, { bottom: insets.bottom }]}>
        {BRIDGE_CURRENT_STEP == "walletconnect" ? (
          <Animated.View
            style={[
              isConnected && flexRow,
              { justifyContent: "space-between" },
            ]}
            entering={FadeInDown}
            exiting={FadeOutDown}
          >
            <Button
              onPressButton={() => {
                isConnected ? disconnect() : open({ view: "Connect" });
              }}
              sxstyles={[isConnected && { width: 48 }]}
            >
              {!isConnected && (
                <Text
                  style={[textBold, { color: colors.primary }]}
                  allowFontScaling={false}
                >
                  Link your Wallet
                </Text>
              )}
              {isConnected ? (
                <Ionicons
                  name="power-outline"
                  size={20}
                  color={colors.primary}
                />
              ) : (
                <Ionicons
                  name="link-outline"
                  size={20}
                  color={colors.primary}
                />
              )}
            </Button>

            {isConnected && (
              <View>
                <Button
                  onPressButton={() =>
                    state.setValue("bridgeStep", "tokenamountinput")
                  }
                  sxstyles={{ width: SCREEN_WIDTH - (48 + 24) }}
                >
                  <Text
                    style={[textBold, { color: colors.primary }]}
                    allowFontScaling={false}
                  >
                    Next
                  </Text>
                  <Ionicons
                    name="arrow-forward-circle"
                    size={22}
                    color={colors.primary}
                  />
                </Button>
              </View>
            )}
          </Animated.View>
        ) : (
          <Animated.View
            entering={FadeInDown}
            exiting={FadeOutDown}
            style={[flexRow, { justifyContent: "space-between" }]}
          >
            <Button
              onPressButton={() =>
                state.setValue("bridgeStep", "walletconnect")
              }
              sxstyles={{ width: 48 }}
            >
              <Ionicons
                name="arrow-back-circle"
                size={24}
                color={colors.primary}
              />
            </Button>

            <Button
              onPressButton={bridgeAndSwapToken}
              disabled={
                AMOUNT == "" ||
                AMOUNT_OUT == 0 ||
                Number(AMOUNT) > BRIDGE_TOKEN_BALANCE
              }
              loading={BRIDGE_STATUS == "processing"}
              sxstyles={{ width: SCREEN_WIDTH - (48 + 24) }}
            >
              <Text
                style={[textBold, { color: colors.primary }]}
                allowFontScaling={false}
              >
                Transfer Now
              </Text>
              <MaterialCommunityIcons
                name="swap-horizontal-circle"
                size={22}
                color={colors.primary}
              />
            </Button>
          </Animated.View>
        )}
      </View>

      {BRIDGE_STATUS == "processing" && <LoadingDialog />}

      <NumericKeyboard
        visible={KEYBOARD_VISIBLE}
        onValueChange={(kbValue) => state.setValue("bridgeAmount", kbValue)}
      />
    </SafeAreaView>
  );
}

export default function Bridge() {
  return (
    <BridgeContextProvider>
      <BridgeCtr />
    </BridgeContextProvider>
  );
}
