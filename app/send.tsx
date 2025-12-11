import { useCallback, useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams } from "expo-router";
import { useSession } from "@clerk/clerk-expo";
import { SendContextProvider, useSendCtx } from "@/context/sendContext";
import { useStacqAuth } from "@/hooks/stacq/useStacqAuth";
import { useTransactions } from "@/hooks/stacq/useTransactions";
import { useDialog } from "@/hooks/usedialog";
import { useToast } from "@/hooks/usetoast";
import { useBottomSheet } from "@/hooks/usebottomsheet";
import { ReceipientFinder } from "@/components/send/ReceipientFinder";
import { QrScanner } from "@/components/send/QrScanner";
import { SearchFinder } from "@/components/send/SearchFinder";
import { ConfirmSend } from "@/components/send/ConfirmSend";
import { PinDialog } from "@/components/auth/PinDialog";
import { NumericKeyboard } from "@/components/global/Keyboard";
import { container, flexRow, textBold, textLight } from "@/constants/styles";
import { colors } from "@/constants/colors";
import {
  getTokenBalance,
  performTokenTransaction,
  TOKENS,
} from "@/helpers/transactions";
import { formatFloatNumber, formatTokentUnits } from "@/utils/format";
import { storage } from "@/utils/storage";
import { AvailableBalance } from "@/components/global/BalanceCard";

