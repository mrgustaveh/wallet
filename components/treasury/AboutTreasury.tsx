import { Text, View } from "react-native";
import { Image } from "expo-image";
import Animated, { FadeInUp } from "react-native-reanimated";
import SimpleLineIcons from "@expo/vector-icons/SimpleLineIcons";
import Ionicons from "@expo/vector-icons/Ionicons";
import { AccountInfoCtr } from "../account/AccountInfo";
import { ASSETS_IMAGES, blurhash } from "@/constants/imgblur";
import { flexRow, radius, textBold, textRegular } from "@/constants/styles";
import { colors } from "@/constants/colors";

export const AboutTreasury = () => {
  return (
    <Animated.View
      entering={FadeInUp}
      style={{ marginTop: 48, paddingHorizontal: 8 }}
    >
      <View style={flexRow}>
        <Image
          source={{ uri: ASSETS_IMAGES.rcsgicon }}
          placeholder={{ blurhash }}
          contentPosition="center"
          contentFit="fill"
          transition={1000}
          style={{
            width: 150,
            height: 150,
          }}
        />
      </View>

      <Text
        style={[textBold, { marginTop: 10, fontSize: 18, textAlign: "center" }]}
        allowFontScaling={false}
      >
        Satcq Group Savings
      </Text>
      <Text
        style={[
          textRegular,
          {
            paddingHorizontal: 16,
            textAlign: "center",
            color: colors.textsecondary,
          },
        ]}
        allowFontScaling={false}
      >
        Join or start a rotating credit{"\n"}and savings group to start saving
      </Text>

      <View style={[flexRow, { marginTop: 16 }]}>
        <Text allowFontScaling={false} style={textBold}>
          How it works
        </Text>
        <SimpleLineIcons name="question" size={12} color={colors.textprimary} />
      </View>

      <View
        style={{
          marginTop: 8,
          borderWidth: 0.5,
          borderColor: colors.dividerlight,
          borderRadius: radius.md,
        }}
      >
        <AccountInfoCtr
          disabled
          icon={
            <Ionicons
              name="people-circle-outline"
              size={24}
              color={colors.textprimary}
            />
          }
          title="Create or Join a savings group"
          placeholder="Create your own savings group or join an existing group"
          ctrsxstyles={{ gap: 6 }}
        />
        <AccountInfoCtr
          disabled
          icon={
            <Ionicons name="add-circle" size={24} color={colors.textprimary} />
          }
          title="Save monthly"
          placeholder="Contribute monthly to the group's treasury"
          ctrsxstyles={{ gap: 6 }}
        />
        <AccountInfoCtr
          disabled
          icon={
            <Ionicons
              name="arrow-up-circle"
              size={24}
              color={colors.textprimary}
            />
          }
          title="Monthly beneficiaries"
          placeholder="The treasurer distributes contributions to a beneficiary"
          ctrsxstyles={{ gap: 6 }}
        />
      </View>
      <Text
        style={[
          textRegular,
          { marginTop: 4, fontSize: 10, color: colors.textsecondary },
        ]}
        allowFontScaling={false}
      >
        Beneficiaries are determined by an assigned number
      </Text>
    </Animated.View>
  );
};
