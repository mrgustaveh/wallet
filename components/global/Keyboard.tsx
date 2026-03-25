import { useEffect, useRef, useState, useCallback, useMemo, memo } from "react";
import {
  Animated,
  View,
  Text,
  StyleSheet,
  Pressable,
  Easing,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Clipboard from "expo-clipboard";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Button } from "./Buttons";
import { flexRow, textBold, textRegular } from "@/constants/styles";
import { colors } from "@/constants/colors";

type Props = {
  visible: boolean;
  disableperiod?: boolean;
  shouldreset?: boolean;
  valuewaspasted?: boolean;
  renderCommitBtn?: boolean;
  commitBtnText?: string;
  disablecommitBtn?: boolean;
  commitBtnLoading?: boolean;
  kbvaluemaxlen?: number;
  onPresscommitBtn?: () => void;
  onValueChange: (value: string) => void;
};

const defaultKeys = [
  ["1", "2", "3"],
  ["4", "5", "6"],
  ["7", "8", "9"],
  [".", "0", "⌫"],
];

const KEY_STYLE = { flex: 1, marginHorizontal: 6 };

type KeyProps = {
  label: string;
  disableperiod?: boolean;
  onKeyPress: (key: string) => void;
};

const Key = memo(({ label, disableperiod, onKeyPress }: KeyProps) => {
  const scale = useRef(new Animated.Value(1)).current;

  const onPressIn = useCallback(() => {
    Animated.spring(scale, {
      toValue: 0.98,
      useNativeDriver: true,
      speed: 50,
      bounciness: 4,
    }).start();
  }, [scale]);

  const onPressOut = useCallback(() => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 50,
      bounciness: 4,
    }).start();
  }, [scale]);

  return (
    <Pressable
      onPress={() => onKeyPress(label)}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      disabled={label === "." && disableperiod}
      style={KEY_STYLE}
    >
      <Animated.View
        style={[flexRow, styles.key, { transform: [{ scale }] }]}
      >
        {label === "⌫" ? (
          <MaterialIcons
            name="keyboard-backspace"
            size={24}
            color={colors.textprimary}
          />
        ) : (
          <Text
            style={[
              textBold,
              {
                fontSize: label === "." ? 32 : 20,
                color:
                  label === "." && disableperiod
                    ? colors.divider
                    : colors.textprimary,
              },
            ]}
            allowFontScaling={false}
          >
            {label === "." ? "･" : label}
          </Text>
        )}
      </Animated.View>
    </Pressable>
  );
});

Key.displayName = "Key";

export const NumericKeyboard = ({
  visible,
  disableperiod = false,
  shouldreset = false,
  valuewaspasted = false,
  renderCommitBtn,
  commitBtnText = "Next",
  disablecommitBtn = false,
  commitBtnLoading = false,
  kbvaluemaxlen,
  onPresscommitBtn,
  onValueChange,
}: Props) => {
  const insets = useSafeAreaInsets();
  const [value, setValue] = useState("");

  const KEYBOARD_HEIGHT = renderCommitBtn
    ? 334 + insets.bottom
    : 278 + insets.bottom;

  const translateY = useRef(new Animated.Value(KEYBOARD_HEIGHT)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: 0,
          duration: 300,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 280,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: KEYBOARD_HEIGHT,
          duration: 240,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 180,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, KEYBOARD_HEIGHT, translateY, opacity]);

  useEffect(() => {
    if (kbvaluemaxlen && value.length > kbvaluemaxlen) {
      return;
    }
    onValueChange(value);
  }, [value, kbvaluemaxlen, onValueChange]);

  useEffect(() => {
    setValue("");
  }, [shouldreset]);

  const copy_callback = useCallback(async () => {
    const text = await Clipboard.getStringAsync();
    setValue(text);
  }, []);

  useEffect(() => {
    if (valuewaspasted) {
      copy_callback();
    }
  }, [valuewaspasted, copy_callback]);

  const handleKeyPress = useCallback((key: string) => {
    if (key === "⌫") {
      setValue((v) => v.slice(0, -1));
    } else if (key === ".") {
      setValue((v) => (v.includes(".") ? v : v + "."));
    } else {
      setValue((v) => v + key);
    }
  }, []);

  const rows = useMemo(() => defaultKeys, []);

  return (
    <Animated.View
      pointerEvents={visible ? "auto" : "none"}
      style={[
        styles.container,
        {
          height: KEYBOARD_HEIGHT,
          bottom: insets.bottom,
          transform: [{ translateY }],
          opacity,
        },
      ]}
    >
      {renderCommitBtn && (
        <View style={styles.commitbtnctr}>
          <Button
            onPressButton={renderCommitBtn ? onPresscommitBtn! : () => {}}
            disabled={disablecommitBtn}
            loading={commitBtnLoading}
          >
            <Text
              style={[textBold, { fontSize: 14, color: colors.primary }]}
              allowFontScaling={false}
            >
              {commitBtnText}
            </Text>
          </Button>
        </View>
      )}

      <View style={styles.grid}>
        {rows.map((row, ri) => (
          <View key={`r-${ri}`} style={[flexRow, styles.row]}>
            {row.map((k) => (
              <Key 
                key={k} 
                label={k}
                disableperiod={disableperiod}
                onKeyPress={handleKeyPress}
              />
            ))}
          </View>
        ))}
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: 8,
    overflow: "hidden",
    zIndex: 1000,
    backgroundColor: colors.primary,
  },
  commitbtnctr: {
    marginBottom: 8,
    paddingHorizontal: 10,
  },
  commitbtn: {},
  grid: {
    paddingHorizontal: 8,
    borderTopWidth: 0.5,
    borderTopColor: colors.dividerlight,
  },
  row: {
    marginVertical: 6,
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 0,
  },
  key: {
    width: "100%",
    height: 56,
    gap: 0,
  },
});
