import { Fragment, useCallback, useMemo } from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  FlatList,
  RefreshControl,
  SectionList,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import { router, useLocalSearchParams } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useSession } from "@clerk/clerk-expo";
import { Image } from "expo-image";
import Feather from "@expo/vector-icons/Feather";
import Ionicons from "@expo/vector-icons/Ionicons";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  addDays,
  compareAsc,
  compareDesc,
  format,
  lastDayOfMonth,
  parseISO,
} from "date-fns";
import {
  TreasuryIdContextProvider,
  useTreasuryIdCtx,
} from "@/context/treasuryContext";
import { useTreasury } from "@/hooks/stacq/useTreasury";
import { useTransactions } from "@/hooks/stacq/useTransactions";
import { useStacqAuth } from "@/hooks/stacq/useStacqAuth";
import { useBottomSheet } from "@/hooks/usebottomsheet";
import { useDialog } from "@/hooks/usedialog";
import { useToast } from "@/hooks/usetoast";
import { TreasuryMember } from "@/components/treasury/TreasuryMember";
import { TreasuryContribution } from "@/components/treasury/TreasuryContribution";
import { TreasuryDistribution } from "@/components/treasury/TreasuryDistribution";
import { TreasuryInfo } from "@/components/treasury/TreasuryInfo";
import { FabAbsolute } from "@/components/global/Buttons";
import { AccountInfoCtr } from "@/components/account/AccountInfo";
import { MemberInfo } from "@/components/treasury/MemberInfo";
import { BeneficiaryInfo } from "@/components/treasury/BeneficiaryInfo";
import { ContributionInfo } from "@/components/treasury/ContributionInfo";
import { Contribute } from "@/components/treasury/Contribute";
import { BeneficiaryDistribute } from "@/components/treasury/BeneficiaryDistribute";
import { PinDialog } from "@/components/auth/PinDialog";
import { LoadingDialog } from "@/components/global/Dialog";
import { Member, Contribution, Distribution } from "@/helpers/stacapi/treasury";
import {
  container,
  flexCol,
  flexRow,
  radius,
  textBold,
  textRegular,
} from "@/constants/styles";
import { colors } from "@/constants/colors";
import { blurhash } from "@/constants/imgblur";
import { shortenString } from "@/utils/string";
import { formatDateToStr } from "@/utils/dates";
import { distributeToBeneficiary } from "@/helpers/treasury";
import { performTokenTransaction, TOKENS } from "@/helpers/transactions";
import { storage } from "@/utils/storage";
import { formatFloatNumber, formatTokentUnits } from "@/utils/format";

const treasuryIdSchema = z.object({
  category: z.enum(["members", "contributions", "distributions"]),
  refreshing: z.boolean(),
});

type TREASURY_ID_SCHEMA_TYPE = z.infer<typeof treasuryIdSchema>;

interface ContribSection {
  title: string;
  data: Contribution[];
  sortKey: Date;
}

interface DistribSection {
  title: string;
  data: Distribution[];
  sortKey: Date;
}

