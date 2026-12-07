import axios from "axios";

export const URL_SERVEUR = `http://${process.env.EXPO_PUBLIC_API_HOST}:3000`;
export const URL_WS = `ws://${process.env.EXPO_PUBLIC_API_HOST}:3000`;

const api = axios.create({
  baseURL: `${URL_SERVEUR}/api`,
  timeout: 8000,
});

export const getAllTaches = async () => {
  const reponse = await api.get("/taches");
  return reponse.data;
};

export const getByIdTache = async (id) => {
  const reponse = await api.get(`/taches/${id}`);
  return reponse.data;
};

export const create = async (tache) => {
  const response = await api.post("/taches", tache);
  return response.data;
};

export async function sendPhoto(tacheId, photo) {
  const donnees = new FormData();
  donnees.append("photo", {
    uri: photo.uri,
    name: "photo.jpg",
    type: "image/jpeg",
  });
  const { data } = await api.post(`/taches/${tacheId}/photo`, donnees, {
    headers: { "Content-Type": "multipart/form-data" },
    transformRequest: (d) => d,
    timeout: 30000,
  });
  return data.photo_url;
}

export const updateTache = async (id, tache) => {
  const response = await api.put(`/taches/${id}`, tache);
  return response.data;
};

export const deleteTache = async (id) => {
  const response = await api.delete(`/taches/${id}`);
  return response.data;
};
