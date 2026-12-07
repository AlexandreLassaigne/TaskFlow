import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import AccueilScreen from "./screen/AccueilScreen";
import DetailScreen from "./screen/DetailScreen";
import AjouterScreen from "./screen/AjouterScreen";
import { useEffect } from "react";
import { setupNotifications } from "./services/notification";

const Stack = createNativeStackNavigator();
export default function App() {
  useEffect(() => {
    setupNotifications().catch((e) => console.warn("Error notification", e));
  }, []);

  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen
          name="Accueil"
          options={{ headerShown: false }}
          component={AccueilScreen}
        />
        <Stack.Screen name="Ajouter" component={AjouterScreen} />
        <Stack.Screen name="Detail" component={DetailScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
