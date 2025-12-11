import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { flexCol, flexRow, textBold, textRegular } from "@/constants/styles";
import { colors } from "@/constants/colors";

export const DayPicker = ({
  daysCount,
  isSelected,
  daysPrefix,
  onPress,
}: {
  daysCount: number;
  isSelected: boolean;
  daysPrefix: string;
  onPress: () => void;
}) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        flexCol,
        styles.daypicker,
        isSelected && {
          backgroundColor: colors.secondary,
          borderColor: colors.secondary,
        },
      ]}
    >
      <View style={{ width: "100%" }}>
        <Ionicons name="calendar" size={16} color={colors.textsecondary} />

        <Text style={[textBold, { fontSize: 15 }]} allowFontScaling={false}>
          {daysCount}
          <Text style={textRegular} allowFontScaling={false}>
            {daysPrefix} day
          </Text>
        </Text>
      </View>

      <View style={[flexRow, { width: "100%", justifyContent: "flex-end" }]}>
        <Ionicons
          name="checkmark-circle"
          size={24}
          color={isSelected ? colors.success : colors.secondary}
        />
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  daypicker: {
    width: "32.5%",
    padding: 8,
    paddingRight: 0,
    paddingBottom: 0,
    borderWidth: 0.5,
    borderRadius: 12,
    borderColor: colors.dividerlight,
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
});
