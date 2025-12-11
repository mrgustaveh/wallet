import { StyleSheet, TouchableOpacity, View, Text } from "react-native";
import Animated, { FadeInRight, FadeOutRight } from "react-native-reanimated";
import { Image } from "expo-image";
import AntDesign from "@expo/vector-icons/AntDesign";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import { useAppKit } from "@reown/appkit-react-native";
import { useBridgeCtx } from "@/context/bridgeContext";
import { useToast } from "@/hooks/usetoast";
import { useBalancesEvm } from "@/hooks/bridge/useBalance";
import { AccountInfoCtr } from "../account/AccountInfo";
import { Token, tokens } from "@/helpers/bridge/tokens";
import { ASSETS_IMAGES, blurhash } from "@/constants/imgblur";
import {
  flexRow,
  radius,
  textBold,
  textLight,
  textRegular,
} from "@/constants/styles";
import { colors } from "@/constants/colors";
import { formatFloatNumber, formatNumberSuffix } from "@/utils/format";
import { Chain, TokenSymbol } from "@/helpers/bridge/evmbalances";

export const TokenAmount = () => {
  const { open } = useAppKit();
  const { showToast } = useToast();
  const { state } = useBridgeCtx();

  const BRIDGE_AMOUNT = state.watch("bridgeAmount");
  const BRIDGE_TOKEN = state.watch("bridgeTokenIn");
  const BRIDGE_TOKEN_BALANCE = state.watch("bridgeTokenBalance");
  const BRIDGE_AMOUNT_OUT = state.watch("bridgeAmountOut");
  const KEYBOARD_VISIBLE = state.watch("kbVisible");

  const toggleKeyboard = () => {
    if (BRIDGE_TOKEN == "") {
      showToast("ERROR", "Please choose a token first");
    } else {
      state.setValue("kbVisible", !KEYBOARD_VISIBLE);
    }
  };

  return (
    <Animated.View entering={FadeInRight} exiting={FadeOutRight}>
      <TouchableOpacity
        style={[flexRow, { paddingHorizontal: 16, alignItems: "baseline" }]}
        onPress={toggleKeyboard}
      >
        <Text
          style={[
            textBold,
            { fontSize: 40 },
            BRIDGE_AMOUNT == "" && { color: colors.textsecondary },
            Number(BRIDGE_AMOUNT) > BRIDGE_TOKEN_BALANCE && {
              color: colors.danger,
            },
          ]}
          allowFontScaling={false}
          adjustsFontSizeToFit
          numberOfLines={1}
        >
          {BRIDGE_AMOUNT == "" ? 100 : parseFloat(BRIDGE_AMOUNT ?? 0)}
        </Text>
        <Text
          style={[
            textLight,
            { fontSize: 16 },
            BRIDGE_AMOUNT == "" && { color: colors.textsecondary },
            Number(BRIDGE_AMOUNT) > BRIDGE_TOKEN_BALANCE && {
              color: colors.danger,
            },
          ]}
          allowFontScaling={false}
        >
          {BRIDGE_TOKEN}
        </Text>
      </TouchableOpacity>

      {Number(BRIDGE_AMOUNT) > BRIDGE_TOKEN_BALANCE && (
        <Text
          allowFontScaling={false}
          style={[
            textBold,
            {
              marginTop: -4,
              marginBottom: 8,
              textAlign: "center",
              color: colors.danger,
            },
          ]}
        >
          Insufficient balance
        </Text>
      )}

      <View style={flexRow}>
        <View style={[flexRow, styles.switchctr]}>
          <TouchableOpacity
            onPress={() => open({ view: "Networks" })}
            style={[flexRow, styles.networkswitch]}
          >
            <Text style={textBold} allowFontScaling={false}>
              Use Another Network
            </Text>
            <FontAwesome6 name="rotate" size={14} color={colors.textprimary} />
          </TouchableOpacity>

          <View style={styles.vertdivider} />

          <TouchableOpacity
            onPress={toggleKeyboard}
            style={[
              flexRow,
              styles.keyboardswitch,
              Number(BRIDGE_AMOUNT) > BRIDGE_TOKEN_BALANCE && {
                backgroundColor: colors.danger,
              },
            ]}
          >
            {KEYBOARD_VISIBLE ? (
              <MaterialIcons
                name="keyboard-hide"
                size={22}
                color={colors.primary}
              />
            ) : (
              <MaterialIcons name="keyboard" size={22} color={colors.primary} />
            )}
          </TouchableOpacity>
        </View>
      </View>

      <Text
        style={[textRegular, { marginTop: 16, color: colors.textsecondary }]}
        allowFontScaling={false}
      >
        Choose a token to transfer
      </Text>
      <View style={[styles.tokens_ctr, { marginTop: 4 }]}>
        {tokens.map((_token, index) => (
          <TokenBalance
            key={_token.id}
            token={_token}
            islast={index == tokens.length - 1}
          />
        ))}
      </View>

      <View style={styles.tokens_ctr}>
        <AccountInfoCtr
          icon={
            <Image
              source={{ uri: ASSETS_IMAGES.usdc }}
              placeholder={{ blurhash }}
              contentPosition="center"
              contentFit="fill"
              transition={1000}
              style={{
                width: 30,
                height: 30,
                borderRadius: 60,
              }}
            />
          }
          title={`${formatNumberSuffix(
            formatFloatNumber(BRIDGE_AMOUNT_OUT)
          )} USDC`}
          placeholder="You'll receive"
          ctrsxstyles={{ gap: 8, paddingVertical: 8 }}
          islast
        />
      </View>
    </Animated.View>
  );
};

