import * as Location from "expo-location";
import * as ImagePicker from "expo-image-picker";
import { Alert, Linking } from "react-native";

// Demande l'accès à la localisation et propose d'ouvrir les Réglages s'il a été refusé définitivement.
export async function askPermissionPosition() {
  const actuallyAsked = await Location.getForegroundPermissionsAsync();

  if (actuallyAsked.granted) return true;

  const { granted, canAskAgain } =
    await Location.requestForegroundPermissionsAsync();

  if (granted) return true;

  if (!canAskAgain) {
    Alert.alert(
      "Position désactivée",
      "Autorisez la localisation dans les Réglages pour associer un lieu à vos tâches.",
      [
        { text: "Plus tard" },
        { text: "Ouvrir les Réglages", onPress: () => Linking.openSettings() },
      ],
    );
  }
  return false;
}

// Demande l'accès à l'appareil photo et propose d'ouvrir les Réglages s'il a été refusé définitivement.
export async function askPermissionCamera() {
  const current = await ImagePicker.getCameraPermissionsAsync();
  if (current.granted) return true;
  const { granted, canAskAgain } =
    await ImagePicker.requestCameraPermissionsAsync();
  if (granted) return true;
  if (!canAskAgain) {
    Alert.alert(
      "Caméra désactivée",
      "Autorisez l'appareil photo dans les Réglages.",
      [
        { text: "Plus tard" },
        { text: "Ouvrir les Réglages", onPress: () => Linking.openSettings() },
      ],
    );
  }
  return false;
}
