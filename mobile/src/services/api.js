import axios from "axios";
import { Platform } from "react-native";

const getBaseUrl = () => {
  // If running on Android Emulator, use 10.0.2.2
  // If running on iOS Simulator, use localhost
  // If running on physical device, you need your machine's LAN IP
  if (Platform.OS === "android") {
    return "http://192.168.1.3:3000/api";
  }
  return "http://localhost:3000/api";
};

const api = axios.create({
  baseURL: getBaseUrl(),
  timeout: 10000,
});

export default api;
