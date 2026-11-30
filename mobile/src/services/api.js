import axios from "axios";

const api = axios.create({
  baseURL: `http://${process.env.EXPO_PUBLIC_API_HOST}:3000/api`,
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

export const updateTache = async (id, tache) => {
  const response = await api.put(`/taches/${id}`, tache);
  return response.data;
};

export const deleteTache = async (id) => {
  const response = await api.delete(`/taches/${id}`);
  return response.data;
};
