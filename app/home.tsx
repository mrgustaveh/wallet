import { useCallback, useState } from "react";
import {
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Image } from "expo-image";
import Animated, { FadeInUp, FadeOutDown } from "react-native-reanimated";
import { useRouter } from "expo-router";
import { useUser } from "@clerk/clerk-expo";
import Ionicons from "@expo/vector-icons/Ionicons";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import Feather from "@expo/vector-icons/Feather";
import { useTransactions } from "@/hooks/stacq/useTransactions";
import { useBottomSheet } from "@/hooks/usebottomsheet";
import { useStacqAuth } from "@/hooks/stacq/useStacqAuth";
import { useDialog } from "@/hooks/usedialog";
import { BalanceCard } from "@/components/global/BalanceCard";
import { ActionButton, FAB } from "@/components/global/Buttons";
import { QuickSend } from "@/components/home/QuickSend";
import { Activity } from "@/components/home/Activity";
import { LoadingContainer } from "@/components/global/LoadingContainer";
import { ReceiveDrawer } from "@/components/home/ReceiveDrawer";
import { PinDialog } from "@/components/auth/PinDialog";
import { stacAccount } from "@/helpers/stacapi/account";
import {
  container,
  flexRow,
  radius,
  textBold,
  textRegular,
} from "@/constants/styles";
import { colors } from "@/constants/colors";
import { blurhash } from "@/constants/imgblur";
import { storage } from "@/utils/storage";

