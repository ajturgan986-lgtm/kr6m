import axios from "axios";

const createApi = (baseURL) => {
  const api = axios.create({
    baseURL,
    headers: {
      "Content-Type": "application/json",
    },
  });

  api.interceptors.request.use((config) => {
    const token = localStorage.getItem("shop-token");

    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  });

  return api;
};

const classicApi = createApi("https://d62d27a1b6e54b05.mokky.dev");
const ordersApi = createApi("https://shop-geeks.up.railway.app/api/v1");

export const getProductById = async (id) => {
  const response = await classicApi.get(`/qwe/${id}`);
  return response.data;
};

export { classicApi, ordersApi };
