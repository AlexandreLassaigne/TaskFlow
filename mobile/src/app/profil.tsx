import { SafeAreaProvider } from "react-native-safe-area-context";
import ProfilScreen from "@/screen/ProfilScreen";

// Route de l'onglet Profil qui affiche l'écran de profil.
export default function Profil() {
  return (
    <SafeAreaProvider>
      <ProfilScreen />
    </SafeAreaProvider>
  );
}
