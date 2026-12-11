import { LocationType } from "@/types/location";

const RAYON_TERRE_M = 6371000;
// Convertit un angle de degrés en radians.
const versRad = (deg: number) => (deg * Math.PI) / 180;

// Calcule la distance en mètres entre deux positions GPS (formule de Haversine).
export function calculerDistance(a: LocationType, b: LocationType): number {
  const dLat = versRad(b.latitude - a.latitude);
  const dLon = versRad(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(versRad(a.latitude)) *
      Math.cos(versRad(b.latitude)) *
      Math.sin(dLon / 2) ** 2;
  return 2 * RAYON_TERRE_M * Math.asin(Math.sqrt(h));
}

// Formate une distance en mètres ou en kilomètres pour l'affichage.
export function formaterDistance(metres: number): string {
  return metres < 1000
    ? `${Math.round(metres)} m`
    : `${(metres / 1000).toFixed(1)} km`;
}
