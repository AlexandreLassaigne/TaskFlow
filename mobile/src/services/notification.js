import * as Notifications from "expo-notifications";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function setupNotifications() {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("rappels", {
      name: "Rappels d'échéance",
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#FF231F7C",
    });
  }
}

export async function askPermissionNotifications() {
  const actuel = await Notifications.getPermissionsAsync();
  if (actuel.granted) return true;
  const { granted } = await Notifications.requestPermissionsAsync();
  return granted;
}

const ONE_HOUR_MS = 60 * 60 * 1000;

export async function scheduleReminder(tache) {
  const rappel = new Date(
    new Date(tache.date_echeance).getTime() - ONE_HOUR_MS,
  );
  if (rappel <= new Date()) return null;
  return Notifications.scheduleNotificationAsync({
    content: {
      title: `⏰ Rappel : ${tache.titre}`,
      body: "Échéance dans 1 heure",
      data: { tacheId: tache.id },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: rappel,
      channelId: "rappels",
    },
  });
}

const cle = (tacheId) => `rappel-${tacheId}`;

export async function saveReminder(tacheId, notificationId) {
  await AsyncStorage.setItem(cle(tacheId), notificationId);
}

export async function cancelReminder(tacheId) {
  const notificationId = await AsyncStorage.getItem(cle(tacheId));
  if (!notificationId) return;
  await Notifications.cancelScheduledNotificationAsync(notificationId);
  await AsyncStorage.removeItem(cle(tacheId));
}
