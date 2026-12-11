import { useEffect, useRef, useState } from "react";
import { URL_WS } from "@/services/api";
import * as SecureStore from "expo-secure-store";

const DELAI_MAX = 30000;

// Se connecte au WebSocket de l'API, transmet chaque événement reçu et indique si la connexion est active.
export function useRealTime(onEvenement) {
  const [connexionActive, setConnexionActive] = useState(false);
  const callback = useRef(onEvenement);

  useEffect(() => {
    callback.current = onEvenement;
  }, [onEvenement]);

  useEffect(() => {
    let socket;
    let minuteur;
    let tentatives = 0;
    let actif = true;

    // Ouvre le WebSocket avec le token et se reconnecte automatiquement avec un délai croissant.
    async function connexion() {
      const token = await SecureStore.getItemAsync("token");
      if (!token) return;

      if (!actif) return;

      socket = new WebSocket(`${URL_WS}?token=${encodeURIComponent(token)}`);
      socket.onopen = () => {
        tentatives = 0;
        setConnexionActive(true);
      };
      socket.onmessage = (e) => {
        try {
          callback.current(JSON.parse(e.data));
        } catch {}
      };
      socket.onerror = () => socket.close();
      socket.onclose = () => {
        setConnexionActive(false);
        if (!actif) return;
        const delai = Math.min(1000 * 2 ** tentatives, DELAI_MAX);
        tentatives++;
        minuteur = setTimeout(connexion, delai);
      };
    }

    connexion();
    return () => {
      actif = false;
      clearTimeout(minuteur);
      socket?.close();
    };
  }, []);

  return connexionActive;
}