function SendPage() {
  const { receipient: initialReceipient } = useLocalSearchParams<{
    receipient?: string;
  }>();
  const { session } = useSession();
  const qrScannerDialog = useDialog();
  const searchFinderBtmSheet = useBottomSheet();
  const confirmSendBtmSheet = useBottomSheet();
  const confirmPinDialog = useDialog();
  const unhideBalancePinDialog = useDialog();
  const { showToast } = useToast();

  const accaddress = storage.getString("accaddress");
  const secretkey = storage.getString("r_secretkey");
  const { state: send_state } = useSendCtx();

  const SEND_PROCESSING = send_state.watch("sendProcessing");
  const KES_BALANCE = send_state.watch("kesBlance");
  const RECEIPIENT_ID = send_state.watch("selectReceipientId");
  const RECEIPIENT_ADDRESS = send_state.watch("selectReceipientAddress");
  const AMOUNT_KES = send_state.watch("amountKes");
  const AMOUNT_USDC = send_state.watch("amountUsdc");
  const TOGGLE_BALANCE = send_state.watch("toggleBalance");

  const { retrieveUserAccountQuery } = useStacqAuth({
    accountId: RECEIPIENT_ID,
  });
  const { EXCHANGE_RATE_USD, tokenPriceQuery, createTransactionMutation } =
    useTransactions({});

  const handleOpenSearch = () => {
    searchFinderBtmSheet.openBottomSheet();
  };

  const handleOpenConfirm = () => {
    confirmSendBtmSheet.openBottomSheet();
  };

  const balance_callback = useCallback(async () => {
    const c_usdc_balance = await getTokenBalance({
      tokenaddress: TOKENS.STRK_SEPOLIA,
      recipient: accaddress,
    });

    const usdc_balance = formatFloatNumber(
      Number(formatTokentUnits(c_usdc_balance ?? 0, 18))
    );
    const kes_balance =
      usdc_balance * (EXCHANGE_RATE_USD * (tokenPriceQuery?.data || 0));

    send_state.setValue("usdcBalance", usdc_balance);
    send_state.setValue("kesBlance", kes_balance);
  }, []);

  const performTransaction = async () => {
    send_state.setValue("sendProcessing", true);

    showToast("SUCCESS", "Sending, please wait...");
    const { issuccess, transactionhash } = await performTokenTransaction({
      rPrivateKey: secretkey!,
      tokenaddress: TOKENS.STRK_SEPOLIA,
      recipient: RECEIPIENT_ADDRESS,
      amount: AMOUNT_USDC,
      tokendecimals: 18,
    });

    if (issuccess && transactionhash) {
      createTransactionMutation
        .mutateAsync({
          sessionId: session?.id!,
          amountkes: AMOUNT_KES,
          amount: AMOUNT_USDC,
          exchangerate: EXCHANGE_RATE_USD,
          receipient: RECEIPIENT_ID,
          transaction_hash: transactionhash,
          tokenprice: tokenPriceQuery?.data,
        })
        .then(() => {
          send_state.setValue("selectReceipientId", "");
          send_state.setValue("selectReceipientAddress", "");
          send_state.setValue("amountKes", 0);
          send_state.setValue("sendProcessing", false);

          showToast("SUCCESS", "The transaction was completed successfully");
        })
        .catch(() => {
          send_state.setValue("sendProcessing", false);
          showToast("ERROR", "Transaction failed, please try again");
        });
    } else {
      send_state.setValue("sendProcessing", false);
      showToast("ERROR", "Transaction failed, please try again");
    }
  };

  useEffect(() => {
    balance_callback();
  }, []);

  useEffect(() => {
    if (initialReceipient !== "") {
      send_state.setValue("selectReceipientId", initialReceipient!);
    }
  }, [initialReceipient]);

  useEffect(() => {
    if (retrieveUserAccountQuery?.data) {
      send_state.setValue(
        "selectReceipientAddress",
        retrieveUserAccountQuery?.data?.address!
      );
    }

    if (RECEIPIENT_ID !== "" && retrieveUserAccountQuery?.isError) {
      showToast("ERROR", "We couldn't find that user, try again");
    }
  }, [retrieveUserAccountQuery?.isPending, retrieveUserAccountQuery?.data]);

  return (
    <SafeAreaView style={[container, { paddingHorizontal: 0 }]}>
      <ReceipientFinder
        onScanReceipientQr={() => qrScannerDialog.openDialog()}
        onSearchReceipients={handleOpenSearch}
      />

      <View style={[flexRow, styles.amount_ctr]}>
        <Text
          style={[
            textLight,
            { fontSize: 16 },
            AMOUNT_KES == 0 && { color: colors.textsecondary },
            AMOUNT_KES > KES_BALANCE && { color: colors.danger },
          ]}
          allowFontScaling={false}
        >
          KES
        </Text>
        <Text
          style={[
            textBold,
            { fontSize: 40, textAlign: "center" },
            AMOUNT_KES == 0 && { color: colors.textsecondary },
            AMOUNT_KES > KES_BALANCE && { color: colors.danger },
          ]}
          allowFontScaling={false}
          adjustsFontSizeToFit
          numberOfLines={1}
        >
          {AMOUNT_KES == 0 ? 500 : AMOUNT_KES}
        </Text>
      </View>

      <AvailableBalance
        unhidePinDialog={unhideBalancePinDialog}
        toggleBalance={TOGGLE_BALANCE}
      />

      <NumericKeyboard
        visible
        disableperiod
        renderCommitBtn
        commitBtnLoading={
          SEND_PROCESSING || createTransactionMutation.isPending
        }
        commitBtnText={
          AMOUNT_KES > KES_BALANCE ? "Insufficient Balance" : "Send"
        }
        disablecommitBtn={
          RECEIPIENT_ID == "" ||
          AMOUNT_KES == 0 ||
          AMOUNT_KES > KES_BALANCE ||
          RECEIPIENT_ID == "" ||
          RECEIPIENT_ADDRESS == ""
        }
        onPresscommitBtn={handleOpenConfirm}
        onValueChange={(kbValue) => {
          send_state.setValue("amountKes", Number(kbValue));
          send_state.setValue(
            "amountUsdc",
            formatFloatNumber(
              Number(kbValue ?? 0) /
                (EXCHANGE_RATE_USD * (tokenPriceQuery?.data || 0))
            )
          );
        }}
      />

      <QrScanner {...qrScannerDialog} />

      <SearchFinder {...searchFinderBtmSheet} />

      <ConfirmSend
        onSubmitDrawer={() => confirmPinDialog.openDialog()}
        {...confirmSendBtmSheet}
      />

      <PinDialog
        pinAuthSuccess={performTransaction}
        dialogDescription="Enter your PIN to Send"
        {...confirmPinDialog}
      />

      <PinDialog
        pinAuthSuccess={() => {
          storage.delete("balancehidden");
          send_state.setValue("toggleBalance", !TOGGLE_BALANCE);
        }}
        dialogDescription="Show my balance"
        {...unhideBalancePinDialog}
      />
    </SafeAreaView>
  );
}

export default function Send() {
  return (
    <SendContextProvider>
      <SendPage />
    </SendContextProvider>
  );
}

const styles = StyleSheet.create({
  amount_ctr: {
    marginTop: 24,
    paddingHorizontal: 16,
    alignItems: "baseline",
  },
  image: {
    width: 30,
    height: 30,
    borderRadius: 30,
  },
});
