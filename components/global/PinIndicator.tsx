import { StyleSheet, View } from "react-native";
import Animated, { BounceIn, BounceOut } from "react-native-reanimated";
import { colors } from "@/constants/colors";
import { flexRow, radius } from "@/constants/styles";

interface Props {
  pin: string;
}

export const PinIndicator = ({ pin }: Props) => {
  return (
    <View style={[flexRow, { gap: 16 }]}>
      <View style={[flexRow, styles.numberctr]}>
        {pin.length >= 1 && (
          <Animated.View
            entering={BounceIn}
            exiting={BounceOut}
            style={styles.number}
          />
        )}
      </View>

      <View style={[flexRow, styles.numberctr]}>
        {pin.length >= 2 && (
          <Animated.View
            entering={BounceIn}
            exiting={BounceOut}
            style={styles.number}
          />
        )}
      </View>

      <View style={[flexRow, styles.numberctr]}>
        {pin.length >= 3 && (
          <Animated.View
            entering={BounceIn}
            exiting={BounceOut}
            style={styles.number}
          />
        )}
      </View>

      <View style={[flexRow, styles.numberctr]}>
        {pin.length >= 4 && (
          <Animated.View
            entering={BounceIn}
            exiting={BounceOut}
            style={styles.number}
          />
        )}
      </View>

      <View style={[flexRow, styles.numberctr]}>
        {pin.length >= 5 && (
          <Animated.View
            entering={BounceIn}
            exiting={BounceOut}
            style={styles.number}
          />
        )}
      </View>

      <View style={[flexRow, styles.numberctr]}>
        {pin.length == 6 && (
          <Animated.View
            entering={BounceIn}
            exiting={BounceOut}
            style={styles.number}
          />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  numberctr: {
    width: 28,
    height: 28,
    borderWidth: 0.5,
    borderColor: colors.divider,
    borderRadius: radius.sm,
  },
  number: {
    width: 12,
    height: 12,
    borderRadius: radius.full,
    backgroundColor: colors.accentalt,
  },
});