function TreasuryId() {
  const insets = useSafeAreaInsets();
  const { session } = useSession();
  const { EXCHANGE_RATE_USD, tokenPriceQuery } = useTransactions({});
  const { treasuryId, treasuryAddress } = useLocalSearchParams<{
    treasuryId: string;
    treasuryAddress: string;
  }>();
  const {
    getTreasuriesQuery,
    contributionMutation,
    treasuryBalanceQuery,
    distributionMutation,
  } = useTreasury({ treasuryAddress: treasuryAddress });
  const { getAccountQuery } = useStacqAuth({});
  const { showToast } = useToast();
  const treasuryInfoBtmSheet = useBottomSheet();
  const contributeBtmSheet = useBottomSheet();
  const distributeBtmSheet = useBottomSheet();
  const contribPinDialog = useDialog();
  const distribPinDialog = useDialog();
  const {
    state: treasuryCtxState,
    memberInfoBtmSheet,
    contribInfoBtmSheet,
    beneficiaryInfoBtmSheet,
  } = useTreasuryIdCtx();

  const treasuryId_state = useForm<TREASURY_ID_SCHEMA_TYPE>({
    resolver: zodResolver(treasuryIdSchema),
    defaultValues: {
      category: "members",
      refreshing: false,
    },
  });

  const secretkey = storage.getString("r_secretkey");
  const accaddress = storage.getString("accaddress");
  const CATEGORY = treasuryId_state.watch("category");
  const REFRESHING = treasuryId_state.watch("refreshing");
  const STATUS = treasuryCtxState.watch("treasuryStatus");

  const treasury = useMemo(() => {
    return getTreasuriesQuery?.data?.find(
      (_treasury) => _treasury?.treasury_id == treasuryId
    );
  }, [treasuryId, REFRESHING]);

  const launchTreasuryContract = async () => {
    const explorer = `https://sepolia.voyager.online/contract/${treasury?.treasury_address}`;
    await WebBrowser.openBrowserAsync(explorer);
  };

  const renderMemberItem = useCallback(
    ({ item }: { item: Member }) => (
      <TreasuryMember treasurer={treasury?.treasurer!} member={item} />
    ),
    []
  );

  const renderContribItem = useCallback(
    ({ item }: { item: Contribution }) => (
      <TreasuryContribution
        treasurer={treasury?.treasurer!}
        contribution={item}
      />
    ),
    []
  );

  const renderDistribItem = useCallback(
    ({ item }: { item: Distribution }) => (
      <TreasuryDistribution
        treasurer={treasury?.treasurer!}
        distribution={item}
      />
    ),
    []
  );

  const conTributeToTreasury = async () => {
    try {
      treasuryCtxState.setValue("treasuryStatus", "processing");
      showToast("SUCCESS", "Processing, please wait...");

      const member_acc = treasury?.members?.find(
        (_treasury) =>
          _treasury?.account?.address === getAccountQuery?.data?.address
      );

      const contribAmount = treasury?.minimum_contribution!;
      const amount_usdc =
        contribAmount / (EXCHANGE_RATE_USD * (tokenPriceQuery?.data || 0));

      const { issuccess, transactionhash } = await performTokenTransaction({
        rPrivateKey: secretkey!,
        tokenaddress: TOKENS.STRK_SEPOLIA,
        recipient: treasury?.treasury_address!,
        amount: amount_usdc,
        tokendecimals: 18,
      });

      if (issuccess && transactionhash) {
        contributionMutation
          .mutateAsync({
            sessionId: session?.id!,
            treasury: treasury?.treasury_id!,
            amount: amount_usdc,
            amount_kes: treasury?.minimum_contribution!,
            member: member_acc?.id!,
            transaction_hash: transactionhash,
          })
          .then(() => {
            treasuryCtxState.setValue("treasuryStatus", "success");
            showToast("SUCCESS", "Transaction completed successfully");
          })
          .catch(() => {
            treasuryCtxState.setValue("treasuryStatus", "failed");
            showToast("ERROR", "Transaction failed, try again");
          });
      }
    } catch (err) {
      treasuryCtxState.setValue("treasuryStatus", "failed");
      showToast("ERROR", "Transaction failed, try again");
    }
  };

  const sendToBeneficiary = async () => {
    try {
      treasuryCtxState.setValue("treasuryStatus", "processing");
      showToast("SUCCESS", "Sending, please wait...");

      const treasury_amount = Number(
        formatTokentUnits(treasuryBalanceQuery?.data ?? BigInt(0), 18)
      );
      const amount_kes =
        treasury_amount * EXCHANGE_RATE_USD * (tokenPriceQuery?.data || 0);

      const { transactionHash } = await distributeToBeneficiary({
        distAmount: treasury_amount.toString(),
        recipientAddr: nextReceipient?.account?.address!,
        treasuryAddress: treasury?.treasury_address!,
        rPrivateKey: secretkey!,
      });

      if (transactionHash) {
        distributionMutation
          .mutateAsync({
            amount: formatFloatNumber(treasury_amount),
            amount_kes: formatFloatNumber(amount_kes),
            receipient: nextReceipient?.id!,
            sessionId: session?.id!,
            transaction_hash: transactionHash,
            treasury: treasury?.treasury_id!,
          })
          .then(() => {
            treasuryCtxState.setValue("treasuryStatus", "success");
            showToast("SUCCESS", "Transaction completed successfully");
          })
          .catch(() => {
            treasuryCtxState.setValue("treasuryStatus", "failed");
            showToast("ERROR", "Transaction failed, try again");
          });
      }
    } catch (err) {
      treasuryCtxState.setValue("treasuryStatus", "failed");
      showToast("ERROR", "Transaction failed, try again");
    }
  };

  const groupContributionsByMonth = useMemo(() => {
    const grouped = treasury?.contributions?.reduce<
      Record<string, Contribution[]>
    >((groups, contribution) => {
      const date = parseISO(contribution?.created);
      const monthYear = format(date, "MMMM yyyy");

      if (!groups[monthYear]) groups[monthYear] = [];
      groups[monthYear]?.push(contribution);

      return groups;
    }, {});

    const sections: ContribSection[] = Object.entries(grouped ?? {}).map(
      ([month, items]) => {
        const sortedItems = [...items].sort((a, b) =>
          compareDesc(parseISO(a.created), parseISO(b.created))
        );
        const sortKey = parseISO(sortedItems[0].created);
        return { title: month, data: sortedItems, sortKey };
      }
    );

    sections.sort((a, b) => compareAsc(b.sortKey, a.sortKey));
    return sections;
  }, [treasuryId, treasury?.contributions?.length]);

  const groupDistributionsByMonth = useMemo(() => {
    const grouped = treasury?.distributions?.reduce<
      Record<string, Distribution[]>
    >((groups, contribution) => {
      const date = parseISO(contribution?.created);
      const monthYear = format(date, "MMMM yyyy");

      if (!groups[monthYear]) groups[monthYear] = [];
      groups[monthYear]?.push(contribution);

      return groups;
    }, {});

    const sections: DistribSection[] = Object.entries(grouped ?? {}).map(
      ([month, items]) => {
        const sortedItems = [...items].sort((a, b) =>
          compareDesc(parseISO(a.created), parseISO(b.created))
        );
        const sortKey = parseISO(sortedItems[0].created);
        return { title: month, data: sortedItems, sortKey };
      }
    );

    sections.sort((a, b) => compareAsc(b.sortKey, a.sortKey));
    return sections;
  }, [treasuryId, treasury?.distributions?.length]);

  const nextReceipient = useMemo(() => {
    const currentReceipient = treasury?.distributions?.at(-1);

    const next = treasury?.members?.find(
      (_member) =>
        _member?.assigned_number ==
        currentReceipient?.receipient?.assigned_number! + 1
    );
    return next || treasury?.members[0];
  }, [treasuryId, treasury?.distributions?.length, treasury?.members?.length]);

  const onRefresh = useCallback(async () => {
    treasuryId_state.setValue("refreshing", true);
    await getTreasuriesQuery?.refetch();
    await treasuryBalanceQuery?.refetch();
    treasuryId_state.setValue("refreshing", false);
  }, []);

  return (
    <SafeAreaView style={[container, { paddingHorizontal: 0 }]}>
      <TouchableOpacity
        onPress={() => treasuryInfoBtmSheet.openBottomSheet()}
        style={[flexRow, styles.treasuryinfo, { top: insets.top ?? 0 }]}
      >
        <MaterialCommunityIcons
          name="information"
          size={18}
          color={colors.brand}
        />
      </TouchableOpacity>

      <View style={[flexCol, { marginTop: 24 }]}>
        <Image
          source={{
            uri: treasury?.treasurer?.display_pic!,
          }}
          placeholder={{ blurhash }}
          contentPosition="center"
          contentFit="fill"
          transition={1000}
          style={styles.treasuerimage}
        />

        <View style={flexRow}>
          <Text
            style={[textBold, styles.textcenter, { fontSize: 14 }]}
            allowFontScaling={false}
          >
            {treasury?.treasury_name}
          </Text>
        </View>

        <View style={flexRow}>
          <TouchableOpacity
            style={[flexRow, styles.treaduryaddress]}
            onPress={launchTreasuryContract}
          >
            <Text
              style={[textBold, styles.placeholder, { fontSize: 10 }]}
              allowFontScaling={false}
            >
              {shortenString(treasury?.treasury_address ?? "", {
                leading: 6,
                trailing: 6,
              })}
            </Text>
            <Feather
              name="arrow-up-right"
              size={14}
              color={colors.textsecondary}
            />
          </TouchableOpacity>
        </View>
      </View>

      <View style={[flexRow, styles.categories]}>
        <TouchableOpacity
          style={[flexCol, styles.cat_ctr]}
          onPress={() => treasuryId_state.setValue("category", "members")}
        >
          <View style={[flexRow, styles.category]}>
            <Text
              style={[
                textRegular,
                styles.cat_text,
                CATEGORY == "members" && styles.activetext,
              ]}
              allowFontScaling={false}
            >
              Members
            </Text>

            <Ionicons
              name="people"
              size={16}
              color={
                CATEGORY == "members"
                  ? colors.textprimary
                  : colors.textsecondary
              }
            />
          </View>

          <View
            style={[
              styles.horz_divider,
              CATEGORY == "members" && styles.activedivider,
            ]}
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={[flexCol, styles.cat_ctr]}
          onPress={() => treasuryId_state.setValue("category", "contributions")}
        >
          <View style={[flexRow, styles.category]}>
            <Text
              style={[
                textRegular,
                styles.cat_text,
                CATEGORY == "contributions" && styles.activetext,
              ]}
              allowFontScaling={false}
            >
              Contributions
            </Text>

            <Ionicons
              name="add-circle"
              size={16}
              color={
                CATEGORY == "contributions"
                  ? colors.textprimary
                  : colors.textsecondary
              }
            />
          </View>

          <View
            style={[
              styles.horz_divider,
              CATEGORY == "contributions" && styles.activedivider,
            ]}
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={[flexCol, styles.cat_ctr]}
          onPress={() => treasuryId_state.setValue("category", "distributions")}
        >
          <View style={[flexRow, styles.category]}>
            <Text
              style={[
                textRegular,
                styles.cat_text,
                CATEGORY == "distributions" && styles.activetext,
              ]}
              allowFontScaling={false}
            >
              Beneficiaries
            </Text>

            <Ionicons
              name="arrow-up-circle"
              size={16}
              color={
                CATEGORY == "distributions"
                  ? colors.textprimary
                  : colors.textsecondary
              }
            />
          </View>

          <View
            style={[
              styles.horz_divider,
              CATEGORY == "distributions" && styles.activedivider,
            ]}
          />
        </TouchableOpacity>
      </View>

      {CATEGORY == "members" ? (
        <FlatList
          data={treasury?.members}
          keyExtractor={(item, index) => item?.id + index}
          renderItem={renderMemberItem}
          bounces={false}
          alwaysBounceVertical={false}
          refreshControl={
            <RefreshControl
              colors={[colors.textprimary]}
              progressBackgroundColor={colors.secondary}
              refreshing={REFRESHING}
              onRefresh={onRefresh}
            />
          }
          style={{ flex: 1 }}
        />
      ) : CATEGORY == "contributions" ? (
        <Fragment>
          <Animated.View entering={FadeInUp}>
            <AccountInfoCtr
              icon={
                <Ionicons
                  name="calendar"
                  size={16}
                  color={colors.textsecondary}
                />
              }
              title={formatDateToStr(
                addDays(
                  lastDayOfMonth(new Date()),
                  treasury?.monthlycontrib_day ?? 2
                ).toString()
              )}
              placeholder="Next Contribution Round"
              ctrsxstyles={{ gap: 6, paddingVertical: 10 }}
              disabled
            />
          </Animated.View>

          <SectionList
            sections={groupContributionsByMonth}
            keyExtractor={(item) => String(item?.id)}
            bounces={false}
            alwaysBounceVertical={false}
            stickySectionHeadersEnabled
            renderSectionHeader={({ section: { title } }) => (
              <View style={styles.sectionlistheader}>
                <Text
                  style={[textBold, styles.placeholder]}
                  allowFontScaling={false}
                >
                  {title}
                </Text>
              </View>
            )}
            renderItem={renderContribItem}
            refreshControl={
              <RefreshControl
                colors={[colors.textprimary]}
                progressBackgroundColor={colors.secondary}
                refreshing={REFRESHING}
                onRefresh={onRefresh}
              />
            }
          />
        </Fragment>
      ) : (
        <Fragment>
          <Animated.View entering={FadeInUp}>
            <AccountInfoCtr
              icon={
                <Image
                  source={{
                    uri: nextReceipient?.account?.display_pic!,
                  }}
                  placeholder={{ blurhash }}
                  contentPosition="center"
                  contentFit="fill"
                  transition={1000}
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: 30,
                  }}
                />
              }
              title={`#${nextReceipient?.assigned_number} - ${nextReceipient?.account?.username}`}
              placeholder="Next Beneficiary"
              ctrsxstyles={{ gap: 6, paddingVertical: 10 }}
              disabled
            />
          </Animated.View>

          <SectionList
            sections={groupDistributionsByMonth}
            keyExtractor={(item) => String(item?.id)}
            bounces={false}
            alwaysBounceVertical={false}
            stickySectionHeadersEnabled
            renderSectionHeader={({ section: { title } }) => (
              <View style={styles.sectionlistheader}>
                <Text
                  style={[textBold, styles.placeholder]}
                  allowFontScaling={false}
                >
                  {title}
                </Text>
              </View>
            )}
            renderItem={renderDistribItem}
            refreshControl={
              <RefreshControl
                colors={[colors.textprimary]}
                progressBackgroundColor={colors.secondary}
                refreshing={REFRESHING}
                onRefresh={onRefresh}
              />
            }
          />
        </Fragment>
      )}

      <Animated.View
        style={[flexCol, styles.fab_actions, { bottom: insets.bottom ?? 0 }]}
        entering={FadeInDown}
      >
        <FabAbsolute
          icon={<Ionicons name="add-circle" size={30} color={colors.primary} />}
          onpress={() => contributeBtmSheet.openBottomSheet()}
        />

        {treasury?.treasurer?.address === accaddress && (
          <Fragment>
            <FabAbsolute
              icon={
                <Ionicons
                  name="arrow-up-circle"
                  size={30}
                  color={colors.primary}
                />
              }
              onpress={() => distributeBtmSheet.openBottomSheet()}
            />

            <FabAbsolute
              icon={
                <Ionicons name="person-add" size={24} color={colors.primary} />
              }
              onpress={() =>
                router.push({
                  pathname: "/treasuryaddmember",
                  params: { treasuryId: treasury?.treasury_id },
                })
              }
            />
          </Fragment>
        )}
      </Animated.View>

      <TreasuryInfo
        {...treasuryInfoBtmSheet}
        treasuryName={treasury?.treasury_name!}
        created={treasury?.created!}
        treasurer={treasury?.treasurer!}
        treasuryAddress={treasury?.treasury_address!}
      />
      <MemberInfo {...memberInfoBtmSheet} />
      <ContributionInfo {...contribInfoBtmSheet} />
      <BeneficiaryInfo {...beneficiaryInfoBtmSheet} />
      <Contribute
        {...contributeBtmSheet}
        treasuryImage={treasury?.treasurer?.display_pic!}
        treasuryName={treasury?.treasury_name!}
        treasuryAddress={treasury?.treasury_address!}
        contribAmount={treasury?.minimum_contribution!}
        onContribute={() => contribPinDialog.openDialog()}
      />
      <BeneficiaryDistribute
        {...distributeBtmSheet}
        beneficiary={nextReceipient!}
        treasuryAddress={treasury?.treasury_address!}
        onDistribute={() => distribPinDialog.openDialog()}
      />
      <PinDialog
        {...contribPinDialog}
        pinAuthSuccess={conTributeToTreasury}
        dialogDescription={`Contribute to ${treasury?.treasury_name}`}
      />
      <PinDialog
        {...distribPinDialog}
        pinAuthSuccess={sendToBeneficiary}
        dialogDescription={`Send to ${nextReceipient?.account?.username}`}
      />

      {STATUS == "processing" && <LoadingDialog />}
    </SafeAreaView>
  );
}

