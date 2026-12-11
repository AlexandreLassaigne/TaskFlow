import * as Notifications from "expo-notifications";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";

// Affiche les notifications avec bannière et son, même quand l'application est ouverte.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Crée le canal de notifications Android pour les rappels d'échéance.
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

// Demande l'autorisation d'envoyer des notifications et renvoie true si elle est accordée.
export async function askPermissionNotifications() {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const { granted } = await Notifications.requestPermissionsAsync();
  return granted;
}

const ONE_HOUR_MS = 60 * 60 * 1000;

// Programme une notification de rappel une heure avant l'échéance de la tâche.
export async function scheduleReminder(tache) {
  const reminder = new Date(
    new Date(tache.date_echeance).getTime() - ONE_HOUR_MS,
  );
  if (reminder <= new Date()) return null;
  return Notifications.scheduleNotificationAsync({
    content: {
      title: `⏰ Rappel : ${tache.titre}`,
      body: "Échéance dans 1 heure",
      data: { tacheId: tache.id },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: reminder,
      channelId: "rappels",
    },
  });
}

// Construit la clé de stockage du rappel d'une tâche.
const cle = (tacheId) => `rappel-${tacheId}`;

// Mémorise l'id de la notification programmée pour une tâche.
export async function saveReminder(tacheId, notificationId) {
  await AsyncStorage.setItem(cle(tacheId), notificationId);
}

// Annule le rappel programmé d'une tâche et l'efface du stockage.
export async function cancelReminder(tacheId) {
  const notificationId = await AsyncStorage.getItem(cle(tacheId));
  if (!notificationId) return;
  await Notifications.cancelScheduledNotificationAsync(notificationId);
  await AsyncStorage.removeItem(cle(tacheId));
}
