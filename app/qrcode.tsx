import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Image } from "expo-image";
import Ionicons from "@expo/vector-icons/Ionicons";
import QRCodeStyled from "react-native-qrcode-styled";
import { useStacqAuth } from "@/hooks/stacq/useStacqAuth";
import { AccountInfoCtr } from "@/components/account/AccountInfo";
import { LoadingContainer } from "@/components/global/LoadingContainer";
import {
  container,
  flexRow,
  radius,
  textBold,
  textLight,
  textRegular,
} from "@/constants/styles";
import { colors } from "@/constants/colors";
import { blurhash } from "@/constants/imgblur";

export default function QrCode() {
  const { getAccountQuery } = useStacqAuth({});

  return (
    <SafeAreaView style={container}>
      <ScrollView style={{ flex: 1 }}>
        <View style={[flexRow, { marginTop: 64 }]}>
          <View>
            <Image
              source={{ uri: getAccountQuery?.data?.display_pic ?? "" }}
              placeholder={{ blurhash }}
              contentPosition="center"
              contentFit="fill"
              transition={1000}
              style={{
                width: 100,
                height: 100,
                borderRadius: 60,
              }}
            />
          </View>

          <View style={[flexRow, styles.emojictr]}>
            <Text
              style={{
                fontSize: 16,
                textAlign: "center",
                textAlignVertical: "center",
              }}
              allowFontScaling={false}
            >
              {getAccountQuery?.data?.display_emoji ?? ""}
            </Text>
          </View>
        </View>

        <Text
          style={[
            textBold,
            { marginTop: 8, fontSize: 14, textAlign: "center" },
          ]}
          allowFontScaling={false}
        >
          {getAccountQuery?.data?.username ?? "..."}
        </Text>

        <View style={[flexRow, { marginTop: 10 }]}>
          <View style={[flexRow, styles.qrctr]}>
            <QRCodeStyled
              data={getAccountQuery?.data?.account_id ?? "user-id"}
              style={styles.qrsvg}
              padding={20}
              pieceBorderRadius={"50%"}
              size={220}
              color={colors.brand}
            />
          </View>
        </View>

        <Text
          style={[
            textRegular,
            { marginTop: 32, fontSize: 10, textAlign: "center" },
          ]}
          allowFontScaling={false}
        >
          Scan the QR code to
        </Text>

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
                name="arrow-down-circle"
                size={26}
                color={colors.textprimary}
              />
            }
            title="Send me money on Stacq"
            placeholder="Transafer funds to my Stacq account"
          />

          <AccountInfoCtr
            disabled
            icon={
              <Ionicons name="people" size={26} color={colors.textprimary} />
            }
            title="Add me to a savings group"
            placeholder="Add me to a Stacq rotating credit & savings group"
            islast
          />
        </View>
      </ScrollView>

      {getAccountQuery?.isPending && <LoadingContainer />}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  qrctr: {},
  qrsvg: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    overflow: "hidden",
    elevation: 20,
    shadowOffset: { width: 0, height: 10 },
    shadowColor: colors.textprimary,
    shadowOpacity: 0.25,
    shadowRadius: 20,
  },
  emojictr: {
    width: 30,
    height: 30,
    position: "absolute",
    transform: [{ translateX: 28 }, { translateY: 40 }],
    borderWidth: 0.5,
    borderColor: colors.dividerlight,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
  },
});
