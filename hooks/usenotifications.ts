import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import { useMutation } from "@tanstack/react-query";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export function useNotification() {
  const getDeviceNotificationToken = async () => {
    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== "granted") {
      // failed to get push token for push notification
    }

    const tokenData = await Notifications.getDevicePushTokenAsync();
    return tokenData?.data;
  };

  const setupNotificationChannel = () => {
    if (Platform.OS === "android") {
      Notifications.setNotificationChannelAsync("default", {
        name: "Stacq",
        sound: "default",
        groupId: "",
        showBadge: true,
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
      });
    }
  };

  const triggerLocalNotification = async (args: {
    title: string;
    body: string;
  }) => {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: args.title,
        body: args.body,
      },
      trigger: null,
    });
  };

  return {
    getDeviceNotificationToken,
    setupNotificationChannel,
    triggerLocalNotification,
  };
}
