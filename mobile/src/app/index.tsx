import { SafeAreaProvider } from "react-native-safe-area-context";
import App from "@/App";

// Route de l'onglet Tâches qui affiche la navigation principale.
export default function HomeScreen() {
  return (
    <SafeAreaProvider>
      <App />
    </SafeAreaProvider>
  );
}
