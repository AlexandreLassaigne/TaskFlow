import { updateTache } from "@/services/api";
import { COULEURS } from "@/styles/couleurs";
import { useState } from "react";
import { Button, Text, StyleSheet, View, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function DetailScreen({ navigation, route }: any) {
  const { task } = route.params;
  const [isDone, setIsDone] = useState(task.terminee);

  const handleCheck = async () => {
    const newStatut = !isDone;
    try {
      await updateTache(task.id, { terminee: newStatut });
      setIsDone(newStatut);
      navigation.goBack();
    } catch (e) {
      Alert.alert("Erreur", "Impossible de marquer la tâche comme terminée.");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.task}>
        <Text style={styles.taskTitle}>Titre : {task.titre}</Text>
        <Text style={styles.taskCategory}>Catégorie : {task.categorie}</Text>
        <Text style={styles.taskStatus}>
          Statut : {isDone ? "Terminée" : "À faire"}
        </Text>
        <View style={styles.btn}>
          <Button
            color={COULEURS.accent}
            title={
              isDone ? "Marquer comme non terminée" : "Marquer comme terminée"
            }
            onPress={handleCheck}
          />
        </View>

        <Button
          color={COULEURS.muted}
          title="Retour"
          onPress={() => {
            navigation.goBack();
          }}
        />
      </View>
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
  task: {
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
  btn: {
    marginTop: 10,
    borderRadius: 10,
    marginVertical: 5,
  },
});
