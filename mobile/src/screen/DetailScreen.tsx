import { updateTask, getTaskById, sendPhoto } from "@/services/api";
import { COULEURS } from "@/styles/couleurs";
import { useEffect, useState } from "react";
import {
  Button,
  Text,
  StyleSheet,
  View,
  Alert,
  ScrollView,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import MapView, { Marker } from "react-native-maps";
import {
  askPermissionPosition,
  askPermissionCamera,
} from "@/services/permission";
import * as Location from "expo-location";
import * as ImagePicker from "expo-image-picker";
import { calculerDistance, formaterDistance } from "@/utils/distance";
import { cancelReminder } from "@/services/notification";
import { Task } from "@/types/tache";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";

// Écran de détail d'une tâche avec carte, distance, photo et changement de statut.
export default function DetailScreen({ navigation, route }: any) {
  const [task, setTask] = useState<Task>(route.params.task);
  const [isDone, setIsDone] = useState(Boolean(route.params.task.terminee));
  const [position, setPosition] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [positionRefusee, setPositionRefusee] = useState(false);
  const [photoLocale, setPhotoLocale] = useState<string | null>(null);
  const [statutPhoto, setStatutPhoto] = useState<string | null>(null);

  const lat = task.latitude != null ? Number(task.latitude) : null;
  const lon = task.longitude != null ? Number(task.longitude) : null;
  const place = lat !== null && lon !== null;

  useEffect(() => {
    getTaskById(task.id)
      .then(setTask)
      .catch(() => {});
  }, [task.id]);

  useEffect(() => {
    if (!place) return;
    let subscription: Location.LocationSubscription | undefined;
    let actif = true;
    (async () => {
      if (!(await askPermissionPosition())) return setPositionRefusee(true);
      const sub = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.Balanced,
          timeInterval: 10000,
          distanceInterval: 50,
        },
        (p) => setPosition(p.coords),
      );
      if (actif) subscription = sub;
      else sub.remove();
    })();
    return () => {
      actif = false;
      subscription?.remove();
    };
  }, [place]);

  // Prend ou choisit une photo, la compresse puis l'envoie au serveur.
  async function choosePhoto(source: "camera" | "galerie") {
    if (source === "camera" && !(await askPermissionCamera())) return;
    try {
      const options: ImagePicker.ImagePickerOptions = {
        mediaTypes: ["images"],
        quality: 0.7,
      };
      const result =
        source === "camera"
          ? await ImagePicker.launchCameraAsync(options)
          : await ImagePicker.launchImageLibraryAsync(options);
      if (result.canceled) return;

      const image = result.assets[0];
      setPhotoLocale(image.uri); // aperçu immédiat, avant compression

      const context = ImageManipulator.manipulate(image.uri);
      if (image.width > 1280) context.resize({ width: 1280 });
      const rendering = await context.renderAsync();
      const compressed = await rendering.saveAsync({
        compress: 0.7,
        format: SaveFormat.JPEG,
      });

      setPhotoLocale(compressed.uri);
      setStatutPhoto("Envoi en cours…");
      const photo_url = await sendPhoto(task.id, compressed);
      setTask((t) => ({ ...t, photo_url }));
      setStatutPhoto(
        `✓ Photo envoyée au serveur (${compressed.width}×${compressed.height})`,
      );
    } catch (e: any) {
      setStatutPhoto("✗ " + (e?.message ?? "Erreur photo"));
    }
  }

  // Inverse le statut terminé de la tâche puis revient à la liste.
  const handleCheck = async () => {
    const newStatus = !isDone;
    try {
      await updateTask(task.id, { terminee: newStatus });
      if (newStatus) await cancelReminder(task.id);
      setIsDone(newStatus);
      navigation.goBack();
    } catch {
      Alert.alert("Erreur", "Impossible de modifier la tâche.");
    }
  };

  const urlPhoto =
    photoLocale ??
    (task.photo_url
      ? `http://${process.env.EXPO_PUBLIC_API_HOST}:3000${task.photo_url}`
      : null);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.tasks}>
        <Text style={styles.taskTitle}>{task.titre}</Text>
        <Text style={styles.taskCategory}>Catégorie : {task.categorie}</Text>
        <Text style={styles.taskStatus}>
          Statut : {isDone ? "Terminée" : "À faire"}
        </Text>
        {task.date_echeance && (
          <Text>
            📅 Échéance : {new Date(task.date_echeance).toLocaleString("fr-FR")}
          </Text>
        )}

        {place ? (
          <View style={styles.carte}>
            <Text style={styles.taskStatus}>📍 Lieu</Text>
            <Text>{task.adresse}</Text>
            <Text style={styles.gris}>
              {lat!.toFixed(4)}, {lon!.toFixed(4)}
              {position &&
                ` · à ${formaterDistance(calculerDistance({ latitude: lat!, longitude: lon! }, position))} de vous`}
              {positionRefusee &&
                " · distance indisponible (localisation refusée)"}
            </Text>
            <MapView
              style={{ width: 280, height: 150, borderRadius: 8 }}
              initialRegion={{
                latitude: lat!,
                longitude: lon!,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
              }}
            >
              <Marker
                coordinate={{ latitude: lat!, longitude: lon! }}
                title={task.titre}
                description={task.adresse ?? ""}
              />
            </MapView>
          </View>
        ) : (
          <Text style={styles.gris}>Aucun lieu associé</Text>
        )}

        {urlPhoto && <Image source={{ uri: urlPhoto }} style={styles.photo} />}
        <View style={styles.ligne}>
          <Button
            title="📷 Prendre"
            color={COULEURS.primaire}
            onPress={() => choosePhoto("camera")}
          />
          <Button
            title="🖼 Galerie"
            color={COULEURS.accent}
            onPress={() => choosePhoto("galerie")}
          />
        </View>
        {statutPhoto && <Text style={{ color: "green" }}>{statutPhoto}</Text>}

        <View style={styles.btn}>
          <Button
            color={COULEURS.accent}
            title={
              isDone ? "Marquer comme non terminée" : "Marquer comme terminée"
            }
            onPress={handleCheck}
          />
          <Button
            color={COULEURS.muted}
            title="Retour"
            onPress={() => navigation.goBack()}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COULEURS.primaire,
  },
  tasks: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "white",
    padding: 20,
    borderRadius: 10,
    gap: 10,
  },
  taskTitle: {
    fontSize: 20,
    fontWeight: "bold",
  },
  taskCategory: {
    fontSize: 16,
    fontWeight: "bold",
  },
  taskStatus: {
    fontSize: 14,
    fontWeight: "bold",
  },
  taskLocation: {
    fontSize: 14,
    fontWeight: "bold",
  },
  btn: {
    marginTop: 10,
    borderRadius: 10,
    gap: 10,
  },
  carte: {
    backgroundColor: "#F7F7F7",
    padding: 10,
    borderRadius: 8,
    gap: 4,
    alignItems: "center",
  },
  gris: { color: "gray", fontSize: 12 },
  photo: { width: 280, height: 210, borderRadius: 8 },
  ligne: { flexDirection: "row", gap: 10 },
});
