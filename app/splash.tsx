import { useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  BackHandler,
  TouchableOpacity,
} from "react-native";
import { useRouter } from "expo-router";
import { Image } from "expo-image";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Ionicons from "@expo/vector-icons/Ionicons";
import {
  bottomCtr,
  container,
  flexCol,
  flexRow,
  radius,
  textBold,
  textLight,
  textRegular,
} from "@/constants/styles";
import { colors } from "@/constants/colors";
import { SCREEN_WIDTH } from "@/constants/dimensions";
import { ASSETS_IMAGES, blurhash } from "@/constants/imgblur";

export default function Authentication() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const onGetStarted = async () => {
    router.push("/clerkauth");
  };

  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        BackHandler.exitApp();
        return true;
      }
    );

    return () => {
      subscription.remove();
    };
  }, []);

  return (
    <View style={[container, { padding: 0 }]}>
      <View style={[flexCol, { flex: 1 }]}>
        <Image
          source={{ uri: ASSETS_IMAGES.banner }}
          placeholder={{ blurhash }}
          contentPosition="center"
          contentFit="cover"
          style={{
            width: SCREEN_WIDTH,
            height: SCREEN_WIDTH,
          }}
        />
      </View>

      <View style={[bottomCtr, styles.bottom_ctr, { bottom: insets.bottom }]}>
        <View style={{ paddingHorizontal: 12 }}>
          <Text style={[textBold, { fontSize: 18 }]} allowFontScaling={false}>
            Welcome to the Stacq.
          </Text>
          <Text style={[textLight, { fontSize: 14 }]} allowFontScaling={false}>
            We make getting started with crypto easy{"\n"}and accesible for
            everyone.
          </Text>
        </View>

        <TouchableOpacity
          style={[flexRow, styles.bottomctr_action]}
          onPress={onGetStarted}
        >
          <Text style={[textBold, { fontSize: 16 }]} allowFontScaling={false}>
            Let's start{"\n"}
            <Text style={textRegular} allowFontScaling={false}>
              Get started with Stacq.
            </Text>
          </Text>

          <View style={[flexRow, styles.icon_ctr]}>
            <Ionicons
              name="arrow-forward-circle"
              size={26}
              color={colors.primary}
            />
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bottom_ctr: {
    paddingHorizontal: 0,
  },
  bottomctr_action: {
    marginHorizontal: 10,
    marginTop: 20,
    paddingTop: 8,
    borderTopWidth: 0.5,
    borderTopColor: colors.dividerlight,
    justifyContent: "space-between",
  },
  icon_ctr: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.brand,
  },
});
