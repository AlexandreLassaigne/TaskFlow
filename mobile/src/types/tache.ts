export type Task = {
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

export type RealTimeEvent =
  | { type: "tache_creee"; task: Task }
  | { type: "tache_modifiee"; task: Task }
  | { type: "tache_supprimee"; task: { id: number } };
