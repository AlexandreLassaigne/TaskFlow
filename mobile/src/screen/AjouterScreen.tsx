import { createTask } from "@/services/api";
import { COULEURS } from "@/styles/couleurs";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Button,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { askPermissionPosition } from "@/services/permission";
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import * as Location from "expo-location";
import { LocationType } from "@/types/location";
import { formatDate, toMysqlFormat } from "@/utils/date";
import {
  askPermissionNotifications,
  scheduleReminder,
  saveReminder,
} from "@/services/notification";

// Écran d'ajout d'une tâche avec lieu et échéance optionnels.
export default function AjouterScreen(props: { navigation: any }) {
  const [sending, setSending] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState<LocationType | null>(null);
  const [deadline, setDeadline] = useState<Date | null>(null);
  const [possibleReminder, setPossibleReminder] = useState(false);
  const [pickerStart, setPickerStart] = useState<Date>(new Date());
  const [modePicker, setModePicker] = useState<"date" | "time" | null>(null);
  const [notifAuthorized, setNotifAuthorized] = useState(false);

  // Récupère la position actuelle et son adresse pour l'associer à la tâche.
  async function getLocation() {
    if (!(await askPermissionPosition())) return;
    try {
      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const { latitude, longitude } = position.coords;
      const [adresse] = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });
      const texte = [
        adresse.streetNumber,
        adresse.street,
        adresse.postalCode,
        adresse.city,
      ]
        .filter(Boolean)
        .join(" ");
      setLocation({ latitude, longitude, adresse: texte });
    } catch (e) {
      Alert.alert("Erreur", "Impossible d'obtenir la position");
    }
  }

  // Demande l'autorisation des notifications puis ouvre le sélecteur de date.
  async function chooseDeadline() {
    setNotifAuthorized(await askPermissionNotifications());
    setPickerStart(new Date(Date.now() + 2 * 3600000));
    setModePicker("date");
  }

  // Enregistre la date choisie et passe au choix de l'heure sur Android.
  function onChangeDeadline(event: DateTimePickerEvent, date?: Date) {
    if (event.type === "dismissed" || !date) return setModePicker(null);
    setDeadline(date);
    setPossibleReminder(date.getTime() - 3600000 > Date.now());
    if (Platform.OS === "android")
      setModePicker(modePicker === "date" ? "time" : null);
  }

  // Crée la tâche via l'API, programme son rappel si possible puis revient à la liste.
  async function handleAddTask() {
    if (title.trim() === "")
      return Alert.alert("Champ requis", "Veuillez saisir un nom de tâche.");
    setSending(true);
    let tache;
    try {
      tache = await createTask({
        titre: title,
        categorie_id: 2,
        latitude: location?.latitude ?? null,
        longitude: location?.longitude ?? null,
        adresse: location?.adresse ?? null,
        date_echeance: deadline ? toMysqlFormat(deadline) : null,
      });
    } catch {
      setSending(false);
      return Alert.alert("Erreur", "La tâche n'a pas pu être créée");
    }

    // Le rappel ne doit jamais empêcher la création
    if (deadline && notifAuthorized) {
      try {
        const notificationId = await scheduleReminder({
          id: tache.id,
          title,
          date_echeance: deadline,
        });
        if (notificationId) await saveReminder(tache.id, notificationId);
      } catch {
        Alert.alert(
          "Rappel",
          "La tâche est créée, mais le rappel n'a pas pu être programmé.",
        );
      }
    }
    setSending(false);
    props.navigation.goBack();
  }

  const status = [
    location && `✓ Lieu : ${location.adresse}`,
    deadline &&
      (notifAuthorized && possibleReminder
        ? "✓ Rappel programmé 1 h avant"
        : "⚠ Pas de rappel"),
  ]
    .filter(Boolean)
    .join(" · ");

  if (sending) {
    return <ActivityIndicator size="large" />;
  }
  return (
    <SafeAreaView style={styles.container}>
      <TextInput
        placeholder="Nom de la tâche"
        style={styles.input}
        value={title}
        onChangeText={setTitle}
      />
      <TextInput
        placeholder="Catégorie"
        style={styles.input}
        value={category}
        onChangeText={setCategory}
      />
      <Button
        title={
          deadline
            ? `📅 Échéance : ${formatDate(deadline)}`
            : "📅 Ajouter une échéance"
        }
        color={COULEURS.accent}
        onPress={chooseDeadline}
      />
      {modePicker && (
        <DateTimePicker
          value={deadline ?? pickerStart}
          mode={Platform.OS === "ios" ? "datetime" : modePicker}
          minimumDate={pickerStart}
          onChange={onChangeDeadline}
        />
      )}
      {Platform.OS === "ios" && modePicker && (
        <Button
          title="Valider l'échéance"
          onPress={() => setModePicker(null)}
        />
      )}
      <View style={styles.btn}>
        <Button
          title="📍 Lieu actuel"
          color={COULEURS.accent}
          onPress={getLocation}
        />
        {status !== "" && <Text style={styles.statut}>{status}</Text>}
        <Button
          title="Ajouter la tâche"
          color={COULEURS.primaire}
          onPress={handleAddTask}
          disabled={title.trim() === "" || sending}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  input: {
    width: "80%",
    height: 40,
    borderColor: "gray",
    borderWidth: 1,
    marginVertical: 10,
    padding: 10,
    borderRadius: 5,
  },
  button: {
    width: "80%",
    height: 40,
    backgroundColor: "#663399",
    borderRadius: 5,
    justifyContent: "center",
    alignItems: "center",
  },
  btn: {
    marginTop: 10,
    borderRadius: 10,
    gap: 10,
  },
  statut: { color: "green", fontSize: 12, textAlign: "center", maxWidth: 300 },
});
