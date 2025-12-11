import { useCallback, useMemo } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocalSearchParams } from "expo-router";
import Animated, {
  FadeInDown,
  FadeInUp,
  FadeOutDown,
} from "react-native-reanimated";
import Ionicons from "@expo/vector-icons/Ionicons";
import Feather from "@expo/vector-icons/Feather";
import {
  TreasuryIdContextProvider,
  useTreasuryIdCtx,
} from "@/context/treasuryContext";
import { useStacqAuth } from "@/hooks/stacq/useStacqAuth";
import { useTreasury } from "@/hooks/stacq/useTreasury";
import { useDialog } from "@/hooks/usedialog";
import { stacAccount } from "@/helpers/stacapi/account";
import { Input } from "@/components/global/Input";
import { AddAccountPreview } from "@/components/treasury/AddAccountPreview";
import { ConfirmAddMember } from "@/components/treasury/ConfirmAddMember";
import {
  bottomCtr,
  container,
  flexRow,
  radius,
  textBold,
  textRegular,
} from "@/constants/styles";
import { SCREEN_WIDTH } from "@/constants/dimensions";
import { colors } from "@/constants/colors";
import { AddMemberQrScanner } from "@/components/treasury/AddMemberQrScanner";

const searchStateSchema = z.object({
  search: z.string(),
});

type SEARCH_STATE_SCHEMA_TYPE = z.infer<typeof searchStateSchema>;

function _AddTreasuryMember() {
  const insets = useSafeAreaInsets();
  const { treasuryId } = useLocalSearchParams<{
    treasuryId: string;
  }>();
  const { getTreasuriesQuery } = useTreasury({});
  const { listUsersAccountsQuery } = useStacqAuth({});
  const { confirmAddAMemberBtmSheet } = useTreasuryIdCtx();
  const scanMeQrDialog = useDialog();

  const search_state = useForm<SEARCH_STATE_SCHEMA_TYPE>({
    resolver: zodResolver(searchStateSchema),
    defaultValues: {
      search: "",
    },
  });

  const SEARCH_VALUE = search_state.watch("search");

  const treasury = useMemo(() => {
    return getTreasuriesQuery?.data?.find(
      (_treasury) => _treasury?.treasury_id == treasuryId
    );
  }, [treasuryId]);

  const renderAccountItem = useCallback(
    ({ item }: { item: stacAccount }) => (
      <AddAccountPreview
        account={item}
        treasuryId={treasury?.treasury_id ?? ""}
      />
    ),
    []
  );

  const accounts = useMemo(() => {
    if (SEARCH_VALUE == "") return [];

    return (
      listUsersAccountsQuery?.data?.filter((user) =>
        user?.username
          ?.trim()
          .toLocaleLowerCase()
          .includes(SEARCH_VALUE?.trim().toLocaleLowerCase())
      ) ?? []
    );
  }, [
    SEARCH_VALUE,
    listUsersAccountsQuery?.isPending,
    listUsersAccountsQuery?.data?.length,
  ]);

  return (
    <SafeAreaView style={[container, { paddingTop: 0, paddingHorizontal: 0 }]}>
      <View style={[flexRow, styles.search_ctr]}>
        <Feather name="search" size={20} color={colors.textsecondary} />
        <Input
          value={SEARCH_VALUE}
          placeholderText="Search..."
          inputctrsxstyles={{
            width: SCREEN_WIDTH - 28,
            paddingHorizontal: 8,
            borderBottomWidth: 0,
          }}
          onChangeText={(text) => search_state.setValue("search", text)}
        />
      </View>

      {accounts?.length == 0 && (
        <Animated.Text
          entering={FadeInUp}
          exiting={FadeOutDown}
          style={[
            textRegular,
            {
              marginTop: 16,
              textAlign: "center",
              color: colors.textsecondary,
            },
          ]}
          allowFontScaling={false}
        >
          Start typing to find a new member for{" "}
          <Text
            style={[textBold, { color: colors.textsecondary }]}
            allowFontScaling={false}
          >
            {treasury?.treasury_name}
          </Text>
        </Animated.Text>
      )}

      <FlatList
        data={accounts}
        keyExtractor={(item, index) => item?.account_id + index}
        renderItem={renderAccountItem}
      />

      <Animated.View
        entering={FadeInDown.delay(200)}
        style={[bottomCtr, flexRow, { bottom: insets.bottom }]}
      >
        <View style={[flexRow, styles.finders_ctr]}>
          <TouchableOpacity
            style={[flexRow, styles.finder]}
            onPress={() => scanMeQrDialog.openDialog()}
          >
            <Text style={textBold} allowFontScaling={false}>
              Scan Me
            </Text>
            <Ionicons name="scan" size={16} color={colors.textprimary} />
          </TouchableOpacity>
        </View>
      </Animated.View>

      <AddMemberQrScanner {...scanMeQrDialog} />
      <ConfirmAddMember {...confirmAddAMemberBtmSheet} />
    </SafeAreaView>
  );
}

export default function AddTreasuryMember() {
  return (
    <TreasuryIdContextProvider>
      <_AddTreasuryMember />
    </TreasuryIdContextProvider>
  );
}

const styles = StyleSheet.create({
  search_ctr: {
    position: "fixed",
    paddingLeft: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.dividerlight,
    justifyContent: "flex-start",
    gap: 0,
  },
  finders_ctr: {
    padding: 2,
    paddingHorizontal: 3,
    borderWidth: 0.5,
    borderRadius: radius.xl,
    borderColor: colors.dividerlight,
    backgroundColor: colors.brandsoft,
  },
  finder: {
    paddingVertical: 4,
    paddingHorizontal: 16,
    borderRadius: radius.xl,
  },
});