interface tokenProps {
  token: Token;
  islast: boolean;
}

const TokenBalance = ({ token, islast }: tokenProps) => {
  const { state, selectedChain } = useBridgeCtx();
  const { balancesQuery } = useBalancesEvm();
  const { showToast } = useToast();

  const chain: Chain = selectedChain.name as Chain;
  const chain_balance = balancesQuery?.data?.[chain];

  const BRIDGE_TOKEN = state.watch("bridgeTokenIn");

  return (
    <TouchableOpacity
      style={[
        flexRow,
        tokenBalancestyles.container,
        islast && { borderBottomWidth: 0 },
      ]}
      onPress={() => {
        showToast(
          "SUCCESS",
          `Transferring ${token.name} from ${selectedChain.description}`
        );
        state.setValue("bridgeTokenIn", token.name);
        state.setValue(
          "bridgeTokenBalance",
          chain_balance?.[token.name as TokenSymbol]?.balanceWithDecimals || 0
        );
      }}
    >
      <View style={[flexRow, { justifyContent: "flex-start", gap: 12 }]}>
        <View style={[flexRow, { justifyContent: "flex-start" }]}>
          <Image
            source={{ uri: token.icon }}
            placeholder={{ blurhash }}
            contentPosition="center"
            contentFit="fill"
            transition={1000}
            style={{
              width: 30,
              height: 30,
              borderRadius: 15,
            }}
          />

          <View style={[flexRow, tokenBalancestyles.chainctr]}>
            <Image
              source={{ uri: selectedChain.icon }}
              placeholder={{ blurhash }}
              contentPosition="center"
              contentFit="fill"
              transition={1000}
              style={{
                width: 18,
                height: 18,
                borderRadius: 20,
              }}
            />
          </View>
        </View>

        <Text style={textBold} allowFontScaling={false}>
          {chain_balance?.[token.name as TokenSymbol]?.balanceWithDecimals || 0}{" "}
          {token.name}
          {"\n"}
          <Text
            style={[textLight, { color: colors.textsecondary }]}
            allowFontScaling={false}
          >
            {token.name} on {selectedChain.description}
          </Text>
        </Text>
      </View>

      <AntDesign
        name="checkcircle"
        size={14}
        color={
          BRIDGE_TOKEN == token.name ? colors.success : colors.dividerlight
        }
      />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  switchctr: {
    padding: 6,
    borderWidth: 0.5,
    borderColor: colors.dividerlight,
    borderRadius: radius.md,
    gap: 8,
  },
  vertdivider: {
    width: 3,
    height: 20,
    backgroundColor: colors.dividerlight,
    borderRadius: radius.md,
  },
  keyboardswitch: {
    width: 34,
    height: 34,
    borderRadius: radius.full,
    backgroundColor: colors.textprimary,
  },
  networkswitch: {
    paddingLeft: 4,
  },
  tokens_ctr: {
    marginTop: 16,
    borderWidth: 0.5,
    borderRadius: radius.md,
    borderColor: colors.dividerlight,
  },
});

const tokenBalancestyles = StyleSheet.create({
  container: {
    width: "100%",
    borderBottomWidth: 0.5,
    borderBottomColor: colors.dividerlight,
    paddingVertical: 10,
    paddingHorizontal: 6,
    justifyContent: "space-between",
  },
  chainctr: {
    width: 20,
    height: 20,
    position: "absolute",
    transform: [{ translateX: 15 }, { translateY: 10 }],
    borderWidth: 0.5,
    borderColor: colors.dividerlight,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
  },
});
