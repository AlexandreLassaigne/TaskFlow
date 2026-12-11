import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import { Alert } from "react-native";
import * as SecureStore from "expo-secure-store";
import { determineSessionExpired } from "@/services/api";
import { AuthContextType } from "@/types/authContext";

const AuthContext = createContext<AuthContextType | null>(null);

// Fournit le token et les fonctions de connexion/déconnexion à toute l'application.
export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Au démarrage : vérifier SecureStore AVANT d'afficher quoi que ce soit
  useEffect(() => {
    SecureStore.getItemAsync("token").then((t) => {
      setToken(t);
      setLoading(false);
    });
  }, []);

  // 401 en cours d'usage → message clair + retour à la connexion
  useEffect(() => {
    determineSessionExpired(() => {
      setToken(null);
      Alert.alert(
        "Session expirée",
        "Votre session a expiré, reconnectez-vous.",
      );
    });
  }, []);

  // Supprime le token et l'utilisateur du stockage sécurisé puis revient à l'écran de connexion.
  async function signOut() {
    await SecureStore.deleteItemAsync("token");
    await SecureStore.deleteItemAsync("user");
    setToken(null);
  }

  return (
    <AuthContext.Provider value={{ token, loading, signIn: setToken, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

// Donne accès au contexte d'authentification depuis un composant.
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth doit être utilisé dans AuthProvider");
  return ctx;
}
