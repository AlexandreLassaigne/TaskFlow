export type Tache = {
  id: number;
  titre: string;
  description?: string;
  terminee: boolean;
  categorie: string;
  latitude?: number | string | null;
  longitude?: number | string | null;
  adresse?: string | null;
  photo_url?: string | null;
  date_echeance?: string | null;
};

export type EvenementTempsReel =
  | { type: "tache_creee"; tache: Tache }
  | { type: "tache_modifiee"; tache: Tache }
  | { type: "tache_supprimee"; tache: { id: number } };
