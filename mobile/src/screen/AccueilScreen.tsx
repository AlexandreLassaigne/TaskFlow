import TacheCard from "@/components/TaskCard";
import { COULEURS } from "@/styles/couleurs";
import { useCallback, useRef, useState } from "react";
import {
  Text,
  StyleSheet,
  View,
  FlatList,
  Button,
  ActivityIndicator,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { deleteTask, getAllTasks, updateTask } from "@/services/api";
import { Task, RealTimeEvent } from "@/types/tache";
import { useFocusEffect } from "@react-navigation/native";
import { useShake } from "@/hooks/useSecousse";
import { useRealTime } from "@/hooks/useRealTime";
import { useOpenNotification } from "@/hooks/useOpenNotification";
import { cancelReminder } from "@/services/notification";

// Écran d'accueil qui affiche la liste des tâches de l'utilisateur.
export default function AccueilScreen({ navigation }: any) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [refresh, setRefresh] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);
  const bannerTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Charge les tâches depuis l'API et gère l'état d'erreur.
  const loadTasks = useCallback(async () => {
    try {
      setError(null);
      setTasks(await getAllTasks());
    } catch {
      setError("Erreur de chargement");
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadTasks().finally(() => setLoading(false));
    }, [loadTasks]),
  );

  // Recharge la liste quand l'utilisateur tire vers le bas.
  const onRefresh = async () => {
    setRefresh(true);
    await loadTasks();
    setRefresh(false);
  };

  // Affiche un bandeau d'information pendant 2 secondes.
  const showBanner = useCallback((text: string) => {
    setBanner(text);
    if (bannerTimer.current) clearTimeout(bannerTimer.current);
    bannerTimer.current = setTimeout(() => setBanner(null), 2000);
  }, []);

  // Recharge la liste après une secousse et affiche un bandeau.
  const refreshTasks = useCallback(async () => {
    await loadTasks();
    showBanner("↻ Secousse détectée — liste rafraîchie");
  }, [loadTasks, showBanner]);
  useShake(refreshTasks);

  useOpenNotification(navigation);

  // Met à jour la liste selon l'événement temps réel reçu (création, modification ou suppression).
  const applyRealTimeEvent = useCallback((ev: RealTimeEvent) => {
    switch (ev.type) {
      case "tache_creee":
        setTasks((prev) =>
          prev.some((t) => t.id === ev.task.id) ? prev : [ev.task, ...prev],
        );
        break;
      case "tache_modifiee":
        setTasks((prev) =>
          prev.map((t) => (t.id === ev.task.id ? { ...t, ...ev.task } : t)),
        );
        if (ev.task.terminee) cancelReminder(ev.task.id);
        break;
      case "tache_supprimee":
        setTasks((prev) => prev.filter((t) => t.id !== ev.task.id));
        cancelReminder(ev.task.id);
        break;
    }
  }, []);
  const isConnected = useRealTime(applyRealTimeEvent);

  // Demande confirmation avant de supprimer une tâche.
  const confirmDelete = (id: number) => {
    const title = tasks.find((t) => t.id === id)?.titre;
    Alert.alert(
      "Supprimer la tâche ?",
      `« ${title} » sera définitivement supprimée. Cette action est irréversible.`,
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: () => removeTask(id),
        },
      ],
    );
  };

  // Retire la tâche de la liste, annule son rappel puis la supprime via l'API.
  const removeTask = async (id: number) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    await cancelReminder(id);
    try {
      await deleteTask(id);
    } catch {
      Alert.alert("Erreur", "La suppression a échoué.");
      loadTasks();
    }
  };
  // Inverse le statut terminé d'une tâche et l'enregistre via l'API.
  const handleCheck = async (id: number) => {
    const isDone = !tasks.find((t) => t.id === id)?.terminee;
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, terminee: isDone } : t)),
    );
    if (isDone) await cancelReminder(id);
    updateTask(id, { terminee: isDone }).catch(() => {
      Alert.alert("Erreur", "Impossible de modifier la tâche.");
      loadTasks();
    });
  };

  // Relance le chargement des tâches après une erreur.
  const retry = () => {
    setLoading(true);
    loadTasks().finally(() => setLoading(false));
  };

  if (loading) {
    return (
      <ActivityIndicator
        size="large"
        color={COULEURS.primaire}
        style={styles.centre}
      />
    );
  }
  if (error) {
    return (
      <SafeAreaView style={[styles.container, styles.centre]}>
        <Text style={styles.erreur}>Impossible de charger vos tâches.</Text>
        <Button title="Réessayer" color={COULEURS.primaire} onPress={retry} />
      </SafeAreaView>
    );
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
          { backgroundColor: isConnected ? "#E3F5E6" : "#FDECEC" },
        ]}
      >
        {isConnected ? "● Temps réel connecté" : "○ Reconnexion…"}
      </Text>
      {banner && <Text style={styles.bandeau}>{banner}</Text>}
      <View style={styles.button}>
        <Button
          title="Ajouter une tâche"
          onPress={() => navigation.navigate("Ajouter")}
          color={COULEURS.primaire}
        />
      </View>
      <FlatList
        data={tasks}
        renderItem={({ item }: { item: Task }) => (
          <TacheCard
            item={{
              ...item,
              onDelete: confirmDelete,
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
        ListEmptyComponent={
          <Text style={styles.vide}>Aucune tâche pour le moment.</Text>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COULEURS.muted,
  },
  centre: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  erreur: {
    fontSize: 16,
    color: "#C62828",
  },
  vide: {
    textAlign: "center",
    marginTop: 40,
    fontSize: 15,
    color: COULEURS.fond,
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
