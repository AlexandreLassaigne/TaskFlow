import * as Location from "expo-location";
import * as ImagePicker from "expo-image-picker";
import { Alert, Linking } from "react-native";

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

export async function askPermissionCamera() {
  const actuel = await ImagePicker.getCameraPermissionsAsync();
  if (actuel.granted) return true;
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
