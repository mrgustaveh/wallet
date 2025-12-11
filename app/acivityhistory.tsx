import { useCallback, useState } from "react";
import { FlatList, RefreshControl, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTransactions } from "@/hooks/stacq/useTransactions";
import { Activity } from "@/components/home/Activity";
import { LoadingContainer } from "@/components/global/LoadingContainer";
import { transactionType } from "@/helpers/stacapi/transactions";
import { container, textRegular } from "@/constants/styles";
import { colors } from "@/constants/colors";

export default function ActivityHistory() {
  const { transactionsQuery } = useTransactions({});

  const [refreshing, setrefreshing] = useState<boolean>(false);

  const onRefresh = useCallback(async () => {
    setrefreshing(true);
    await transactionsQuery?.refetch();
    setrefreshing(false);
  }, []);

  const renderActivityItem = useCallback(
    ({ item }: { item: transactionType }) => <Activity transaction={item} />,
    []
  );

  return (
    <SafeAreaView style={container}>
      <Text
        allowFontScaling={false}
        style={[textRegular, { paddingVertical: 16, textAlign: "center" }]}
      >
        Transaction History
      </Text>

      <FlatList
        data={transactionsQuery?.data}
        keyExtractor={(item, index) => item?.tx_id + index}
        renderItem={renderActivityItem}
        refreshControl={
          <RefreshControl
            colors={[colors.textprimary]}
            progressBackgroundColor={colors.secondary}
            refreshing={refreshing}
            onRefresh={onRefresh}
          />
        }
      />

      {transactionsQuery?.isPending && <LoadingContainer />}
    </SafeAreaView>
  );
}
