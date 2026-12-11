import axios from "axios";
import * as SecureStore from "expo-secure-store";

export const URL_SERVEUR = `http://${process.env.EXPO_PUBLIC_API_HOST}:3000`;
export const URL_WS = `ws://${process.env.EXPO_PUBLIC_API_HOST}:3000`;

const api = axios.create({
  baseURL: `${URL_SERVEUR}/api`,
  timeout: 8000,
});

// Ajoute le token à chaque requête
api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Token expiré / invalide → déconnexion automatique
let sessionExpired = null;
// Enregistre la fonction à appeler quand la session expire (réponse 401).
export function determineSessionExpired(callback) {
  sessionExpired = callback;
}

// Si l'API répond 401 en dehors de la connexion/inscription, efface le token et renvoie vers l'écran de connexion.
api.interceptors.response.use(
  (response) => response,
  async (erreur) => {
    const url = erreur.config?.url ?? "";
    const routeAuth =
      url.includes("/connexion") || url.includes("/inscription");
    if (erreur.response?.status === 401 && !routeAuth) {
      await SecureStore.deleteItemAsync("token");
      await SecureStore.deleteItemAsync("user");
      sessionExpired?.();
    }
    return Promise.reject(erreur);
  },
);

// Authentification
// Envoie l'email et le mot de passe à l'API et renvoie le token et l'utilisateur.
export const login = async ({ email, mot_de_passe }) =>
  (await api.post("/connexion", { email, mot_de_passe })).data;

// Crée un compte utilisateur via l'API.
export const register = async ({ nom, email, mot_de_passe }) =>
  (await api.post("/inscription", { nom, email, mot_de_passe })).data;

// Tasks

// Récupère les tâches de l'utilisateur connecté.
export const getAllTasks = async () => {
  const response = await api.get("/tasks");
  return response.data;
};

// Récupère une tâche par son id.
export const getTaskById = async (id) => {
  const response = await api.get(`/tasks/${id}`);
  return response.data;
};

// Crée une tâche et renvoie la tâche enregistrée.
export const createTask = async (task) => {
  const response = await api.post("/tasks", task);
  return response.data;
};

// Envoie une photo au serveur pour une tâche et renvoie son URL.
export async function sendPhoto(taskId, photo) {
  const donnees = new FormData();
  donnees.append("photo", {
    uri: photo.uri,
    name: "photo.jpg",
    type: "image/jpeg",
  });
  const { data } = await api.post(`/tasks/${taskId}/photo`, donnees, {
    headers: { "Content-Type": "multipart/form-data" },
    transformRequest: (d) => d,
    timeout: 30000,
  });
  return data.photo_url;
}

// Modifie une tâche et renvoie la tâche mise à jour.
export const updateTask = async (id, task) => {
  const response = await api.put(`/tasks/${id}`, task);
  return response.data;
};

// Supprime une tâche.
export const deleteTask = async (id) => {
  const response = await api.delete(`/tasks/${id}`);
  return response.data;
};
