import { StyleSheet, Text, View } from "react-native";
import Animated, { FadeInUp, FadeOutDown } from "react-native-reanimated";
import AntDesign from "@expo/vector-icons/AntDesign";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useToast } from "@/hooks/usetoast";
import { flexRow, radius, textBold } from "@/constants/styles";
import { colors } from "@/constants/colors";

export const Toast = () => {
  const { isvisible, toastvariant, toastmessage } = useToast();

  if (!isvisible && toastmessage == "") return null;

  return (
    <Animated.View
      entering={FadeInUp}
      exiting={FadeOutDown}
      style={[flexRow, styles.container]}
    >
      <View
        style={[
          flexRow,
          styles.iconctr,
          {
            backgroundColor:
              toastvariant == "SUCCESS" ? colors.success : colors.danger,
          },
        ]}
      >
        {toastvariant == "SUCCESS" ? (
          <AntDesign name="checkcircle" size={20} color={colors.primary} />
        ) : (
          <Ionicons name="warning" size={22} color={colors.primary} />
        )}
      </View>

      <Text style={[textBold, { paddingRight: 6 }]} allowFontScaling={false}>
        {toastmessage}
      </Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 40,
    left: 10,
    right: 10,
    justifyContent: "flex-start",
    gap: 8,
    padding: 8,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    elevation: 20,
    shadowOffset: { width: 0, height: 10 },
    shadowColor: colors.textprimary,
    shadowOpacity: 0.25,
    shadowRadius: 20,
    zIndex: 500,
  },
  iconctr: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    gap: 0,
  },
});
