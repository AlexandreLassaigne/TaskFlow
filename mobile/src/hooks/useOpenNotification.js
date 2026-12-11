import { useEffect } from "react";
import * as Notifications from "expo-notifications";
import { getTaskById } from "@/services/api";

let lastProcessed = null;

// Ouvre le détail de la tâche quand l'utilisateur touche une notification de rappel.
export function useOpenNotification(navigation) {
  useEffect(() => {
    // Charge la tâche liée à la notification et navigue vers son détail.
    async function open(response) {
      if (!response) return;
      const idNotif = response.notification.request.identifier;
      const taskId = response.notification.request.content.data?.taskId;
      if (!taskId || idNotif === lastProcessed) return;
      lastProcessed = idNotif;
      try {
        const task = await getTaskById(taskId);
        navigation.navigate("Detail", { task });
      } catch {}
    }
    Notifications.getLastNotificationResponseAsync().then(open);
    const subscription =
      Notifications.addNotificationResponseReceivedListener(open);
    return () => subscription.remove();
  }, [navigation]);
}
