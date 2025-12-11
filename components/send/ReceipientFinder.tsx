import { StyleSheet, View, Text, TouchableOpacity } from "react-native";
import Animated, { FadeInUp, FadeOutDown } from "react-native-reanimated";
import { Image } from "expo-image";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useStacqAuth } from "@/hooks/stacq/useStacqAuth";
import { useSendCtx } from "@/context/sendContext";
import { radius, flexRow, textBold, textRegular } from "@/constants/styles";
import { colors } from "@/constants/colors";
import { blurhash } from "@/constants/imgblur";

interface props {
  onScanReceipientQr?: () => void;
  onSearchReceipients?: () => void;
}

export const ReceipientFinder = ({
  onScanReceipientQr,
  onSearchReceipients,
}: props) => {
  const { state } = useSendCtx();

  const RECEIPIENT_ID = state?.watch("selectReceipientId");

  const { retrieveUserAccountQuery } = useStacqAuth({
    accountId: RECEIPIENT_ID,
  });

  return (
    <View style={[flexRow, styles.receipient_ctr]}>
      {RECEIPIENT_ID !== "" &&
      !retrieveUserAccountQuery?.isPending &&
      !retrieveUserAccountQuery?.isError ? (
        <Animated.View
          entering={FadeInUp}
          exiting={FadeOutDown}
          style={[flexRow, { justifyContent: "flex-start", gap: 10 }]}
        >
          <View style={[flexRow, { justifyContent: "flex-start" }]}>
            <Image
              source={{ uri: retrieveUserAccountQuery?.data?.display_pic! }}
              placeholder={{ blurhash }}
              contentPosition="center"
              contentFit="fill"
              transition={1000}
              style={styles.image}
            />
            <View style={[flexRow, styles.emojictr]}>
              <Text style={styles.emoji} allowFontScaling={false}>
                {retrieveUserAccountQuery?.data?.display_emoji}
              </Text>
            </View>
          </View>

          <View>
            <Text
              style={[textRegular, styles.placeholdertxt]}
              allowFontScaling={false}
            >
              Send to
            </Text>
            <Text style={textBold} allowFontScaling={false}>
              {retrieveUserAccountQuery?.data?.username}
            </Text>
          </View>
        </Animated.View>
      ) : (
        <Text
          allowFontScaling={false}
          style={[textRegular, styles.placeholdertxt]}
        >
          Who are you sending money to ? {"\n"}
          Search or use their Scan me QR code
        </Text>
      )}

      <View style={[flexRow, styles.finder_ctr]}>
        <TouchableOpacity
          style={[flexRow, styles.acc_finder]}
          onPress={onSearchReceipients}
        >
          <Ionicons name="search-circle" size={34} color={colors.brand} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[flexRow, styles.acc_finder]}
          onPress={onScanReceipientQr}
        >
          <Ionicons name="scan-circle" size={32} color={colors.brand} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  receipient_ctr: {
    position: "fixed",
    height: 64,
    paddingLeft: 8,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.dividerlight,
    justifyContent: "space-between",
  },
  image: {
    width: 48,
    height: 48,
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
  placeholdertxt: {
    color: colors.textsecondary,
  },
  finder_ctr: {
    height: "100%",
    justifyContent: "flex-end",
  },
  acc_finder: {
    width: 58,
    height: "100%",
  },
});
