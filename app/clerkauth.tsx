import { useCallback, useEffect } from "react";
import { BackHandler, StyleSheet, Text, View } from "react-native";
import * as WebBrowser from "expo-web-browser";
import * as AuthSession from "expo-auth-session";
import { Image } from "expo-image";
import { useSSO, useAuth } from "@clerk/clerk-expo";
import AntDesign from "@expo/vector-icons/AntDesign";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useToast } from "@/hooks/usetoast";
import { Button } from "@/components/global/Buttons";
import {
  bottomCtr,
  container,
  flexCol,
  flexRow,
  radius,
  textBold,
  textLight,
} from "@/constants/styles";
import { colors } from "@/constants/colors";
import { blurhash, ASSETS_IMAGES } from "@/constants/imgblur";
import { SCREEN_WIDTH } from "@/constants/dimensions";

WebBrowser.maybeCompleteAuthSession();

export default function Authentication() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { startSSOFlow } = useSSO();
  const { isSignedIn } = useAuth();
  const { showToast } = useToast();

  const onSubmitAuth = useCallback(
    async (strategy: "oauth_google" | "oauth_github" | "oauth_facebook") => {
      showToast("SUCCESS", "Setting things up...");

      try {
        const { createdSessionId, setActive } = await startSSOFlow({
          strategy: strategy,
          redirectUrl: AuthSession.makeRedirectUri({
            scheme: "stacq",
            path: "cryptoauth",
          }),
        });

        if (createdSessionId) {
          await setActive!({
            session: createdSessionId,
            navigate: ({ session }) => {
              router.replace("/cryptoauth");
            },
          });
        } else {
          showToast("ERROR", "Authentication failed, please try again");
        }
      } catch (err) {
        showToast("ERROR", "Authentication failed, please try again");
      }
    },
    []
  );

  useEffect(() => {
    if (isSignedIn) {
      router.replace("/cryptoauth");
    }
  }, [isSignedIn]);

  useEffect(() => {
    void WebBrowser.warmUpAsync();

    return () => {
      void WebBrowser.coolDownAsync();
    };
  }, []);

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
    <SafeAreaView style={[container, {}]}>
      <View style={[flexCol, { marginTop: 48 }]}>
        <Image
          source={{ uri: ASSETS_IMAGES.assetsusers }}
          placeholder={{ blurhash }}
          contentPosition="center"
          contentFit="contain"
          transition={1000}
          style={{ width: SCREEN_WIDTH, height: SCREEN_WIDTH }}
        />
      </View>

      <View style={flexRow}>
        <View style={[flexRow, styles.join]}>
          <Text style={[textBold, { fontSize: 14 }]} allowFontScaling={false}>
            Join the Stacq
          </Text>
          <Image
            source={require("@/assets/images/icon.png")}
            placeholder={{ blurhash }}
            contentPosition="center"
            contentFit="contain"
            transition={1000}
            style={{ width: 30, height: 30 }}
          />
        </View>
      </View>

      <View
        style={[bottomCtr, { bottom: insets.bottom + 4, paddingHorizontal: 0 }]}
      >
        <Text
          style={[
            textLight,
            {
              marginTop: 4,
              fontSize: 10,
              color: colors.textsecondary,
              textAlign: "center",
            },
          ]}
          allowFontScaling={false}
        >
          Choose a sign in method to get started.{"\n"}
          If you don't already have an account, we will create one for you.
        </Text>

        <View style={[flexRow, styles.auth_ctr]}>
          <Button
            onPressButton={() => onSubmitAuth("oauth_google")}
            sxstyles={[
              styles.auth_btn,
              {
                backgroundColor: colors.primary,
                borderWidth: 0.5,
                borderColor: colors.divider,
              },
            ]}
          >
            <AntDesign name="google" size={24} color={colors.textprimary} />
          </Button>

          <Button
            onPressButton={() => onSubmitAuth("oauth_github")}
            sxstyles={[
              styles.auth_btn,
              {
                backgroundColor: colors.textprimary,
              },
            ]}
          >
            <AntDesign name="github" size={24} color={colors.primary} />
          </Button>

          <Button
            onPressButton={() => onSubmitAuth("oauth_facebook")}
            sxstyles={[
              styles.auth_btn,
              {
                backgroundColor: colors.fbblue,
              },
            ]}
          >
            <Ionicons name="logo-facebook" size={28} color={colors.primary} />
          </Button>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  auth_ctr: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 0.5,
    borderTopColor: colors.dividerlight,
    gap: 12,
  },
  auth_btn: {
    width: "25%",
    gap: 8,
    height: 46,
  },
  join: {
    paddingVertical: 4,
    paddingLeft: 10,
    paddingRight: 6,
    borderWidth: 0.5,
    borderColor: colors.dividerlight,
    borderRadius: radius.md,
    gap: 0,
  },
});
