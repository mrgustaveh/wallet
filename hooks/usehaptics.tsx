import * as Haptics from "expo-haptics";

export function useHaptics() {
  const impactLight = () =>
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

  return { impactLight };
}
