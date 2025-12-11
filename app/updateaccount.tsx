import { useCallback, useEffect } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { ImageBackground } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { useRouter, useLocalSearchParams } from "expo-router";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSession, useUser } from "@clerk/clerk-expo";
import { useKeyboard } from "@/hooks/usekeyboard";
import { useToast } from "@/hooks/usetoast";
import { useStacqAuth } from "@/hooks/stacq/useStacqAuth";
import { Input } from "@/components/global/Input";
import { Button } from "@/components/global/Buttons";
import {
  bottomCtr,
  container,
  flexCol,
  flexRow,
  radius,
  textBold,
  textRegular,
} from "@/constants/styles";
import { blurhash } from "@/constants/imgblur";
import { colors } from "@/constants/colors";
import { SCREEN_WIDTH } from "@/constants/dimensions";

const updateStateSchema = z.object({
  username: z.string(),
  display_pic: z.string(),
  display_emoji: z.string(),
});

type UPDATE_STATE_SCHEMA_TYPE = z.infer<typeof updateStateSchema>;

export default function UpdateAccount() {
  const { user } = useUser();
  const insets = useSafeAreaInsets();
  const { session } = useSession();
  const { keyboardisVisible } = useKeyboard();
  const { showToast } = useToast();
  const { accountId } = useLocalSearchParams<{ accountId: string }>();
  const router = useRouter();
  const { getAccountQuery, updateAccountMutation } = useStacqAuth({});

  const update_state = useForm<UPDATE_STATE_SCHEMA_TYPE>({
    resolver: zodResolver(updateStateSchema),
    defaultValues: {
      username: "",
      display_pic: "",
      display_emoji: "",
    },
  });

  const USERNAME = update_state.watch("username");
  const DISPLAY_PIC = update_state.watch("display_pic");
  const DISPLAY_EMOJI = update_state.watch("display_emoji");

  const onPickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (status !== "granted") {
      showToast("ERROR", "Grant photos permission to update your profile");
      return;
    }

    const res = await ImagePicker.launchImageLibraryAsync({
      base64: true,
    });

    if (!res?.canceled) {
      showToast("SUCCESS", "Uploading image, please wait...");

      const pickedImage = res?.assets[0];

      const base64Image =
        pickedImage.mimeType === "image/png"
          ? `data:image/png;base64,${pickedImage.base64}`
          : `data:image/jpeg;base64,${pickedImage.base64}`;

      user
        ?.setProfileImage({ file: base64Image })
        .then((res) => {
          update_state.setValue("display_pic", res.publicUrl!);
          showToast("SUCCESS", "Image was uploaded successfully");
        })
        .catch((err) => {
          showToast("ERROR", "Your image may be too large, please try again");
        });
    }
  };

  const onUpdateAccount = () => {
    updateAccountMutation
      .mutateAsync({
        sessionId: session?.id!,
        account_id: accountId,
        username: USERNAME,
        display_pic: DISPLAY_PIC,
        display_emoji: DISPLAY_EMOJI,
      })
      .then(() => {
        showToast("SUCCESS", "Your account was updated successfully");
        router.back();
      })
      .catch(() => {
        showToast("ERROR", "Account update failed, try again");
      });
  };

  const getAccountCallback = useCallback(() => {
    update_state.setValue("username", getAccountQuery?.data?.username ?? "");
    update_state.setValue(
      "display_pic",
      getAccountQuery?.data?.display_pic ?? ""
    );
    update_state.setValue(
      "display_emoji",
      getAccountQuery?.data?.display_emoji ?? ""
    );
  }, [getAccountQuery?.isPending]);

  useEffect(() => {
    getAccountCallback();
  }, [getAccountQuery?.isPending]);

  return (
    <SafeAreaView style={container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 64 : 0}
      >
        <ScrollView>
          <View style={[flexRow, { marginTop: 64 }]}>
            <ImageBackground
              source={{ uri: DISPLAY_PIC }}
              placeholder={{ blurhash }}
              contentPosition="center"
              contentFit="fill"
              transition={1000}
              style={{
                width: 120,
                height: 120,
              }}
              imageStyle={{
                borderRadius: 60,
              }}
            >
              <Pressable
                style={[flexCol, styles.updateimg_ctr]}
                onPress={onPickImage}
              >
                <FontAwesome6
                  name="camera-rotate"
                  size={26}
                  color={colors.primary}
                />
              </Pressable>
            </ImageBackground>

            <View style={[flexRow, styles.emojictr]}>
              <Text
                style={{
                  fontSize: 18,
                  textAlign: "center",
                  textAlignVertical: "center",
                }}
                allowFontScaling={false}
              >
                {DISPLAY_EMOJI}
              </Text>
            </View>
          </View>

          <Input
            placeholderText="Choose a Username"
            value={USERNAME}
            onChangeText={(text) => update_state.setValue("username", text)}
            inputctrsxstyles={{
              marginTop: 16,
              paddingHorizontal: 6,
              paddingVertical: 6,
            }}
          />
          <Text
            allowFontScaling={false}
            style={[textRegular, { fontSize: 10, color: colors.textsecondary }]}
          >
            max 16 characters
          </Text>

          <View
            style={[
              flexRow,
              {
                marginTop: 20,
                justifyContent: "space-between",
                flexWrap: "wrap",
              },
            ]}
          >
            {EMOJIS?.map((emoji, idx) => (
              <TouchableOpacity
                onPress={() => update_state.setValue("display_emoji", emoji)}
                style={[
                  flexRow,
                  {
                    width: SCREEN_WIDTH / 3.25,
                    height: 60,
                    borderRadius: radius.md,
                    backgroundColor: colors.secondaryalt,
                  },
                ]}
                key={idx}
              >
                <Text style={{ fontSize: 32 }} allowFontScaling={false}>
                  {emoji}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {!keyboardisVisible && (
        <Animated.View
          entering={FadeIn}
          exiting={FadeOut}
          style={[bottomCtr, { bottom: insets.bottom }]}
        >
          <Button
            onPressButton={onUpdateAccount}
            disabled={
              updateAccountMutation?.isPending ||
              USERNAME == "" ||
              USERNAME?.length > 16
            }
            loading={updateAccountMutation?.isPending}
          >
            <Text
              style={[textBold, { color: colors.primary }]}
              allowFontScaling={false}
            >
              Update My Account
            </Text>
          </Button>
        </Animated.View>
      )}
    </SafeAreaView>
  );
}

const EMOJIS = [
  "🇰🇪",
  "🙂",
  "👌",
  "⛄",
  "🦉",
  "☯️",
  "🧭",
  "🔥",
  "🎉",
  "🃏",
  "🕶️",
  "📷",
  "☢️",
  "💯",
  "👋",
  "☀️",
  "⚽",
  "🎒",
];

const styles = StyleSheet.create({
  emojictr: {
    width: 34,
    height: 34,
    gap: 0,
    position: "absolute",
    transform: [{ translateX: 34 }, { translateY: 48 }],
    borderWidth: 0.5,
    borderColor: colors.dividerlight,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
  },
  updateimg_ctr: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.divider,
  },
});
