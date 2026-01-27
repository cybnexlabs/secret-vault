import axios from "axios";

export const getApiBaseUrl = () => "http://localhost:8000/api/v1";

const apiClient = axios.create({
  baseURL: getApiBaseUrl(),
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

export default apiClient;
