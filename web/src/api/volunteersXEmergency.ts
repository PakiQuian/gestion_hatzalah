import { apiClient } from "@/config/apiClient";
import { VolunteersXEmergency } from "@/types/volunteersXEmergency";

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

export const getVolunteersByEmergency = async (emergencyFK: number): Promise<VolunteersXEmergency[]> => {
  const response = await apiClient.get(
    `/volunteers-x-emergency/emergency/${emergencyFK}`
  );
  return response.data;
};
