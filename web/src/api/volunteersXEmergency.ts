import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export const addVolunteerToEmergency = async (
  volunteerFK: number,
  emergencyFK: number
): Promise<void> => {
  await apiClient.post("/volunteers-x-emergency", {
    volunteerFK,
    emergencyFK,
  });
};

export const removeVolunteerFromEmergency = async (
  volunteerFK: number,
  emergencyFK: number
): Promise<void> => {
  await apiClient.delete(
    `/volunteers-x-emergency/volunteer/${volunteerFK}/emergency/${emergencyFK}`
  );
};

export const getVolunteersByEmergency = async (emergencyFK: number) => {
  const response = await apiClient.get(
    `/volunteers-x-emergency/emergency/${emergencyFK}`
  );
  return response.data;
};
