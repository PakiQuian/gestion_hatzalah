import {
  createEventType as apiCreateEventType,
  deleteEventType as apiDeleteEventType,
  getEventTypeById as apiGetEventTypeById,
  getEventTypes as apiGetEventTypes,
  updateEventType as apiUpdateEventType,
} from "@/api/eventTypes";
import {
  CreateEventTypeRequest,
  EventType,
  UpdateEventTypeRequest,
} from "@/types/eventType";

export const getEventTypes = async (): Promise<EventType[]> => {
  return await apiGetEventTypes();
};

export const getEventTypeById = async (id: number): Promise<EventType> => {
  return await apiGetEventTypeById(id);
};

export const createEventType = async (
  data: CreateEventTypeRequest
): Promise<EventType> => {
  return await apiCreateEventType(data);
};

export const updateEventType = async (
  id: number,
  data: UpdateEventTypeRequest
): Promise<EventType> => {
  return await apiUpdateEventType(id, data);
};

export const deleteEventType = async (id: number): Promise<void> => {
  return await apiDeleteEventType(id);
};
