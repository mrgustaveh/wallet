import { FC, Fragment, ReactNode, useEffect, useState } from "react";
import { StyleSheet, Pressable, View, BackHandler } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  runOnJS,
} from "react-native-reanimated";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { colors } from "@/constants/colors";
import { flexRow, radius } from "@/constants/styles";
import { SCREEN_HEIGHT } from "@/constants/dimensions";

type BottomSheetProps = {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  duration?: number;
  sheet_height?: number;
  show_anchor?: boolean;
};

export const BottomSheet: FC<BottomSheetProps> = ({
  isOpen,
  onClose,
  duration = 300,
  sheet_height = 280,
  show_anchor = true,
  children,
}) => {
  const insets = useSafeAreaInsets();

  const [visible, setVisible] = useState(false);
  const translateY = useSharedValue(SCREEN_HEIGHT);

  useEffect(() => {
    if (isOpen) {
      setVisible(true);
      translateY.value = withTiming(0, { duration });
    } else {
      translateY.value = withTiming(SCREEN_HEIGHT, { duration });
      const timeout = setTimeout(() => setVisible(false), duration);
      return () => clearTimeout(timeout);
    }
  }, [isOpen]);

  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (isOpen) {
        onClose();
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [isOpen]);

  const gesture = Gesture.Pan()
    .onChange((event) => {
      if (event.translationY > 0) {
        translateY.value = event.translationY;
      }
    })
    .onEnd((event) => {
      if (event.translationY > sheet_height / 3) {
        translateY.value = withTiming(SCREEN_HEIGHT, { duration }, () => {
          runOnJS(onClose)(); // safe — no nested timers
        });
      } else {
        translateY.value = withSpring(0, { damping: 15 });
      }
    });

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const backdropStyle = useAnimatedStyle(() => {
    const opacity = 1 - Math.min(translateY.value / sheet_height, 1);
    return { opacity };
  });

  if (!visible && !isOpen) return null;

  return (
    <Fragment>
      {visible && (
        <Pressable style={styles.backdrop} onPress={onClose}>
          <Animated.View
            style={[StyleSheet.absoluteFillObject, backdropStyle]}
          />
        </Pressable>
      )}

      <GestureDetector gesture={gesture}>
        <Animated.View
          style={[
            styles.sheet,
            {
              height: sheet_height + insets.bottom,
              paddingBottom: insets.bottom,
            },
            sheetStyle,
          ]}
        >
          {show_anchor && (
            <View style={[styles.anchorctr, flexRow]}>
              <View style={styles.anchor} />
            </View>
          )}
          {children}
        </Animated.View>
      </GestureDetector>
    </Fragment>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.375)",
    zIndex: 2000,
  },
  sheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    elevation: 20,
    shadowOffset: { width: 0, height: 10 },
    shadowColor: colors.textprimary,
    shadowOpacity: 0.25,
    shadowRadius: 20,
    zIndex: 2001,
  },
  anchorctr: {
    width: "100%",
    alignItems: "center",
  },
  anchor: {
    width: 100,
    height: 4,
    marginTop: 10,
    borderRadius: 16,
    backgroundColor: colors.divider,
  },
});
