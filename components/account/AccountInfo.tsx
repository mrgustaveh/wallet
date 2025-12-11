import { ReactNode } from "react";
import {
  Text,
  StyleSheet,
  StyleProp,
  ViewStyle,
  TouchableOpacity,
} from "react-native";
import { colors } from "@/constants/colors";
import { flexRow, radius, textBold, textLight } from "@/constants/styles";

interface Props {
  icon: ReactNode;
  title: string;
  placeholder: string;
  iconfirst?: boolean;
  disabled?: boolean;
  islast?: boolean;
  ctrsxstyles?: StyleProp<ViewStyle>;
  onclick?: () => void;
}

export const AccountInfoCtr = ({
  icon,
  title,
  placeholder,
  disabled,
  islast,
  ctrsxstyles,
  onclick,
}: Props) => {
  return (
    <TouchableOpacity
      disabled={disabled}
      onPress={onclick}
      style={[
        flexRow,
        styles.accountinfo,
        ctrsxstyles,
        islast && { borderBottomWidth: 0 },
      ]}
    >
      {icon}

      <Text style={textBold} allowFontScaling={false}>
        {title}
        {"\n"}
        <Text style={[textLight, styles.placeholder]} allowFontScaling={false}>
          {placeholder}
        </Text>
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  accountinfo: {
    width: "100%",
    borderBottomWidth: 0.5,
    borderBottomColor: colors.dividerlight,
    paddingVertical: 12,
    paddingHorizontal: 8,
    justifyContent: "flex-start",
    gap: 10,
  },
  placeholder: {
    fontSize: 10,
    color: colors.textsecondary,
  },
});
