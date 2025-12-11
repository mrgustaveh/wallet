import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useSession } from "@clerk/clerk-expo";
import { useRouter } from "expo-router";
import { Image } from "expo-image";
import { lastDayOfMonth, addDays } from "date-fns";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useStacqAuth } from "@/hooks/stacq/useStacqAuth";
import { useTreasury } from "@/hooks/stacq/useTreasury";
import { useToast } from "@/hooks/usetoast";
import { Button } from "@/components/global/Buttons";
import { AccountInfoCtr } from "@/components/account/AccountInfo";
import { Input } from "@/components/global/Input";
import { DayPicker } from "@/components/treasury/DayPicker";
import { deployTreasuryContract } from "@/helpers/treasury";
import {
  bottomCtr,
  container,
  flexRow,
  radius,
  textBold,
  textRegular,
} from "@/constants/styles";
import { formatDateToStr } from "@/utils/dates";
import { storage } from "@/utils/storage";
import { blurhash } from "@/constants/imgblur";
import { colors } from "@/constants/colors";

const createSchema = z.object({
  treasuryName: z.string(),
  minimumContribution: z.number(),
  monthlycontribDay: z.number(),
});

type CREATE_SCHEMA_TYPE = z.infer<typeof createSchema>;

export default function CreateTreasury() {
  const insets = useSafeAreaInsets();
  const { session } = useSession();
  const router = useRouter();
  const { getAccountQuery } = useStacqAuth({});
  const { createTreasuryMutation, createMemberMutation } = useTreasury({});
  const { showToast } = useToast();

  const create_form = useForm<CREATE_SCHEMA_TYPE>({
    resolver: zodResolver(createSchema),
    defaultValues: {
      treasuryName: "",
      monthlycontribDay: 2,
      minimumContribution: 0,
    },
  });

  const rPrivateKey = storage.getString("r_secretkey");
  const TREASURYNAME = create_form.watch("treasuryName");
  const MINCONTRIB = create_form.watch("minimumContribution");
  const CONTRIBDAY = create_form.watch("monthlycontribDay");

  const deployAndCreateTreasury = async () => {
    try {
      showToast("SUCCESS", "Processing, please wait...");

      const { transactionHash, treasuryAddress } = await deployTreasuryContract(
        { rPrivateKey: rPrivateKey! }
      );

      if (transactionHash && treasuryAddress) {
        createTreasuryMutation
          .mutateAsync({
            treasury_name: TREASURYNAME,
            treasury_address: treasuryAddress,
            minimum_contribution: MINCONTRIB,
            monthlycontrib_day: CONTRIBDAY,
            sessionId: session?.id!,
          })
          .then((res) => {
            createMemberMutation
              .mutateAsync({
                account: getAccountQuery?.data?.account_id!,
                assigned_number: 1,
                sessionId: session?.id!,
                treasury: res?.treasury_id!,
              })
              .then(() => {
                showToast("SUCCESS", "Group created successfully");
                router.back();
              })
              .catch(() => {
                showToast("ERROR", "Failed to create group, try again");
              });
          })
          .catch(() => {
            showToast("ERROR", "Failed to create group, try again");
          });
      }
    } catch (err) {
      showToast("ERROR", "Failed to create group, try again");
    }
  };

  return (
    <SafeAreaView style={container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 64 : 0}
      >
        <ScrollView>
          <Text
            style={[textBold, { marginTop: 32, textAlign: "center" }]}
            allowFontScaling={false}
          >
            Create a Savings Group
          </Text>

          <View style={[flexRow, styles.treasurer_ctr]}>
            <Image
              source={{ uri: getAccountQuery?.data?.display_pic ?? "" }}
              placeholder={{ blurhash }}
              contentPosition="center"
              contentFit="fill"
              transition={1000}
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
              }}
            />

            <View>
              <Text style={textBold} allowFontScaling={false}>
                {getAccountQuery?.data?.username} (You)
              </Text>
              <Text
                style={[textRegular, styles.placeholder]}
                allowFontScaling={false}
              >
                Treasurer
              </Text>
            </View>
          </View>

          <Input
            placeholderText="Group name"
            value={TREASURYNAME}
            onChangeText={(text) => create_form.setValue("treasuryName", text)}
            inputctrsxstyles={styles.input_ctr}
          />
          <Text
            style={[textRegular, styles.placeholder]}
            allowFontScaling={false}
          >
            Give your group a name
          </Text>

          <Input
            keyboardType="numeric"
            placeholderText="500 Kes"
            value={MINCONTRIB ? MINCONTRIB.toString() : ""}
            onChangeText={(text) =>
              create_form.setValue("minimumContribution", parseFloat(text))
            }
            inputctrsxstyles={styles.input_ctr}
          />
          <Text
            style={[textRegular, styles.placeholder]}
            allowFontScaling={false}
          >
            Set a minimmum monthly contribution amount
          </Text>

          <View
            style={[
              flexRow,
              {
                marginTop: 16,
                justifyContent: "flex-start",
                flexWrap: "wrap",
              },
            ]}
          >
            <DayPicker
              daysCount={2}
              daysPrefix="nd"
              isSelected={CONTRIBDAY == 2}
              onPress={() => create_form.setValue("monthlycontribDay", 2)}
            />

            <DayPicker
              daysCount={3}
              daysPrefix="rd"
              isSelected={CONTRIBDAY == 3}
              onPress={() => create_form.setValue("monthlycontribDay", 3)}
            />

            <DayPicker
              daysCount={5}
              daysPrefix="th"
              isSelected={CONTRIBDAY == 5}
              onPress={() => create_form.setValue("monthlycontribDay", 5)}
            />

            <DayPicker
              daysCount={7}
              daysPrefix="th"
              isSelected={CONTRIBDAY == 7}
              onPress={() => create_form.setValue("monthlycontribDay", 7)}
            />

            <DayPicker
              daysCount={10}
              daysPrefix="th"
              isSelected={CONTRIBDAY == 10}
              onPress={() => create_form.setValue("monthlycontribDay", 10)}
            />
          </View>

          <View
            style={{
              marginTop: 8,
              borderWidth: 0.5,
              borderRadius: radius.md,
              borderColor: colors.dividerlight,
            }}
          >
            <AccountInfoCtr
              icon={
                <Ionicons
                  name="calendar"
                  size={20}
                  color={colors.textsecondary}
                />
              }
              title={formatDateToStr(
                addDays(lastDayOfMonth(new Date()), CONTRIBDAY).toString()
              )}
              placeholder="First Contribution Round"
              ctrsxstyles={{ gap: 6, paddingVertical: 10 }}
              disabled
              islast
            />
          </View>
          <Text
            style={[textRegular, styles.placeholder, { marginTop: 4 }]}
            allowFontScaling={false}
          >
            Choose a day of the month when contributions should be made
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>

      <View style={[bottomCtr, { bottom: insets.bottom }]}>
        <Button onPressButton={deployAndCreateTreasury}>
          <Text
            style={[textBold, { color: colors.primary }]}
            allowFontScaling={false}
          >
            Create Savings Group
          </Text>
          <Ionicons name="people" size={24} color={colors.primary} />
        </Button>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  treasurer_ctr: {
    marginTop: 16,
    padding: 6,
    gap: 8,
    justifyContent: "flex-start",
    borderWidth: 1,
    borderRadius: radius.md,
    borderColor: colors.dividerlight,
  },
  placeholder: {
    fontSize: 10,
    color: colors.textsecondary,
  },
  input_ctr: {
    marginTop: 16,
    paddingHorizontal: 6,
    paddingVertical: 6,
  },
});
