import { DarkTheme, DefaultTheme, ThemeProvider } from "expo-router";
import { ActivityIndicator, useColorScheme } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import AppTabs from "@/components/app-tabs";
import AuthNavigator from "@/navigation/AuthNavigator";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import ErrorBoundary from "@/components/ErrorBoundary";

// Affiche l'application si l'utilisateur a un token, sinon les écrans de connexion.
function Racine() {
  const { token, loading } = useAuth();
  if (loading) return <ActivityIndicator style={{ flex: 1 }} />;
  return (
    <ErrorBoundary>
      {token ? (
        <AppTabs />
      ) : (
        <SafeAreaProvider>
          <AuthNavigator />
        </SafeAreaProvider>
      )}
    </ErrorBoundary>
  );
}

// Layout racine qui fournit le thème et le contexte d'authentification.
export default function RootLayout() {
  const colorScheme = useColorScheme();
  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <AuthProvider>
        <Racine />
      </AuthProvider>
    </ThemeProvider>
  );
}
