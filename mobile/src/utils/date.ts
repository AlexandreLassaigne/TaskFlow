// Complète un nombre sur 2 chiffres (ex. 5 → "05").
const p = (n: number) => String(n).padStart(2, "0");

// Convertit une date au format DATETIME de MySQL (AAAA-MM-JJ HH:MM:00).
export const toMysqlFormat = (d: Date) =>
  `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:00`;

// Formate une date pour l'affichage (JJ/MM/AAAA · HH:MM).
export const formatDate = (d: Date) =>
  `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} · ${p(d.getHours())}:${p(d.getMinutes())}`;
