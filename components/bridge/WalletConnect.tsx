import { TouchableOpacity, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import Animated, { FadeInLeft, FadeOutLeft } from "react-native-reanimated";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import {
  useAccount,
  useAppKitState,
  useWalletInfo,
  useAppKit,
} from "@reown/appkit-react-native";
import { flexRow, radius, textBold } from "@/constants/styles";
import { colors } from "@/constants/colors";
import { AccountInfoCtr } from "../account/AccountInfo";
import { blurhash } from "@/constants/imgblur";
import { shortenString } from "@/utils/string";
import { useBridgeCtx } from "@/context/bridgeContext";

export const WalletConnect = () => {
  const { address } = useAccount();
  const { chain, isConnected } = useAppKitState();
  const { walletInfo } = useWalletInfo();
  const { open } = useAppKit();
  const { selectedChain } = useBridgeCtx();

  return (
    <Animated.View entering={FadeInLeft} exiting={FadeOutLeft}>
      <View
        style={{
          borderWidth: 0.5,
          borderColor: colors.dividerlight,
          borderRadius: radius.md,
        }}
      >
        <AccountInfoCtr
          icon={
            <Image
              source={{ uri: walletInfo?.icons![0] ?? "" }}
              placeholder={{ blurhash }}
              contentPosition="center"
              contentFit="contain"
              transition={1000}
              style={{
                width: 36,
                height: 36,
                borderRadius: 60,
              }}
            />
          }
          title={walletInfo?.name ?? "Connect your wallet"}
          placeholder="Connected Wallet"
        />
        <AccountInfoCtr
          icon={
            <Image
              source={{ uri: selectedChain?.icon ?? "" }}
              placeholder={{ blurhash }}
              contentPosition="center"
              contentFit="fill"
              transition={1000}
              style={{
                width: 36,
                height: 36,
                borderRadius: 60,
              }}
            />
          }
          title={chain?.name ?? "Connect your wallet"}
          placeholder="Network"
        />
        <AccountInfoCtr
          icon={
            <MaterialIcons
              name="alternate-email"
              size={24}
              color={colors.textprimary}
            />
          }
          title={address ? shortenString(address) : "Connect your wallet"}
          placeholder="Wallet Address"
          islast
        />
      </View>

      {isConnected && (
        <View style={flexRow}>
          <TouchableOpacity
            onPress={() => open({ view: "Networks" })}
            style={[flexRow, styles.networkswitch]}
          >
            <Text style={textBold} allowFontScaling={false}>
              Use Another Network
            </Text>
            <FontAwesome6 name="rotate" size={14} color={colors.textprimary} />
          </TouchableOpacity>
        </View>
      )}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  networkswitch: {
    marginTop: 18,
    padding: 4,
    paddingHorizontal: 16,
    borderWidth: 0.5,
    borderColor: colors.dividerlight,
    borderRadius: radius.md,
    backgroundColor: colors.secondaryalt,
  },
});
