import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as SecureStore from "expo-secure-store";
import { login } from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { COULEURS } from "@/styles/couleurs";

// Écran de connexion avec email et mot de passe.
export default function ConnexionScreen({ navigation }: any) {
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [sending, setSending] = useState(false);

  // Connecte l'utilisateur, stocke son token et ses infos dans SecureStore puis ouvre l'application.
  async function handleLogin() {
    if (!email.trim() || !password) {
      return Alert.alert(
        "Champs requis",
        "Saisissez votre email et votre mot de passe.",
      );
    }
    setSending(true);
    try {
      const { token, utilisateur: user } = await login({
        email: email.trim(),
        mot_de_passe: password,
      });
      await SecureStore.setItemAsync("token", token);
      await SecureStore.setItemAsync("user", JSON.stringify(user));
      signIn(token);
    } catch (e: any) {
      Alert.alert(
        "Erreur",
        e?.response ? "Email ou mot de passe incorrect" : "Serveur injoignable",
      );
      setSending(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.titre}>TaskFlow</Text>
      <Text style={styles.sousTitre}>
        Connectez-vous pour retrouver vos tâches
      </Text>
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
      {sending ? (
        <ActivityIndicator size="large" />
      ) : (
        <Pressable style={styles.bouton} onPress={handleLogin}>
          <Text style={styles.texteBouton}>Se connecter</Text>
        </Pressable>
      )}
      <Text style={styles.lien}>
        Pas encore de compte ?{" "}
        <Text
          style={styles.gras}
          onPress={() => navigation.navigate("Inscription")}
        >
          S’inscrire
        </Text>
      </Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
    gap: 12,
    backgroundColor: COULEURS.muted,
  },
  titre: { fontSize: 28, fontWeight: "bold", textAlign: "center" },
  sousTitre: { color: "gray", textAlign: "center", marginBottom: 12 },
  input: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
  },
  bouton: {
    backgroundColor: COULEURS.primaire,
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
  },
  texteBouton: { color: "white", fontWeight: "bold" },
  lien: { textAlign: "center", color: "gray" },
  gras: { fontWeight: "bold", color: COULEURS.texte },
});
