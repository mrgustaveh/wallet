import { useCallback, useEffect } from "react";
import { StyleSheet, Text, Pressable, View } from "react-native";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useTransactions } from "@/hooks/stacq/useTransactions";
import { useDialog } from "@/hooks/usedialog";
import {
  formatFloatNumber,
  formatNumberSuffix,
  formatTokentUnits,
} from "@/utils/format";
import { flexRow, radius, textBold, textRegular } from "@/constants/styles";
import { storage } from "@/utils/storage";
import { colors } from "@/constants/colors";
import { Image } from "expo-image";
import { ASSETS_IMAGES, blurhash } from "@/constants/imgblur";

const balanceStateSchema = z.object({
  kes_balance: z.number(),
  usdc_balance: z.number(),
  hideBalance: z.boolean(),
});

type BALANCE_STATE_SCHEMA_TYPE = z.infer<typeof balanceStateSchema>;

interface props {
  shouldRefresh: boolean;
  unhidePinDialog: ReturnType<typeof useDialog>;
  toggleBalance: boolean;
}

export const BalanceCard = ({
  shouldRefresh,
  unhidePinDialog,
  toggleBalance,
}: props) => {
  const { EXCHANGE_RATE_USD, tokenPriceQuery, tokenBalanceQuery } =
    useTransactions({});

  const balance_state = useForm<BALANCE_STATE_SCHEMA_TYPE>({
    resolver: zodResolver(balanceStateSchema),
    defaultValues: {
      kes_balance: 0,
      usdc_balance: 0,
      hideBalance: false,
    },
  });

  const KES_BALANCE = balance_state.watch("kes_balance");
  const USDC_BALANCE = balance_state.watch("usdc_balance");
  const BALANCE_HIDDEN = balance_state.watch("hideBalance");

  const toggleBalanceHidden = () => {
    const balancehidden = storage.getBoolean("balancehidden");
    const unhidewithpin = storage.getBoolean("unhidewithpin");

    if (balancehidden == null) {
      storage.set("balancehidden", true);
      balance_state.setValue("hideBalance", !BALANCE_HIDDEN);
      return;
    }

    if (balancehidden && unhidewithpin) {
      unhidePinDialog.openDialog();
      return;
    }

    storage.delete("balancehidden");
    balance_state.setValue("hideBalance", !BALANCE_HIDDEN);
  };

  const balancehidden_callback = useCallback(() => {
    const balancehidden = storage.getBoolean("balancehidden");

    if (balancehidden == null) {
      balance_state.setValue("hideBalance", false);
    } else {
      balance_state.setValue("hideBalance", true);
    }
  }, [BALANCE_HIDDEN, toggleBalance]);

  const balance_callback = useCallback(async () => {
    const usdc_balance = formatFloatNumber(
      Number(formatTokentUnits(tokenBalanceQuery?.data ?? BigInt(0), 18))
    );
    const kes_balance =
      usdc_balance * EXCHANGE_RATE_USD * (tokenPriceQuery?.data || 0);

    balance_state.setValue("usdc_balance", usdc_balance);
    balance_state.setValue("kes_balance", kes_balance);
  }, [
    tokenPriceQuery?.data,
    tokenPriceQuery?.isPending,
    tokenBalanceQuery?.data,
    tokenBalanceQuery?.isPending,
  ]);

  useEffect(() => {
    if (shouldRefresh) {
      tokenBalanceQuery.refetch();
    }
  }, [shouldRefresh]);

  useEffect(() => {
    balance_callback();
  }, [
    shouldRefresh,
    tokenPriceQuery?.data,
    tokenPriceQuery?.isPending,
    tokenBalanceQuery?.data,
    tokenBalanceQuery?.isPending,
  ]);

  useEffect(() => {
    balancehidden_callback();
  }, [BALANCE_HIDDEN, toggleBalance]);

  return (
    <Pressable onPress={toggleBalanceHidden}>
      <Text
        style={[textRegular, { color: colors.textsecondary }]}
        allowFontScaling={false}
      >
        Total balance
      </Text>

      {BALANCE_HIDDEN ? (
        <Text
          style={[textBold, { marginTop: -4, fontSize: 40 }]}
          allowFontScaling={false}
        >
          ***
        </Text>
      ) : (
        <Text
          style={[textBold, { marginTop: -4, fontSize: 40 }]}
          allowFontScaling={false}
        >
          {KES_BALANCE.toString().split(".")[0].length >= 6
            ? formatNumberSuffix(formatFloatNumber(KES_BALANCE))
            : formatFloatNumber(KES_BALANCE)}
          <Text style={[textRegular, {}]} allowFontScaling={false}>
            KES
          </Text>
        </Text>
      )}
      <Text
        style={[
          textBold,
          { marginTop: -8, marginLeft: 4, color: colors.textsecondary },
        ]}
        allowFontScaling={false}
      >
        {BALANCE_HIDDEN
          ? "- - -"
          : `${formatNumberSuffix(formatFloatNumber(USDC_BALANCE))} USDC`}
      </Text>
    </Pressable>
  );
};

