import TacheCard from "@/components/Tachecard";
import { COULEURS } from "@/styles/couleurs";
import { useCallback, useRef, useState } from "react";
import {
  Text,
  StyleSheet,
  View,
  FlatList,
  Button,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { deleteTache, getAllTaches, updateTache } from "@/services/api";
import { Tache, EvenementTempsReel } from "@/types/tache";
import { useFocusEffect } from "@react-navigation/native";
import { useSecousse } from "@/hooks/useSecousse";
import { useRealTime } from "@/hooks/useRealTime";
import { useOpenNotification } from "@/hooks/useOpenNotification";
import { cancelReminder } from "@/services/notification";

export default function AccueilScreen({ navigation }: any) {
  const [taches, setTaches] = useState<Tache[]>([]);
  const [chargement, setChargement] = useState<boolean>(true);
  const [erreur, setErreur] = useState<string | null>(null);
  const [refresh, setRefresh] = useState(false);
  const [bandeau, setBandeau] = useState<string | null>(null);
  const minuteurBandeau = useRef<ReturnType<typeof setTimeout> | null>(null);

  const chargerTaches = useCallback(async () => {
    try {
      setErreur(null);
      setTaches(await getAllTaches());
    } catch {
      setErreur("Erreur de chargement");
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      chargerTaches().finally(() => setChargement(false));
    }, [chargerTaches]),
  );

  async function onRefresh() {
    setRefresh(true);
    const data = await getAllTaches();
    setRefresh(false);
  }

  const afficherBandeau = useCallback((texte: string) => {
    setBandeau(texte);
    if (minuteurBandeau.current) clearTimeout(minuteurBandeau.current);
    minuteurBandeau.current = setTimeout(() => setBandeau(null), 2000);
  }, []);

  const rafraichir = useCallback(async () => {
    await chargerTaches();
    afficherBandeau("↻ Secousse détectée — liste rafraîchie");
  }, [chargerTaches, afficherBandeau]);
  useSecousse(rafraichir);

  useOpenNotification(navigation);

  const appliquerEvenement = useCallback((ev: EvenementTempsReel) => {
    switch (ev.type) {
      case "tache_creee":
        setTaches((prev) =>
          prev.some((t) => t.id === ev.tache.id) ? prev : [ev.tache, ...prev],
        );
        break;
      case "tache_modifiee":
        setTaches((prev) =>
          prev.map((t) => (t.id === ev.tache.id ? { ...t, ...ev.tache } : t)),
        );
        if (ev.tache.terminee) cancelReminder(ev.tache.id);
        break;
      case "tache_supprimee":
        setTaches((prev) => prev.filter((t) => t.id !== ev.tache.id));
        cancelReminder(ev.tache.id);
        break;
    }
  }, []);
  const connecte = useRealTime(appliquerEvenement);

  const handleDelete = async (id: number) => {
    setTaches((prev) => prev.filter((t) => t.id !== id));
    await cancelReminder(id);
    deleteTache(id).catch(() => chargerTaches());
  };

  const handleCheck = async (id: number) => {
    const terminee = !taches.find((t) => t.id === id)?.terminee;
    setTaches((prev) =>
      prev.map((t) => (t.id === id ? { ...t, terminee } : t)),
    );
    if (terminee) await cancelReminder(id);
    updateTache(id, { terminee }).catch(() => chargerTaches());
  };

  if (chargement) {
    return <ActivityIndicator size="large" />;
  }
  if (erreur) {
    return <Text style={{ color: "red" }}>{erreur}</Text>;
  }
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>TaskFlow</Text>
        <Text style={styles.subtitle}>Vos tâches du moment</Text>
      </View>
      <Text
        style={[
          styles.statut,
          { backgroundColor: connecte ? "#E3F5E6" : "#FDECEC" },
        ]}
      >
        {connecte ? "● Temps réel connecté" : "○ Reconnexion…"}
      </Text>
      {bandeau && <Text style={styles.bandeau}>{bandeau}</Text>}
      <View style={styles.button}>
        <Button
          title="Ajouter une tâche"
          onPress={() => navigation.navigate("Ajouter")}
          color={COULEURS.primaire}
        />
      </View>
      <FlatList
        data={taches}
        renderItem={({ item }: { item: Tache }) => (
          <TacheCard
            item={{
              ...item,
              onDelete: handleDelete,
              onCheck: handleCheck,
              onClick: () => navigation.navigate("Detail", { task: item }),
              id: item.id,
              title: item.titre,
              category: item.categorie,
              isDone: item.terminee,
            }}
          />
        )}
        refreshing={refresh}
        onRefresh={onRefresh}
        keyExtractor={(item) => item.id.toString()}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COULEURS.muted,
  },
  header: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
  },
  subtitle: {
    fontSize: 16,
    fontWeight: "600",
    marginTop: 10,
    marginLeft: 10,
  },
  button: {
    width: "40%",
    alignSelf: "center",
    padding: 10,
  },
  statut: {
    textAlign: "center",
    paddingVertical: 4,
    fontSize: 12,
    color: "#2E7D32",
  },
  bandeau: {
    textAlign: "center",
    padding: 8,
    backgroundColor: COULEURS.primaire,
    color: "white",
  },
});
