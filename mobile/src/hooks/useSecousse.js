import { useEffect, useRef } from "react";
import { Accelerometer } from "expo-sensors";

export function useSecousse(onSecousse, seuil = 1.8) {
  const derniere = useRef(0);
  useEffect(() => {
    Accelerometer.setUpdateInterval(50);
    const abonnement = Accelerometer.addListener(({ x, y, z }) => {
      const norme = Math.sqrt(x * x + y * y + z * z);
      if (norme > seuil && Date.now() - derniere.current > 1000) {
        derniere.current = Date.now();
        onSecousse();
      }
    });
    return () => abonnement.remove();
  }, [onSecousse, seuil]);
}
