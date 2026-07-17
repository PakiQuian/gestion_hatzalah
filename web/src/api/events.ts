import { apiClient } from "@/config/apiClient";
import {
  CreateEventRequest,
  Event,
  EventAttender,
  MandatoryEventMissed,
  UpdateEventRequest,
} from "@/types/event";
import { User } from "@/types/user";
import { Institution } from "@/types/institution";
import { Headquarters } from "@/types/headquarters";
import {
  getField,
  parseEventType,
  toBoolean,
  toNumber,
  toOptionalNumber,
  toOptionalString,
  toStringValue,
  type ApiRawRecord,
} from "@/utils/apiParsing";

function parseInstitution(raw: unknown): Institution | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const obj = raw as ApiRawRecord;
  return {
    id: toNumber(getField(obj, "id", "ID")),
    name: toStringValue(getField(obj, "name", "Name")),
    address: toStringValue(getField(obj, "address", "Address")),
    phone: toStringValue(getField(obj, "phone", "Phone")),
    createdAt: toStringValue(getField(obj, "createdAt", "CreatedAt")),
    updatedAt: toStringValue(getField(obj, "updatedAt", "UpdatedAt")),
  };
}

function parseHeadquarters(raw: unknown): Headquarters | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const obj = raw as ApiRawRecord;
  return {
    id: toNumber(getField(obj, "id", "ID")),
    name: toStringValue(getField(obj, "name", "Name")),
    address: toStringValue(getField(obj, "address", "Address")),
    createdAt: toStringValue(getField(obj, "createdAt", "CreatedAt")),
    updatedAt: toStringValue(getField(obj, "updatedAt", "UpdatedAt")),
  };
}

function normalizeEvent(raw: unknown): Event {
  const obj = (raw ?? {}) as ApiRawRecord;
  return {
    id: toNumber(getField(obj, "id", "ID")),
    name: toStringValue(getField(obj, "name", "Name")),
    eventDateTime: toStringValue(getField(obj, "eventDateTime", "EventDateTime")),
    location: toOptionalString(getField(obj, "location", "Location")),
    maxParticipants: toNumber(
      getField(obj, "maxParticipants", "MaxParticipants")
    ),
    isMandatory: toBoolean(getField(obj, "isMandatory", "IsMandatory")),
    eventTypeFK: toNumber(getField(obj, "eventTypeFK", "EventTypeFK")),
    institutionLocationFK: toOptionalNumber(
      getField(obj, "institutionLocationFK", "InstitutionLocationFK")
    ),
    headquarterLocationFK: toOptionalNumber(
      getField(obj, "headquarterLocationFK", "HeadquarterLocationFK")
    ),
    createdAt: toStringValue(getField(obj, "createdAt", "CreatedAt")),
    updatedAt: toStringValue(getField(obj, "updatedAt", "UpdatedAt")),
    eventType: parseEventType(getField(obj, "eventType", "EventType")),
    institutionLocation: parseInstitution(
      getField(obj, "institutionLocation", "InstitutionLocation")
    ),
    headquarterLocation: parseHeadquarters(
      getField(obj, "headquarterLocation", "HeadquarterLocation")
    ),
  };
}

function mapToApiPayload(
  payload: CreateEventRequest | UpdateEventRequest
): Record<string, unknown> {
  const body: Record<string, unknown> = {
    name: payload.name,
    eventDateTime: payload.eventDateTime,
    location: payload.location,
    maxParticipants: payload.maxParticipants,
    isMandatory: payload.isMandatory,
    eventTypeFK: payload.eventTypeFK,
    institutionLocationFK: payload.institutionLocationFK,
    headquarterLocationFK: payload.headquarterLocationFK,
  };

  if (
    payload.institutionLocationFK === undefined ||
    payload.institutionLocationFK === null
  ) {
    body.institutionLocationFK = null;
  }
  if (
    payload.headquarterLocationFK === undefined ||
    payload.headquarterLocationFK === null
  ) {
    body.headquarterLocationFK = null;
  }
  if (payload.location === undefined) {
    body.location = null;
  }

  return body;
}

export const getEvents = async (
  name?: string,
  eventTypeId?: string,
  mandatory?: string
): Promise<Event[]> => {
  const params = new URLSearchParams();
  if (name) params.append("name", name);
  if (eventTypeId) params.append("event_type", eventTypeId);
  if (mandatory) params.append("mandatory", mandatory);

  const queryString = params.toString();
  const url = queryString ? `/events?${queryString}` : "/events";
  const response = await apiClient.get(url);
  return (response.data as unknown[]).map(normalizeEvent);
};

export const getEventById = async (id: number): Promise<Event> => {
  const response = await apiClient.get(`/events/${id}`);
  return normalizeEvent(response.data);
};

export const createEvent = async (data: CreateEventRequest): Promise<Event> => {
  const response = await apiClient.post("/events", mapToApiPayload(data));
  return normalizeEvent(response.data);
};

export const updateEvent = async (
  id: number,
  data: UpdateEventRequest
): Promise<Event> => {
  const response = await apiClient.put(`/events/${id}`, mapToApiPayload(data));
  return normalizeEvent(response.data);
};

export const deleteEvent = async (id: number): Promise<void> => {
  await apiClient.delete(`/events/${id}`);
};

export const getMandatoryMissedAttendance = async (): Promise<
  MandatoryEventMissed[]
> => {
  const res = await apiClient.get("/events/mandatory/missed-attendance");
  return res.data;
};

function parseUser(raw: unknown): User | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const obj = raw as ApiRawRecord;
  return {
    id: toNumber(getField(obj, "id", "ID")),
    email: toStringValue(getField(obj, "email", "Mail")),
    name: toStringValue(getField(obj, "name", "Name")),
    lastName: toStringValue(getField(obj, "lastName", "Lastname")),
    createdAt: toStringValue(getField(obj, "createdAt", "CreatedAt")),
    updatedAt: toStringValue(getField(obj, "updatedAt", "UpdatedAt")),
  };
}

function normalizeEventAttender(raw: unknown): EventAttender {
  const obj = (raw ?? {}) as ApiRawRecord;
  return {
    userFK: toNumber(getField(obj, "user_fk", "UserFK")),
    eventFK: toNumber(getField(obj, "event_fk", "EventFK")),
    createdAt: toStringValue(getField(obj, "created_at", "CreatedAt")),
    user: parseUser(getField(obj, "user", "User")),
  };
}

export const getEventAttendersByEventFK = async (
  eventFK: number
): Promise<EventAttender[]> => {
  const response = await apiClient.get(`/event-attenders/event/${eventFK}`);
  return (response.data as unknown[]).map(normalizeEventAttender);
};