export default function Home() {
  const router = useRouter();
  const { user } = useUser();
  const { transactionsQuery, sent_transactions } = useTransactions({});
  const { getAccountQuery } = useStacqAuth({});
  const unhidePinDialog = useDialog();
  const receiveBtmSheet = useBottomSheet();

  const [refreshing, setrefreshing] = useState<boolean>(false);
  const [toggleBalance, setToggleBalance] = useState<boolean>(false);

  const unique_sent_trxns = Array.from(
    new Set(
      sent_transactions?.map((trxn) => {
        const receipient = trxn?.receipient as stacAccount;
        return receipient?.address;
      })
    )
  ).map((receipient_addr) =>
    sent_transactions?.find((trxn) => {
      const receipient = trxn?.receipient as stacAccount;
      return receipient?.address === receipient_addr;
    })
  );

  const onRefresh = useCallback(async () => {
    setrefreshing(true);
    await transactionsQuery?.refetch();
    setrefreshing(false);
  }, []);

  return (
    <SafeAreaView style={[container, { paddingHorizontal: 0 }]}>
      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            colors={[colors.textprimary]}
            progressBackgroundColor={colors.secondary}
            refreshing={refreshing}
            onRefresh={onRefresh}
          />
        }
      >
        <View
          style={[
            flexRow,
            styles.paddhorizontal,
            {
              marginBottom: 18,
              paddingTop: 6,
              justifyContent: "space-between",
            },
          ]}
        >
          <TouchableOpacity
            onPress={() => router.push("/account")}
            style={styles.accounticonctr}
          >
            {user?.hasImage ? (
              <Image
                source={{ uri: getAccountQuery?.data?.display_pic ?? "" }}
                placeholder={{ blurhash }}
                contentPosition="center"
                contentFit="fill"
                transition={1000}
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 20,
                }}
              />
            ) : (
              <FontAwesome6 name="user-large" size={20} color={colors.brand} />
            )}
          </TouchableOpacity>

          <View style={[flexRow, { gap: 6 }]}>
            <TouchableOpacity
              style={[flexRow, styles.navctionbtn]}
              onPress={() => router.push("/qrcode")}
            >
              <Ionicons
                name="qr-code-outline"
                size={20}
                color={colors.textprimary}
              />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push("/settings")}
              style={[flexRow, styles.navctionbtn]}
            >
              <Feather name="settings" size={20} color={colors.textprimary} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.paddhorizontal}>
          <BalanceCard
            shouldRefresh={refreshing}
            unhidePinDialog={unhidePinDialog}
            toggleBalance={toggleBalance}
          />
        </View>

        <View
          style={[
            flexRow,
            styles.paddhorizontal,
            { marginTop: 24, gap: 20, justifyContent: "flex-start" },
          ]}
        >
          <ActionButton
            icon={
              <Ionicons
                name="arrow-up-circle"
                size={36}
                color={colors.primary}
              />
            }
            title="Send"
            onPress={() => router.push("/send")}
          />

          <ActionButton
            icon={
              <Ionicons name="add-circle" size={36} color={colors.primary} />
            }
            title="Receive"
            onPress={() => receiveBtmSheet.openBottomSheet()}
          />
        </View>

        <View style={{ marginTop: 32 }}>
          {!transactionsQuery?.isPending && sent_transactions?.length > 0 && (
            <Animated.View entering={FadeInUp} exiting={FadeOutDown}>
              <Text
                style={[textRegular, styles.paddhorizontal]}
                allowFontScaling={false}
              >
                Quick Send
              </Text>

              <FlatList
                style={[styles.quicksendctr, styles.paddhorizontal]}
                horizontal
                showsHorizontalScrollIndicator={false}
                data={unique_sent_trxns?.slice(0, 10).reverse()}
                renderItem={({ item }) => <QuickSend transaction={item!} />}
                keyExtractor={(item, index) => item?.tx_id! + index}
              />
            </Animated.View>
          )}

          {transactionsQuery?.isPending ? (
            <Animated.View entering={FadeInUp} exiting={FadeOutDown}>
              <Text
                style={[
                  textRegular,
                  {
                    color: colors.textsecondary,
                    fontSize: 10,
                    textAlign: "center",
                  },
                ]}
                allowFontScaling={false}
              >
                Getting your latest transactions {"\n"} please wait...
              </Text>
            </Animated.View>
          ) : transactionsQuery?.data?.length == 0 ? (
            <Animated.View entering={FadeInUp} exiting={FadeOutDown}>
              <Text
                style={[
                  textRegular,
                  {
                    color: colors.textsecondary,
                    fontSize: 10,
                    textAlign: "center",
                  },
                ]}
                allowFontScaling={false}
              >
                Start sending money with Stacq{"\n"}to see your transactions
              </Text>
            </Animated.View>
          ) : (
            <Animated.View entering={FadeInUp} exiting={FadeOutDown}>
              <View
                style={[
                  styles.paddhorizontal,
                  flexRow,
                  {
                    marginTop: 8,
                    paddingBottom: 10,
                    justifyContent: "space-between",
                  },
                ]}
              >
                <Text style={textRegular} allowFontScaling={false}>
                  Recent Activity
                </Text>

                <Text
                  style={[textBold, { color: colors.textsecondary }]}
                  allowFontScaling={false}
                  onPress={() => router.push("/acivityhistory")}
                >
                  See All
                </Text>
              </View>

              <View style={styles.paddhorizontal}>
                {transactionsQuery?.data?.slice(0, 6)?.map((trxn, index) => (
                  <Activity transaction={trxn} key={trxn?.tx_id + index} />
                ))}
              </View>
            </Animated.View>
          )}
        </View>
      </ScrollView>

      <FAB
        icon={<Ionicons name="people" size={34} color={colors.primary} />}
        onpress={() => router.push("/treasuries")}
      />

      <PinDialog
        {...unhidePinDialog}
        dialogDescription="Show my balance"
        pinAuthSuccess={() => {
          storage.delete("balancehidden");
          setToggleBalance(!toggleBalance);
        }}
      />

      <ReceiveDrawer {...receiveBtmSheet} />

      {getAccountQuery?.isPending && transactionsQuery?.isPending && (
        <LoadingContainer />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  paddhorizontal: {
    paddingHorizontal: 8,
  },
  navctionbtn: {
    width: 39,
    height: 39,
    borderWidth: 0.5,
    borderColor: colors.dividerlight,
    borderRadius: 14,
    backgroundColor: colors.secondaryalt,
  },
  accounticonctr: {
    gap: 0,
  },
  iconctr: {
    padding: 10,
    borderRadius: radius.sm,
    backgroundColor: colors.lightshadow,
  },
  quicksendctr: {
    marginTop: 8,
    paddingTop: 4,
    paddingBottom: 8,
  },
  fab: {},
});
