import {
  createEvent as apiCreateEvent,
  deleteEvent as apiDeleteEvent,
  getEventById as apiGetEventById,
  getEvents as apiGetEvents,
  updateEvent as apiUpdateEvent,
} from "@/api/events";
import { CreateEventRequest, Event, UpdateEventRequest } from "@/types/event";

export const getEvents = async (
  name?: string,
  eventTypeId?: string,
  mandatory?: string
): Promise<Event[]> => {
  return await apiGetEvents(name, eventTypeId, mandatory);
};

export const getEventById = async (id: number): Promise<Event> => {
  return await apiGetEventById(id);
};

export const createEvent = async (data: CreateEventRequest): Promise<Event> => {
  return await apiCreateEvent(data);
};

export const updateEvent = async (
  id: number,
  data: UpdateEventRequest
): Promise<Event> => {
  return await apiUpdateEvent(id, data);
};

export const deleteEvent = async (id: number): Promise<void> => {
  return await apiDeleteEvent(id);
};
