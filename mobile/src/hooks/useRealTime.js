import { useEffect, useRef, useState } from "react";
import { URL_WS } from "@/services/api";

const DELAI_MAX = 30000;

export function useRealTime(onEvenement) {
  const [connecte, setConnecte] = useState(false);
  const callback = useRef(onEvenement);

  useEffect(() => {
    callback.current = onEvenement;
  }, [onEvenement]);

  useEffect(() => {
    let socket;
    let minuteur;
    let tentatives = 0;
    let actif = true;

    function connecter() {
      socket = new WebSocket(URL_WS);
      socket.onopen = () => {
        tentatives = 0;
        setConnecte(true);
      };
      socket.onmessage = (e) => {
        try {
          callback.current(JSON.parse(e.data));
        } catch {}
      };
      socket.onerror = () => socket.close();
      socket.onclose = () => {
        setConnecte(false);
        if (!actif) return;
        const delai = Math.min(1000 * 2 ** tentatives, DELAI_MAX);
        tentatives++;
        minuteur = setTimeout(connecter, delai);
      };
    }

    connecter();
    return () => {
      actif = false;
      clearTimeout(minuteur);
      socket?.close();
    };
  }, []);

  return connecte;
}