export const AvailableBalance = ({
  toggleBalance,
  unhidePinDialog,
}: Partial<props>) => {
  const { EXCHANGE_RATE_USD, tokenPriceQuery, tokenBalanceQuery } =
    useTransactions({});
  const accaddress = storage.getString("accaddress");

  const balance_state = useForm<BALANCE_STATE_SCHEMA_TYPE>({
    resolver: zodResolver(balanceStateSchema),
    defaultValues: {
      kes_balance: 0,
      usdc_balance: 0,
      hideBalance: false,
    },
  });

  const KES_BALANCE = balance_state.watch("kes_balance");
  const USDC_BALANCE = balance_state.watch("usdc_balance");
  const BALANCE_HIDDEN = balance_state.watch("hideBalance");

  const toggleBalanceHidden = () => {
    const balancehidden = storage.getBoolean("balancehidden");
    const unhidewithpin = storage.getBoolean("unhidewithpin");

    if (balancehidden == null) {
      storage.set("balancehidden", true);
      balance_state.setValue("hideBalance", !BALANCE_HIDDEN);
      return;
    }

    if (balancehidden && unhidewithpin) {
      unhidePinDialog!.openDialog();
      return;
    }

    storage.delete("balancehidden");
    balance_state.setValue("hideBalance", !BALANCE_HIDDEN);
  };

  const balancehidden_callback = useCallback(() => {
    const balancehidden = storage.getBoolean("balancehidden");

    if (balancehidden == null) {
      balance_state.setValue("hideBalance", false);
    } else {
      balance_state.setValue("hideBalance", true);
    }
  }, [BALANCE_HIDDEN, toggleBalance]);

  const balance_callback = useCallback(async () => {
    const usdc_balance = formatFloatNumber(
      Number(formatTokentUnits(tokenBalanceQuery?.data ?? BigInt(0), 18))
    );
    const kes_balance =
      usdc_balance * EXCHANGE_RATE_USD * (tokenPriceQuery?.data || 0);

    balance_state.setValue("usdc_balance", usdc_balance);
    balance_state.setValue("kes_balance", kes_balance);
  }, [
    tokenPriceQuery?.data,
    tokenPriceQuery?.isPending,
    tokenBalanceQuery?.data,
    tokenBalanceQuery?.isPending,
  ]);

  useEffect(() => {
    balance_callback();
  }, [
    tokenPriceQuery?.data,
    tokenPriceQuery?.isPending,
    tokenBalanceQuery?.data,
    tokenBalanceQuery?.isPending,
  ]);

  useEffect(() => {
    balancehidden_callback();
  }, [BALANCE_HIDDEN, toggleBalance]);

  return (
    <View style={flexRow}>
      <Pressable
        onPress={toggleBalanceHidden}
        style={[flexRow, styles.balance_ctr]}
      >
        <Image
          source={{ uri: ASSETS_IMAGES.usdc }}
          placeholder={{ blurhash }}
          contentPosition="center"
          contentFit="fill"
          transition={1000}
          style={styles.image}
        />

        <Text style={[textBold, { fontSize: 13 }]} allowFontScaling={false}>
          {BALANCE_HIDDEN
            ? "***"
            : formatNumberSuffix(formatFloatNumber(KES_BALANCE))}{" "}
          Kes /{" "}
          {BALANCE_HIDDEN
            ? "***"
            : formatNumberSuffix(formatFloatNumber(USDC_BALANCE))}{" "}
          USDC {"\n"}
          <Text
            style={[textBold, styles.placeholder, {}]}
            allowFontScaling={false}
          >
            Available Balance
          </Text>
        </Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  tokenctr: {
    padding: 6,
    borderWidth: 0.5,
    borderColor: colors.dividerlight,
    borderRadius: radius.md,
    justifyContent: "flex-start",
  },
  image: {
    width: 30,
    height: 30,
    borderRadius: 30,
  },
  balance_ctr: {
    padding: 4,
    paddingHorizontal: 8,
    borderWidth: 0.5,
    backgroundColor: colors.secondaryalt,
    borderColor: colors.secondary,
    borderRadius: radius.md,
  },
  placeholder: {
    color: colors.textsecondary,
  },
});