export default function TreasuryIdProvider() {
  return (
    <TreasuryIdContextProvider>
      <TreasuryId />
    </TreasuryIdContextProvider>
  );
}

const styles = StyleSheet.create({
  textcenter: {
    textAlign: "center",
    textAlignVertical: "center",
  },
  placeholder: {
    color: colors.textsecondary,
  },
  treasuerimage: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  treaduryaddress: {
    padding: 2,
    paddingHorizontal: 4,
    paddingLeft: 6,
    borderRadius: radius.md,
    gap: 0,
    backgroundColor: colors.secondaryalt,
  },
  categories: {
    marginTop: 16,
    gap: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.dividerlight,
  },
  cat_ctr: {},
  category: {
    paddingHorizontal: 8,
  },
  cat_text: {
    color: colors.textsecondary,
  },
  activetext: {
    color: colors.textprimary,
  },
  horz_divider: {
    width: "100%",
    height: 2,
    marginTop: -2,
    borderRadius: radius.md,
    borderBottomRightRadius: 0,
    borderBottomLeftRadius: 0,
    backgroundColor: colors.dividerlight,
  },
  activedivider: {
    backgroundColor: colors.divider,
  },
  treasuryinfo: {
    position: "absolute",
    right: 10,
    width: 28,
    height: 28,
    borderWidth: 0.5,
    borderColor: colors.dividerlight,
    borderRadius: radius.sm,
    backgroundColor: colors.primary,
  },
  sectionlistheader: {
    paddingTop: 4,
    paddingBottom: 2,
    paddingHorizontal: 8,
    backgroundColor: colors.primary,
  },
  fab_actions: {
    position: "absolute",
    right: 10,
    gap: 8,
  },
});
