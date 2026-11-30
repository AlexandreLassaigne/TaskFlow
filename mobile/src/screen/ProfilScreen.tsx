import { COULEURS } from "@/styles/couleurs";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ProfilScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Mon profil</Text>
      <View style={styles.profile}>
        <Text>Nom : Lassaigne</Text>
        <Text>Prénom : Thomas</Text>
        <Text>Email : a@mail.com</Text>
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
});
