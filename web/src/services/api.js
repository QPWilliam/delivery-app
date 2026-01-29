import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:3000/api", // Web assumes same host or localhost
});

export default api;
