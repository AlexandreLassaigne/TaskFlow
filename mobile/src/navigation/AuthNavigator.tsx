import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import ConnexionScreen from "@/screen/ConnexionScreen";
import InscriptionScreen from "@/screen/InscriptionScreen";

const Stack = createNativeStackNavigator();

// Pile de navigation des écrans Connexion et Inscription.
export default function AuthNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Connexion" component={ConnexionScreen} />
        <Stack.Screen name="Inscription" component={InscriptionScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
