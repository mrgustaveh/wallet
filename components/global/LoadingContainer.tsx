import { StyleSheet, Text } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Loading } from "@/assets/animations";
import { bottomCtr, flexRow, textBold, textRegular } from "@/constants/styles";
import { colors } from "@/constants/colors";

interface props {
  message?: string;
}

export const LoadingContainer = ({
  message = "Loading, please wait...",
}: props) => {
  const insets = useSafeAreaInsets();

  return (
    <Animated.View
      entering={FadeInDown}
      exiting={FadeInDown}
      style={[bottomCtr, flexRow, styles.container, { bottom: insets.bottom }]}
    >
      <Loading width={32} height={32} />
      <Text allowFontScaling={false} style={textBold}>
        {message}
      </Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    zIndex: 3000,
    paddingVertical: 6,
    borderTopWidth: 0.5,
    borderTopColor: colors.dividerlight,
    backgroundColor: colors.primary,
    justifyContent: "flex-start",
  },
});
