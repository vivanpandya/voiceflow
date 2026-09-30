const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5000/api";

export interface Voice {
  id: string;
  name: string;
  language: string;
  gender?: string;
}

interface VoicesResponse {
  success: boolean;
  message: string;
  data: Voice[];
}

export const getVoices = async (): Promise<Voice[]> => {
  const response = await fetch(`${API_BASE_URL}/voices`);

  if (!response.ok) {
    throw new Error("Failed to fetch voices");
  }

  const result: VoicesResponse = await response.json();

  if (!result.success) {
    throw new Error(result.message || "Failed to fetch voices");
  }

  return result.data;
};