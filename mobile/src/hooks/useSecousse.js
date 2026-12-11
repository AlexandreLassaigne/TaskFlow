import { useEffect, useRef } from "react";
import { Accelerometer } from "expo-sensors";

// Appelle onShake quand l'accéléromètre détecte une secousse (au plus une fois par seconde).
export function useShake(onShake, threshold = 1.8) {
  const last = useRef(0);
  useEffect(() => {
    Accelerometer.setUpdateInterval(50);
    const subscription = Accelerometer.addListener(({ x, y, z }) => {
      const norm = Math.sqrt(x * x + y * y + z * z);
      if (norm > threshold && Date.now() - last.current > 1000) {
        last.current = Date.now();
        onShake();
      }
    });
    return () => subscription.remove();
  }, [onShake, threshold]);
}
