import { memo } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Animated, { FadeInUp, FadeOut } from "react-native-reanimated";
import { useRouter } from "expo-router";
import { Image } from "expo-image";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Treasury as TreasuryType } from "@/helpers/stacapi/treasury";
import { colors } from "@/constants/colors";
import { blurhash } from "@/constants/imgblur";
import { flexRow, radius, textBold, textRegular } from "@/constants/styles";
import { shortenString } from "@/utils/string";

export const TreasuryPreview = memo(
  ({ treasury }: { treasury: TreasuryType }) => {
    const router = useRouter();

    return (
      <Animated.View entering={FadeInUp} exiting={FadeOut}>
        <TouchableOpacity
          style={[flexRow, styles.container]}
          onPress={() =>
            router.push({
              pathname: "/treasuryid",
              params: {
                treasuryId: treasury?.treasury_id,
                treasuryAddress: treasury?.treasury_address,
              },
            })
          }
        >
          <View>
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

            <View style={[flexRow, styles.membercount]}>
              <Ionicons name="people" size={16} color={colors.brand} />
              <Text
                style={[textBold, { fontSize: 12 }]}
                allowFontScaling={false}
              >
                {treasury?.members?.length > 99
                  ? "99+"
                  : treasury?.members?.length}
              </Text>
            </View>
          </View>

          <View>
            <Text style={textBold} allowFontScaling={false}>
              {treasury?.treasury_name}
            </Text>
            <Text
              style={[
                textRegular,
                { marginTop: 2, fontSize: 10, color: colors.textsecondary },
              ]}
              allowFontScaling={false}
            >
              {shortenString(treasury?.treasury_address)}
            </Text>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  },
  (prevProps, nextProps) =>
    prevProps?.treasury?.treasury_id === nextProps?.treasury?.treasury_id
);

const styles = StyleSheet.create({
  container: {
    padding: 8,
    paddingVertical: 6,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.dividerlight,
    justifyContent: "flex-start",
    gap: 10,
  },
  treasuerimage: {
    width: 54,
    height: 54,
    borderRadius: 30,
  },
  membercount: {
    gap: 2,
    position: "absolute",
    transform: [{ translateX: 14 }, { translateY: 30 }],
    paddingLeft: 4,
    paddingRight: 8,
    paddingVertical: 1,
    borderWidth: 0.5,
    borderRadius: radius.md,
    borderColor: colors.dividerlight,
    backgroundColor: colors.primary,
  },
});
