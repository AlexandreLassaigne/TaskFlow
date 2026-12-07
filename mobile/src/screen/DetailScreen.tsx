import { updateTache, getByIdTache, sendPhoto } from "@/services/api";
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
import { Tache } from "@/types/tache";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";

export default function DetailScreen({ navigation, route }: any) {
  const [tache, setTache] = useState<Tache>(route.params.task);
  const [isDone, setIsDone] = useState(Boolean(route.params.task.terminee));
  const [position, setPosition] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [positionRefusee, setPositionRefusee] = useState(false);
  const [photoLocale, setPhotoLocale] = useState<string | null>(null);
  const [statutPhoto, setStatutPhoto] = useState<string | null>(null);

  const lat = tache.latitude != null ? Number(tache.latitude) : null;
  const lon = tache.longitude != null ? Number(tache.longitude) : null;
  const aUnLieu = lat !== null && lon !== null;

  useEffect(() => {
    getByIdTache(tache.id)
      .then(setTache)
      .catch(() => {});
  }, [tache.id]);

  useEffect(() => {
    if (!aUnLieu) return;
    let abonnement: Location.LocationSubscription | undefined;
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
      if (actif) abonnement = sub;
      else sub.remove();
    })();
    return () => {
      actif = false;
      abonnement?.remove();
    };
  }, [aUnLieu]);

  async function choisirPhoto(source: "camera" | "galerie") {
    if (source === "camera" && !(await askPermissionCamera())) return;
    try {
      const options: ImagePicker.ImagePickerOptions = {
        mediaTypes: ["images"],
        quality: 0.7,
      };
      const resultat =
        source === "camera"
          ? await ImagePicker.launchCameraAsync(options)
          : await ImagePicker.launchImageLibraryAsync(options);
      if (resultat.canceled) return;

      const image = resultat.assets[0];
      setPhotoLocale(image.uri); // aperçu immédiat, avant compression

      const contexte = ImageManipulator.manipulate(image.uri);
      if (image.width > 1280) contexte.resize({ width: 1280 });
      const rendu = await contexte.renderAsync();
      const compressee = await rendu.saveAsync({
        compress: 0.7,
        format: SaveFormat.JPEG,
      });

      setPhotoLocale(compressee.uri);
      setStatutPhoto("Envoi en cours…");
      const photo_url = await sendPhoto(tache.id, compressee);
      setTache((t) => ({ ...t, photo_url }));
      setStatutPhoto(
        `✓ Photo envoyée au serveur (${compressee.width}×${compressee.height})`,
      );
    } catch (e: any) {
      console.warn("Photo :", e?.response?.data ?? e?.message);
      setStatutPhoto("✗ " + (e?.message ?? "Erreur photo"));
    }
  }

  const handleCheck = async () => {
    const nouveauStatut = !isDone;
    try {
      await updateTache(tache.id, { terminee: nouveauStatut });
      if (nouveauStatut) await cancelReminder(tache.id);
      setIsDone(nouveauStatut);
      navigation.goBack();
    } catch {
      Alert.alert("Erreur", "Impossible de modifier la tâche.");
    }
  };

  const urlPhoto =
    photoLocale ??
    (tache.photo_url
      ? `http://${process.env.EXPO_PUBLIC_API_HOST}:3000${tache.photo_url}`
      : null);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.tasks}>
        <Text style={styles.taskTitle}>{tache.titre}</Text>
        <Text style={styles.taskCategory}>Catégorie : {tache.categorie}</Text>
        <Text style={styles.taskStatus}>
          Statut : {isDone ? "Terminée" : "À faire"}
        </Text>
        {tache.date_echeance && (
          <Text>
            📅 Échéance :{" "}
            {new Date(tache.date_echeance).toLocaleString("fr-FR")}
          </Text>
        )}

        {aUnLieu ? (
          <View style={styles.carte}>
            <Text style={styles.taskStatus}>📍 Lieu</Text>
            <Text>{tache.adresse}</Text>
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
                title={tache.titre}
                description={tache.adresse ?? ""}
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
            onPress={() => choisirPhoto("camera")}
          />
          <Button
            title="🖼 Galerie"
            color={COULEURS.accent}
            onPress={() => choisirPhoto("galerie")}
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
