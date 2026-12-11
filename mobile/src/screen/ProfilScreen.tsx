import { useEffect, useState } from "react";
import { COULEURS } from "@/styles/couleurs";
import { StyleSheet, Text, View, Alert, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as SecureStore from "expo-secure-store";
import { useAuth } from "@/context/AuthContext";

// Écran de profil qui affiche le nom, l'email et le bouton de déconnexion.
export default function ProfilScreen() {
  const { signOut } = useAuth();
  const [user, setUser] = useState<{
    name: string;
    email: string;
  } | null>(null);

  useEffect(() => {
    SecureStore.getItemAsync("user").then((u) => u && setUser(JSON.parse(u)));
  }, []);

  const initiales = user?.name
    .split(" ")
    .map((m) => m[0])
    .join("")
    .toUpperCase();

  // Demande confirmation avant de déconnecter l'utilisateur.
  function confirmLogout() {
    Alert.alert(
      "Se déconnecter ?",
      "Vous devrez vous reconnecter pour accéder à vos tâches.",
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Se déconnecter",
          style: "destructive",
          onPress: signOut,
        },
      ],
    );
  }
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Mon profil</Text>
      <View style={styles.avatar}>
        <Text style={styles.initiales}>{initiales}</Text>
      </View>
      <Text style={styles.nom}>{user?.name}</Text>
      <Text style={styles.email}>{user?.email}</Text>
      <Pressable style={styles.deconnexion} onPress={confirmLogout}>
        <Text style={styles.texteDeconnexion}>Se déconnecter</Text>
      </Pressable>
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
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: COULEURS.fond,
    marginBottom: 20,
  },
  profile: {
    backgroundColor: COULEURS.fond,
    padding: 20,
    borderRadius: 10,
    gap: 10,
  },
  avatar: {
    width: 120,
    height: 120,
    backgroundColor: "#059669",
    borderRadius: 60,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
    shadowColor: "black",
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  initiales: {
    fontSize: 48,
    fontWeight: "bold",
    color: "white",
  },
  nom: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 4,
    color: COULEURS.fond,
  },
  email: {
    fontSize: 16,
    color: "#eee",
  },
  deconnexion: {
    backgroundColor: "#dc2626",
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 40,
    shadowColor: "black",
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  texteDeconnexion: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
});
