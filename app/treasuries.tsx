import { Fragment, useCallback, useState } from "react";
import { FlatList, RefreshControl, StyleSheet, Text, View } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useTreasury } from "@/hooks/stacq/useTreasury";
import { Button, FAB } from "@/components/global/Buttons";
import { AboutTreasury } from "@/components/treasury/AboutTreasury";
import { TreasuryPreview } from "@/components/treasury/TreasuryPreview";
import { LoadingContainer } from "@/components/global/LoadingContainer";
import { Treasury as TreasuryType } from "@/helpers/stacapi/treasury";
import { bottomCtr, container, textBold } from "@/constants/styles";
import { colors } from "@/constants/colors";

export default function Treasury() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { getTreasuriesQuery } = useTreasury({});

  const [refreshing, setrefreshing] = useState<boolean>(false);

  const onRefresh = useCallback(async () => {
    setrefreshing(true);
    await getTreasuriesQuery?.refetch();
    setrefreshing(false);
  }, []);

  const renderTreasuryItem = useCallback(
    ({ item }: { item: TreasuryType }) => <TreasuryPreview treasury={item} />,
    []
  );

  return (
    <SafeAreaView style={[container, { paddingHorizontal: 0 }]}>
      {getTreasuriesQuery?.isPending ||
      (getTreasuriesQuery?.isFetched &&
        getTreasuriesQuery?.data?.length == 0) ? (
        <AboutTreasury />
      ) : (
        <FlatList
          data={getTreasuriesQuery?.data}
          keyExtractor={(item, index) => item?.treasury_id + index}
          renderItem={renderTreasuryItem}
          refreshControl={
            <RefreshControl
              colors={[colors.textprimary]}
              progressBackgroundColor={colors.secondary}
              refreshing={refreshing}
              onRefresh={onRefresh}
            />
          }
        />
      )}

      {getTreasuriesQuery?.data?.length == 0 ? (
        <View style={[bottomCtr, { bottom: insets.bottom }]}>
          <Button onPressButton={() => router.push("/treasurycreate")}>
            <Text
              style={[textBold, { color: colors.primary }]}
              allowFontScaling={false}
            >
              Create a Savings Group
            </Text>
            <Ionicons
              name="people-circle-outline"
              size={24}
              color={colors.primary}
            />
          </Button>
        </View>
      ) : (
        <FAB
          icon={<Ionicons name="add" size={30} color={colors.primary} />}
          onpress={() => router.push("/treasurycreate")}
        />
      )}

      {getTreasuriesQuery?.isFetching && <LoadingContainer />}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({});
