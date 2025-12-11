import { memo, useMemo } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Animated, { FadeInUp, FadeOutDown } from "react-native-reanimated";
import { Image } from "expo-image";
import { useTreasuryIdCtx } from "@/context/treasuryContext";
import { useToast } from "@/hooks/usetoast";
import { stacAccount } from "@/helpers/stacapi/account";
import { blurhash } from "@/constants/imgblur";
import { shortenString } from "@/utils/string";
import { colors } from "@/constants/colors";
import { flexRow, radius, textBold, textRegular } from "@/constants/styles";
import { storage } from "@/utils/storage";
import { useTreasury } from "@/hooks/stacq/useTreasury";

export const AddAccountPreview = memo(
  ({ account, treasuryId }: { account: stacAccount; treasuryId: string }) => {
    const { getTreasuriesQuery } = useTreasury({});
    const { state: treasuryIdCtx, confirmAddAMemberBtmSheet } =
      useTreasuryIdCtx();
    const { showToast } = useToast();

    const accaddress = storage.getString("accaddress");
    const accountIsOwner = account?.address === accaddress;

    const treasury = useMemo(() => {
      return getTreasuriesQuery?.data?.find(
        (_treasury) => _treasury?.treasury_id == treasuryId
      );
    }, [treasuryId]);

    const findUser = () => {
      if (
        accountIsOwner ||
        treasury?.members?.find(
          (_member) => _member?.account?.address == account?.address
        )
      ) {
        showToast(
          "ERROR",
          `${shortenString(account?.username ?? "", {
            leading: 4,
            trailing: 2,
          })} is already in the group`
        );
        return;
      }

      const lastAssignedNumber =
        treasury?.members?.at(-1)?.assigned_number || 0;

      treasuryIdCtx.setValue("selectedAccounToadd", account);
      treasuryIdCtx.setValue("selectedTreasuryId", treasuryId);
      treasuryIdCtx.setValue(
        "accountToAddAssignedNumber",
        lastAssignedNumber + 1
      );

      confirmAddAMemberBtmSheet.openBottomSheet();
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
