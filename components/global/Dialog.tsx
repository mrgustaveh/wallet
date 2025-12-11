import { StyleSheet, Text, View } from "react-native";
import { Loading } from "@/assets/animations";
import { colors } from "@/constants/colors";
import { flexCol, radius, textBold } from "@/constants/styles";

interface Props {
  message?: string;
}

export const LoadingDialog = ({ message }: Props) => {
  return (
    <View style={[StyleSheet.absoluteFill, flexCol, styles.container]}>
      <View style={[flexCol, styles.contentctr]}>
        <Loading width={90} height={90} />

        {message && (
          <Text
            style={[
              textBold,
              { paddingHorizontal: 10, fontSize: 14, textAlign: "center" },
            ]}
            allowFontScaling={false}
          >
            {message}
          </Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.primarylight,
    zIndex: 10000,
  },
  contentctr: {
    width: "65%",
    height: 200,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    elevation: 20,
    shadowOffset: { width: 0, height: 10 },
    shadowColor: colors.textprimary,
    shadowOpacity: 0.25,
    shadowRadius: 20,
  },
});
