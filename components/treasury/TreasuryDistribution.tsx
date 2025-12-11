import { memo } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Animated, { FadeInUp, FadeOut } from "react-native-reanimated";
import { Image } from "expo-image";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useTreasuryIdCtx } from "@/context/treasuryContext";
import { Distribution as DistributionType } from "@/helpers/stacapi/treasury";
import { stacAccount } from "@/helpers/stacapi/account";
import { colors } from "@/constants/colors";
import { blurhash } from "@/constants/imgblur";
import { flexRow, radius, textBold, textRegular } from "@/constants/styles";

export const TreasuryDistribution = memo(
  ({
    treasurer,
    distribution,
  }: {
    treasurer: stacAccount;
    distribution: DistributionType;
  }) => {
    const { state: treasuryIdState, beneficiaryInfoBtmSheet } =
      useTreasuryIdCtx();

    return (
      <Animated.View entering={FadeInUp} exiting={FadeOut}>
        <TouchableOpacity
          style={[flexRow, styles.container]}
          onPress={() => {
            treasuryIdState.setValue("groupTreasurer", treasurer);
            treasuryIdState.setValue("selectedBeneficiary", distribution);
            beneficiaryInfoBtmSheet.openBottomSheet();
          }}
        >
          <View style={[flexRow, { gap: 8 }]}>
            <View>
              <Image
                source={{
                  uri: distribution?.receipient?.account?.display_pic!,
                }}
                placeholder={{ blurhash }}
                contentPosition="center"
                contentFit="fill"
                transition={1000}
                style={styles.memberimage}
              />

              <View style={[flexRow, styles.emojictr]}>
                <Text
                  style={[textBold, { fontSize: 12 }]}
                  allowFontScaling={false}
                >
                  {distribution?.receipient?.account?.display_emoji}
                </Text>
              </View>
            </View>

            <View>
              <Text style={textBold} allowFontScaling={false}>
                #{distribution?.receipient?.assigned_number} -{" "}
                {distribution?.receipient?.account?.username}
              </Text>
              <Text
                style={[
                  textRegular,
                  { marginTop: 2, fontSize: 10, color: colors.textsecondary },
                ]}
                allowFontScaling={false}
              >
                {distribution?.amount_kes} Kes
              </Text>
            </View>
          </View>

          {treasurer?.address ===
            distribution?.receipient?.account?.address && (
            <MaterialIcons name="verified" size={18} color={colors.success} />
          )}
        </TouchableOpacity>
      </Animated.View>
    );
  },
  (prevProps, nextProps) =>
    prevProps?.distribution?.id === nextProps?.distribution?.id
);

const styles = StyleSheet.create({
  container: {
    padding: 8,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.dividerlight,
    justifyContent: "space-between",
    gap: 10,
  },
  memberimage: {
    width: 40,
    height: 40,
    borderRadius: 30,
  },
  emojictr: {
    width: 22,
    height: 22,
    position: "absolute",
    transform: [{ translateX: 20 }, { translateY: 20 }],
    borderWidth: 0.5,
    borderColor: colors.dividerlight,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
  },
  txhashctr: {
    paddingHorizontal: 4,
    paddingLeft: 6,
    borderRadius: radius.md,
    gap: 0,
    backgroundColor: colors.secondaryalt,
  },
  txhash: {
    color: colors.textsecondary,
    fontSize: 10,
  },
});
