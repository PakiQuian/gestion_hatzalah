import { apiClient } from "@/config/apiClient";
import {
  CreateEventTypeRequest,
  EventType,
  UpdateEventTypeRequest,
} from "@/types/eventType";
import { requireEventType } from "@/utils/apiParsing";

function mapToApiPayload(
  payload: CreateEventTypeRequest | UpdateEventTypeRequest
): Record<string, unknown> {
  return {
    eventTypeName: payload.eventTypeName,
  };
}

export const getEventTypes = async (): Promise<EventType[]> => {
  const response = await apiClient.get("/event-types");
  return (response.data as unknown[]).map(requireEventType);
};

export const getEventTypeById = async (id: number): Promise<EventType> => {
  const response = await apiClient.get(`/event-types/${id}`);
  return requireEventType(response.data);
};

export const createEventType = async (
  data: CreateEventTypeRequest
): Promise<EventType> => {
  const response = await apiClient.post("/event-types", mapToApiPayload(data));
  return requireEventType(response.data);
};

export const updateEventType = async (
  id: number,
  data: UpdateEventTypeRequest
): Promise<EventType> => {
  const response = await apiClient.put(
    `/event-types/${id}`,
    mapToApiPayload(data)
  );
  return requireEventType(response.data);
};

export const deleteEventType = async (id: number): Promise<void> => {
  await apiClient.delete(`/event-types/${id}`);
};
