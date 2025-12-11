import { memo, useCallback, useMemo } from "react";
import {
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Image } from "expo-image";
import Animated, { FadeInUp, FadeOutDown } from "react-native-reanimated";
import Feather from "@expo/vector-icons/Feather";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useBottomSheet } from "@/hooks/usebottomsheet";
import { BottomSheet } from "../global/BottomSheet";
import { useStacqAuth } from "@/hooks/stacq/useStacqAuth";
import { useSendCtx } from "@/context/sendContext";
import { useToast } from "@/hooks/usetoast";
import { Input } from "../global/Input";
import { stacAccount } from "@/helpers/stacapi/account";
import { SCREEN_HEIGHT, SCREEN_WIDTH } from "@/constants/dimensions";
import { colors } from "@/constants/colors";
import { flexRow, radius, textBold, textRegular } from "@/constants/styles";
import { shortenString } from "@/utils/string";
import { blurhash } from "@/constants/imgblur";
import { storage } from "@/utils/storage";

type props = {} & ReturnType<typeof useBottomSheet>;

const searchStateSchema = z.object({
  search: z.string(),
});

type SEARCH_STATE_SCHEMA_TYPE = z.infer<typeof searchStateSchema>;

export const SearchFinder = ({ isOpen, hideBottomSheet }: props) => {
  const { listUsersAccountsQuery } = useStacqAuth({});

  const search_state = useForm<SEARCH_STATE_SCHEMA_TYPE>({
    resolver: zodResolver(searchStateSchema),
    defaultValues: {
      search: "",
    },
  });

  const SEARCH_VALUE = search_state.watch("search");

  const renderAccountItem = useCallback(
    ({ item }: { item: stacAccount }) => (
      <Account account={item} dismissDrawer={hideBottomSheet} />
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
    listUsersAccountsQuery?.data,
  ]);

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={hideBottomSheet}
      sheet_height={SCREEN_HEIGHT / 1.5}
      show_anchor={false}
    >
      <View style={styles.container}>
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
            autoFocus={isOpen}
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
            Start typing to find a receipient...
          </Animated.Text>
        )}

        <FlatList
          data={accounts}
          keyExtractor={(item, index) => item?.account_id + index}
          renderItem={renderAccountItem}
        />
      </View>
    </BottomSheet>
  );
};

const Account = memo(
  ({
    account,
    dismissDrawer,
  }: {
    account: stacAccount;
    dismissDrawer: () => void;
  }) => {
    const { state: send_state } = useSendCtx();
    const { showToast } = useToast();

    const accaddress = storage.getString("accaddress");
    const accountIsOwner = account?.address === accaddress;

    const findUser = () => {
      if (accountIsOwner) {
        showToast("ERROR", "Sorry, you can send money to yourself");
        return;
      }

      send_state.setValue("selectReceipientId", account?.account_id);
      send_state.setValue("selectReceipientAddress", account?.address!);
      dismissDrawer();
    };

    return (
      <Animated.View entering={FadeInUp} exiting={FadeOutDown}>
        <TouchableOpacity
          onPress={findUser}
          style={[flexRow, styles.account_container]}
        >
          <View
            style={[
              flexRow,
              {
                width: "100%",
                justifyContent: "flex-start",
                gap: 10,
              },
            ]}
          >
            <View style={[flexRow, { justifyContent: "flex-start" }]}>
              <Image
                source={{
                  uri: account?.display_pic!,
                }}
                placeholder={{ blurhash }}
                contentPosition="center"
                contentFit="fill"
                transition={1000}
                style={styles.account_image}
              />
              <View style={[flexRow, styles.emojictr]}>
                <Text style={styles.emoji} allowFontScaling={false}>
                  {account?.display_emoji}
                </Text>
              </View>
            </View>

            <View>
              <Text style={textBold} allowFontScaling={false}>
                {account?.username} {accountIsOwner && "(You)"}
              </Text>
              <Text
                style={[
                  textRegular,
                  { fontSize: 10, color: colors.textsecondary },
                ]}
                allowFontScaling={false}
              >
                {shortenString(account?.address ?? "")}
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  },
  (prevProps, nextProps) => {
    return prevProps.account.account_id === nextProps.account.account_id;
  }
);

const styles = StyleSheet.create({
  container: {
    width: "100%",
    height: "100%",
  },
  search_ctr: {
    paddingLeft: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.dividerlight,
    justifyContent: "flex-start",
    gap: 0,
  },
  account_container: {
    padding: 8,
    paddingBottom: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.dividerlight,
    justifyContent: "flex-start",
  },
  account_image: {
    width: 46,
    height: 46,
    borderRadius: 30,
  },
  emojictr: {
    width: 26,
    height: 26,
    gap: 0,
    position: "absolute",
    transform: [{ translateX: 26 }, { translateY: 14 }],
    borderWidth: 0.5,
    borderColor: colors.dividerlight,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
  },
  emoji: {
    textAlign: "center",
    textAlignVertical: "center",
  },
});
