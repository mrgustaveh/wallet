import { memo } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Animated, { FadeInUp, FadeOut } from "react-native-reanimated";
import { Image } from "expo-image";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useTreasuryIdCtx } from "@/context/treasuryContext";
import { Contribution as ContributionType } from "@/helpers/stacapi/treasury";
import { stacAccount } from "@/helpers/stacapi/account";
import { colors } from "@/constants/colors";
import { blurhash } from "@/constants/imgblur";
import { flexRow, radius, textBold, textRegular } from "@/constants/styles";

export const TreasuryContribution = memo(
  ({
    treasurer,
    contribution,
  }: {
    treasurer: stacAccount;
    contribution: ContributionType;
  }) => {
    const { state: treasuryIdState, contribInfoBtmSheet } = useTreasuryIdCtx();

    return (
      <Animated.View entering={FadeInUp} exiting={FadeOut}>
        <TouchableOpacity
          style={[flexRow, styles.container]}
          onPress={() => {
            treasuryIdState.setValue("groupTreasurer", treasurer);
            treasuryIdState.setValue("selectedContribution", contribution);
            contribInfoBtmSheet.openBottomSheet();
          }}
        >
          <View style={[flexRow, { gap: 8 }]}>
            <View>
              <Image
                source={{
                  uri: contribution?.member?.account?.display_pic!,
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
                  {contribution?.member?.account?.display_emoji}
                </Text>
              </View>
            </View>

            <View>
              <Text style={textBold} allowFontScaling={false}>
                #{contribution?.member?.assigned_number} -{" "}
                {contribution?.member?.account?.username}
              </Text>
              <Text
                style={[
                  textRegular,
                  { marginTop: 2, fontSize: 10, color: colors.textsecondary },
                ]}
                allowFontScaling={false}
              >
                {contribution?.amount_kes} Kes
              </Text>
            </View>
          </View>

          {treasurer?.address === contribution?.member?.account?.address && (
            <MaterialIcons name="verified" size={18} color={colors.success} />
          )}
        </TouchableOpacity>
      </Animated.View>
    );
  },
  (prevProps, nextProps) =>
    prevProps?.contribution?.id === nextProps?.contribution?.id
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
  txhash: {
    color: colors.textsecondary,
    fontSize: 10,
  },
});
