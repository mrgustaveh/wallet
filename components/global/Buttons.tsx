import { ReactNode } from "react";
import {
  StyleSheet,
  TouchableOpacity,
  Text,
  StyleProp,
  ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Loading } from "@/assets/animations";
import { flexCol, flexRow, radius, textBold } from "@/constants/styles";
import { actionbtngradient, colors } from "@/constants/colors";

interface buttonProps {
  children: ReactNode;
  loading?: boolean;
  disabled?: boolean;
  cornerradius?: "sm" | "md";
  sxstyles?: StyleProp<ViewStyle>;
  onPressButton: () => void;
}

type actionButtonProps = {
  title: string;
  icon: ReactNode;
  onPress: () => void;
};

export const Button = ({
  children,
  disabled,
  loading,
  cornerradius = "md",
  sxstyles,
  onPressButton,
}: buttonProps) => {
  return (
    <TouchableOpacity
      disabled={disabled || loading}
      onPress={onPressButton}
      style={[
        flexRow,
        styles.button,
        {
          borderRadius: cornerradius == "sm" ? radius.sm : radius.md,
          backgroundColor:
            disabled || loading ? colors.brandsoft : colors.brand,
        },
        sxstyles,
      ]}
    >
      {loading ? <Loading /> : children}
    </TouchableOpacity>
  );
};

export const ActionButton = ({ title, icon, onPress }: actionButtonProps) => {
  return (
    <TouchableOpacity onPress={onPress} style={[flexCol, styles.buttonWrapper]}>
      <LinearGradient
        colors={actionbtngradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          flexCol,
          { width: "100%", height: "100%", gap: 0, borderRadius: 18 },
        ]}
      >
        {icon}
      </LinearGradient>

      <Text style={textBold} allowFontScaling={false}>
        {title}
      </Text>
    </TouchableOpacity>
  );
};

export const FAB = ({
  icon,
  onpress,
}: {
  icon: ReactNode;
  onpress: () => void;
}) => {
  const insets = useSafeAreaInsets();

  return (
    <TouchableOpacity
      style={[flexCol, styles.fab, { bottom: insets.bottom }]}
      onPress={onpress}
    >
      {icon}
    </TouchableOpacity>
  );
};

export const FabAbsolute = ({
  icon,
  onpress,
}: {
  icon: ReactNode;
  onpress: () => void;
}) => {
  return (
    <TouchableOpacity style={[flexCol, styles.fab_absolute]} onPress={onpress}>
      {icon}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    width: "auto",
    height: 46,
    overflow: "hidden",
  },
  buttonWrapper: {
    width: 64,
    height: 64,
  },
  fab: {
    position: "absolute",
    right: 8,
    width: 56,
    height: 56,
    borderRadius: radius.full,
    paddingHorizontal: 0,
    backgroundColor: colors.brand,
  },
  fab_absolute: {
    width: 56,
    height: 56,
    borderRadius: radius.full,
    paddingHorizontal: 0,
    backgroundColor: colors.brand,
  },
});
