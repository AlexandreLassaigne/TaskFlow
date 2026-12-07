import { useEffect } from "react";
import * as Notifications from "expo-notifications";
import { getByIdTache } from "@/services/api";

let lastProcessed = null;

export function useOpenNotification(navigation) {
  useEffect(() => {
    async function open(response) {
      if (!response) return;
      const idNotif = response.notification.request.identifier;
      const tacheId = response.notification.request.content.data?.tacheId;
      if (!tacheId || idNotif === lastProcessed) return;
      lastProcessed = idNotif;
      try {
        const task = await getByIdTache(tacheId);
        navigation.navigate("Detail", { task });
      } catch {}
    }
    Notifications.getLastNotificationResponseAsync().then(open);
    const subscription =
      Notifications.addNotificationResponseReceivedListener(open);
    return () => subscription.remove();
  }, [navigation]);
}
