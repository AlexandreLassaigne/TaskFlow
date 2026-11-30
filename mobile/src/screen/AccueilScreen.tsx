import TacheCard from "@/components/Tachecard";
import { COULEURS } from "@/styles/couleurs";
import { useCallback, useEffect, useState } from "react";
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
import { Tache } from "@/types/tache";
import { useFocusEffect } from "@react-navigation/native";

export default function AccueilScreen({ navigation }: any) {
  const [taches, setTaches] = useState<Tache[]>([]);
  const [chargement, setChargement] = useState<boolean>(true);
  const [erreur, setErreur] = useState<string | null>(null);
  const [refresh, setRefresh] = useState(false);

  async function onRefresh() {
    setRefresh(true);
    const data = await getAllTaches();
    setTaches(data);
    setRefresh(false);
  }
  useFocusEffect(
    useCallback(() => {
      setChargement(true);
      getAllTaches()
        .then(setTaches)
        .catch(() => setErreur("Erreur de chargement"))
        .finally(() => setChargement(false));
    }, []),
  );
  const handleDelete = (id: number) => {
    deleteTache(id);
    setTaches((prevTaches) => prevTaches.filter((tache) => tache.id !== id));
  };

  const handleCheck = (id: number) => {
    updateTache(id, {
      terminee: !taches.find((tache) => tache.id === id)?.terminee,
    });
    setTaches(
      taches.map((tache) =>
        tache.id === id ? { ...tache, terminee: !tache.terminee } : tache,
      ),
    );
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
});
