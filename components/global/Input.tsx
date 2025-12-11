import { FC } from "react";
import {
  StyleSheet,
  View,
  TextInput,
  TextInputProps,
  StyleProp,
  ViewStyle,
} from "react-native";
import { colors } from "@/constants/colors";
import { textBold } from "@/constants/styles";

interface inputProps extends TextInputProps {
  placeholderText: string;
  error?: boolean;
  inputctrsxstyles?: StyleProp<ViewStyle>;
}

export const Input: FC<inputProps> = ({
  value,
  placeholderText,
  inputctrsxstyles,
  onChangeText,
  error,
  ...rest
}) => {
  return (
    <View style={[styles.inputWrapper, inputctrsxstyles]}>
      <TextInput
        value={value}
        placeholder={placeholderText}
        placeholderTextColor={colors.textsecondary}
        cursorColor={colors.textprimary}
        onChangeText={onChangeText}
        style={[textBold, styles.input, error && { color: colors.danger }]}
        autoCapitalize="none"
        allowFontScaling={false}
        autoCorrect={false}
        {...rest}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  inputWrapper: {
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.dividerlight,
  },
  input: {
    margin: 0,
    padding: 0,
    fontSize: 14,
    color: colors.textprimary,
  },
});
