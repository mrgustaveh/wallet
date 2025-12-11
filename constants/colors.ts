import { ColorValue } from "react-native";

export enum colors {
  primary = "rgba(255, 255, 255, 1)",
  primarylight = "rgba(255, 255, 255, 0.5)",
  textprimary = "rgba(0, 0, 0, 1)",
  textsecondary = "rgba(110, 122, 147, 1)",
  divider = "rgba(110, 122, 147, 0.5)",
  dividerlight = "rgba(110, 122, 147, 0.125)",
  success = "rgba(15, 177, 77, 1)",
  danger = "rgba(255, 82, 82, 1)",
  secondary = "rgba(233, 243, 244, 1)",
  secondaryalt = "rgba(233, 243, 244, 0.25)",
  accent = "rgba(33, 53, 71, 1)",
  accentalt = "rgba(42, 142, 158, 1)",
  lightshadow = "rgba(255 ,255 ,255 ,0.055)",
  qrcodebg = "rgba(110, 122, 147, 0.0125)",
  fbblue = "rgba(24, 119, 242, 1)",
  brand = "rgba(255, 44, 133, 1)",
  brandlight = "rgba(255, 133, 178, 1)",
  brandsoft = "rgba(255, 133, 178, 0.125)",
  branddark = "rgba(200, 22, 99, 1)",
}

export const primarygradient: readonly [ColorValue, ColorValue] = [
  colors.accentalt,
  colors.accentalt,
];

export const actionbtngradient: readonly [ColorValue, ColorValue] = [
  "#6366F1",
  "#8B5CF6",
];
