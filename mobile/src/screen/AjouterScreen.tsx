import { create } from "@/services/api";
import { COULEURS } from "@/styles/couleurs";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Button,
  StyleSheet,
  Text,
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function AjouterScreen(props: { navigation: any }) {
  const [envoiEnCours, setEnvoiEnCours] = useState(false);
  const [titre, setTitre] = useState("");
  const [categorie, setCategory] = useState("");

  async function handleAjouterTache() {
    if (titre.trim() === "")
      return Alert.alert("Champ requis", "Veuillez saisir un nom de tâche.");
    setEnvoiEnCours(true);
    try {
      await create({ titre, categorie_id: 2, utilisateur_id: 1 });
      props.navigation.goBack();
    } catch (e) {
      Alert.alert("Erreur", "La tâche n'a pas pu être créée");
    } finally {
      setEnvoiEnCours(false);
    }
  }

  if (envoiEnCours) {
    return <ActivityIndicator size="large" />;
  }
  return (
    <SafeAreaView style={styles.container}>
      <Text>Ajouter une tâche</Text>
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
        title="Ajouter la tâche"
        color={COULEURS.primaire}
        onPress={handleAjouterTache}
        disabled={titre.trim() === "" || envoiEnCours}
      />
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
});
