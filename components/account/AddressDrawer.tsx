import { StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import AntDesign from "@expo/vector-icons/AntDesign";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { useRouter } from "expo-router";
import { useBottomSheet } from "@/hooks/usebottomsheet";
import { BottomSheet } from "../global/BottomSheet";
import { AccountInfoCtr } from "./AccountInfo";
import {
  bottomCtr,
  flexRow,
  radius,
  textBold,
  textLight,
} from "@/constants/styles";
import { colors } from "@/constants/colors";
import { ASSETS_IMAGES, blurhash } from "@/constants/imgblur";
import { sleep } from "@/utils/sleep";

type Props = {} & ReturnType<typeof useBottomSheet>;

export const AddressDrawer = ({ isOpen, hideBottomSheet }: Props) => {
  const router = useRouter();

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={hideBottomSheet}
      sheet_height={300}
      show_anchor={false}
    >
      <View style={styles.container}>
        <Text
          style={[textBold, { textAlign: "center" }]}
          allowFontScaling={false}
        >
          My Address
        </Text>
        <Text
          style={[textLight, { fontSize: 10, textAlign: "center" }]}
          allowFontScaling={false}
        >
          Use your address to move your funds {"\n"} from a centralized exchange
          or another wallet
        </Text>

        <View
          style={[
            flexRow,
            styles.dashed,
            styles.usdc_ctr,
            { marginTop: 10, borderBottomWidth: 0 },
          ]}
        >
          <View style={flexRow}>
            <Image
              source={{ uri: ASSETS_IMAGES.strk }}
              placeholder={{ blurhash }}
              contentPosition="center"
              contentFit="fill"
              transition={1000}
              style={{
                width: 34,
                height: 34,
                borderRadius: 60,
              }}
            />

            <View style={styles.absolute_ctr}>
              <AntDesign name="checkcircle" size={16} color={colors.success} />
            </View>
          </View>

          <Text
            style={[textBold, { marginLeft: -14 }]}
            allowFontScaling={false}
          >
            Select Starknet{"\n"}
            <Text
              style={[textBold, { color: colors.textsecondary }]}
              allowFontScaling={false}
            >
              Network
            </Text>
          </Text>
        </View>

        <View
          style={[flexRow, styles.dashed, styles.usdc_ctr, { marginTop: 4 }]}
        >
          <View style={flexRow}>
            <Image
              source={{ uri: ASSETS_IMAGES.usdc }}
              placeholder={{ blurhash }}
              contentPosition="center"
              contentFit="fill"
              transition={1000}
              style={{
                width: 34,
                height: 34,
                borderRadius: 60,
              }}
            />

            <View style={styles.absolute_ctr}>
              <AntDesign name="checkcircle" size={16} color={colors.success} />
            </View>
          </View>

          <Text
            style={[textBold, { marginLeft: -14 }]}
            allowFontScaling={false}
          >
            Select USDC{"\n"}
            <Text
              style={[textBold, { color: colors.textsecondary }]}
              allowFontScaling={false}
            >
              Token
            </Text>
          </Text>
        </View>

        <Text
          style={[
            textLight,
            { marginTop: 10, fontSize: 10, textAlign: "center" },
          ]}
          allowFontScaling={false}
        >
          Only send{" "}
          <Text allowFontScaling={false} style={[textBold, { fontSize: 10 }]}>
            USDC
          </Text>{" "}
          to your{" "}
          <Text allowFontScaling={false} style={[textBold, { fontSize: 10 }]}>
            Stacq Account.
          </Text>{" "}
          If you send other assets, you'll need to use your private key to
          access them outside of{" "}
          <Text allowFontScaling={false} style={[textBold, { fontSize: 10 }]}>
            Stacq.
          </Text>{" "}
        </Text>

        <View style={[bottomCtr, styles.infoctr]}>
          <AccountInfoCtr
            icon={
              <MaterialCommunityIcons
                name="swap-horizontal-circle"
                size={24}
                color={colors.textprimary}
              />
            }
            title="Transfer to Stacq now"
            placeholder="Move your funds from another wallet or network"
            onclick={() => {
              hideBottomSheet();
              sleep(200).then(() => {
                router.push("/bridge");
              });
            }}
            ctrsxstyles={{ paddingLeft: 0 }}
            islast
          />
        </View>
      </View>
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "100%",
    height: "100%",
    padding: 10,
  },
  dashed: {
    borderStyle: "dashed",
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderTopColor: colors.dividerlight,
    borderBottomColor: colors.dividerlight,
  },
  absolute_ctr: {
    padding: 2,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    transform: [{ translateX: -16 }, { translateY: 8 }],
  },
  usdc_ctr: {
    paddingVertical: 8,
    justifyContent: "flex-start",
  },
  infoctr: {
    marginHorizontal: 8,
    borderWidth: 0.5,
    borderRadius: radius.md,
    borderColor: colors.dividerlight,
  },
});
