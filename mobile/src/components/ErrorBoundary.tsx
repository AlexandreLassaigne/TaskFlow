import { Component, ReactNode } from "react";
import { Button, StyleSheet, Text, View } from "react-native";
import { COULEURS } from "@/styles/couleurs";

type Props = { children: ReactNode };
type State = { aPlante: boolean };

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { aPlante: false };

  // Passe en mode erreur quand un composant enfant plante pendant son rendu.
  static getDerivedStateFromError(): State {
    return { aPlante: true };
  }

  // Affiche l'écran de secours en cas d'erreur, sinon les composants enfants.
  render() {
    if (this.state.aPlante) {
      return (
        <View style={styles.container}>
          <Text style={styles.titre}>Une erreur est survenue.</Text>
          <Text>L’application a rencontré un problème inattendu.</Text>
          <Button
            title="Réessayer"
            color={COULEURS.primaire}
            onPress={() => this.setState({ aPlante: false })}
          />
        </View>
      );
    }
    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    padding: 20,
  },
  titre: { fontSize: 18, fontWeight: "bold" },
});
