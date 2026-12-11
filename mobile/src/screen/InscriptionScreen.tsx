import { register } from "@/services/api";
import { useState } from "react";
import {
  Alert,
  Pressable,
  Text,
  TextInput,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Écran de création de compte.
export default function InscriptionScreen({ navigation }: any) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMdp, setErrorMdp] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  // Valide le formulaire, crée le compte puis renvoie vers l'écran de connexion.
  async function creerCompte() {
    if (!name.trim() || !email.trim()) {
      return Alert.alert("Champs requis", "Nom et email sont obligatoires.");
    }
    if (password.length < 8) {
      return setErrorMdp("8 caractères minimum"); // message sous le champ
    }
    setErrorMdp(null);
    setSending(true);
    try {
      await register({
        nom: name.trim(),
        email: email.trim(),
        mot_de_passe: password,
      });
      Alert.alert("Compte créé", "Vous pouvez maintenant vous connecter.");
      navigation.navigate("Connexion");
    } catch (e: any) {
      Alert.alert(
        "Erreur",
        e?.response?.data?.message ?? "L'inscription a échoué",
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.titre}>TaskFlow</Text>
      <Text style={styles.sousTitre}>Créez votre compte</Text>
      <TextInput
        style={styles.input}
        placeholder="Nom"
        value={name}
        onChangeText={setName}
      />
      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <TextInput
        style={styles.input}
        placeholder="Mot de passe"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />
      {errorMdp && <Text style={styles.erreur}>{errorMdp}</Text>}
      {sending ? (
        <ActivityIndicator size="large" />
      ) : (
        <Pressable style={styles.bouton} onPress={creerCompte}>
          <Text style={styles.texteBouton}>Créer mon compte</Text>
        </Pressable>
      )}
      <Text style={styles.lien}>
        Déjà inscrit ?{" "}
        <Text
          style={styles.gras}
          onPress={() => navigation.navigate("Connexion")}
        >
          Se connecter
        </Text>
      </Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  titre: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 8,
  },
  sousTitre: {
    fontSize: 16,
    color: "#666",
    marginBottom: 32,
  },
  input: {
    width: "80%",
    height: 48,
    borderColor: "#ddd",
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 16,
    backgroundColor: "white",
  },
  bouton: {
    backgroundColor: "#6366F1",
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  texteBouton: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  lien: {
    marginTop: 24,
    fontSize: 14,
    color: "#666",
  },
  gras: {
    fontWeight: "bold",
    color: "#6366F1",
  },
  erreur: {
    color: "#C62828",
    fontSize: 12,
  },
});
