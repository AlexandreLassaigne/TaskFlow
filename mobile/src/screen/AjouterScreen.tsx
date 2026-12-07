import { create } from "@/services/api";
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
import { formaterDate, versMysql } from "@/utils/date";
import {
  askPermissionNotifications,
  scheduleReminder,
  saveReminder,
} from "@/services/notification";

export default function AjouterScreen(props: { navigation: any }) {
  const [envoiEnCours, setEnvoiEnCours] = useState(false);
  const [titre, setTitre] = useState("");
  const [categorie, setCategory] = useState("");
  const [location, setLocation] = useState<LocationType | null>(null);
  const [echeance, setEcheance] = useState<Date | null>(null);
  const [modePicker, setModePicker] = useState<"date" | "time" | null>(null);
  const [notifAutorisee, setNotifAutorisee] = useState(false);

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

  async function choisirEcheance() {
    setNotifAutorisee(await askPermissionNotifications());
    setModePicker("date");
  }

  function onChangeEcheance(event: DateTimePickerEvent, date?: Date) {
    if (event.type === "dismissed" || !date) return setModePicker(null);
    setEcheance(date);
    if (Platform.OS === "android")
      setModePicker(modePicker === "date" ? "time" : null);
  }

  async function handleAjouterTache() {
    if (titre.trim() === "")
      return Alert.alert("Champ requis", "Veuillez saisir un nom de tâche.");
    setEnvoiEnCours(true);
    let tache;
    try {
      tache = await create({
        titre,
        categorie_id: 2,
        utilisateur_id: 1,
        latitude: location?.latitude ?? null,
        longitude: location?.longitude ?? null,
        adresse: location?.adresse ?? null,
        date_echeance: echeance ? versMysql(echeance) : null,
      });
    } catch (e: any) {
      console.warn("Création :", e?.response?.data ?? e?.message);
      setEnvoiEnCours(false);
      return Alert.alert("Erreur", "La tâche n'a pas pu être créée");
    }

    // Le rappel ne doit jamais empêcher la création
    if (echeance && notifAutorisee) {
      try {
        const notificationId = await scheduleReminder({
          id: tache.id,
          titre,
          date_echeance: echeance,
        });
        if (notificationId) await saveReminder(tache.id, notificationId);
      } catch (e: any) {
        console.warn("Rappel :", e?.message);
        Alert.alert(
          "Rappel",
          "La tâche est créée, mais le rappel n'a pas pu être programmé.",
        );
      }
    }
    setEnvoiEnCours(false);
    props.navigation.goBack();
  }

  const rappelPossible = echeance && echeance.getTime() - 3600000 > Date.now();
  const statuts = [
    location && `✓ Lieu : ${location.adresse}`,
    echeance &&
      (notifAutorisee && rappelPossible
        ? "✓ Rappel programmé 1 h avant"
        : "⚠ Pas de rappel"),
  ]
    .filter(Boolean)
    .join(" · ");

  if (envoiEnCours) {
    return <ActivityIndicator size="large" />;
  }
  return (
    <SafeAreaView style={styles.container}>
      <TextInput
        placeholder="Nom de la tâche"
        style={styles.input}
        value={titre}
        onChangeText={setTitre}
      />
      <TextInput
        placeholder="Catégorie"
        style={styles.input}
        value={categorie}
        onChangeText={setCategory}
      />
      <Button
        title={
          echeance
            ? `📅 Échéance : ${formaterDate(echeance)}`
            : "📅 Ajouter une échéance"
        }
        color={COULEURS.accent}
        onPress={choisirEcheance}
      />
      {modePicker && (
        <DateTimePicker
          value={echeance ?? new Date(Date.now() + 2 * 3600000)}
          mode={Platform.OS === "ios" ? "datetime" : modePicker}
          minimumDate={new Date()}
          onChange={onChangeEcheance}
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
        {statuts !== "" && <Text style={styles.statut}>{statuts}</Text>}
        <Button
          title="Ajouter la tâche"
          color={COULEURS.primaire}
          onPress={handleAjouterTache}
          disabled={titre.trim() === "" || envoiEnCours}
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
