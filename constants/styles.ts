import { StyleProp, TextStyle, ViewStyle } from "react-native";
import { colors } from "./colors";

export const container: StyleProp<ViewStyle> = {
  flex: 1,
  padding: 10,
  paddingVertical: 0,
  backgroundColor: colors.primary,
};

export const flexRow: StyleProp<ViewStyle> = {
  display: "flex",
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "center",
  gap: 4,
};

export const flexCol: StyleProp<ViewStyle> = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  gap: 4,
};

const text: StyleProp<TextStyle> = {
  fontSize: 12,
  color: colors.textprimary,
};

export const textLight: StyleProp<TextStyle> = {
  ...text,
  fontFamily: "bcglight",
};

export const textRegular: StyleProp<TextStyle> = {
  ...text,
  fontFamily: "bcgregular",
};

export const textBold: StyleProp<TextStyle> = {
  ...text,
  fontFamily: "bcgbold",
};

export const bottomCtr: StyleProp<ViewStyle> = {
  position: "absolute",
  bottom: 0,
  left: 0,
  right: 0,
  paddingHorizontal: 8,
};

export const radius = {
  xs: 6,
  sm: 10,
  md: 16,
  xl: 28,
  full: "50%",
};
