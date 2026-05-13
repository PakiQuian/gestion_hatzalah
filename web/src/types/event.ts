import { EventType } from "./eventType";
import { Institution } from "./institution";
import { Headquarters } from "./headquarters";
import { Volunteer } from "./volunteer";

export type Event = {
  id: number;
  name: string;
  eventDateTime: string;
  location?: string;
  maxParticipants: number;
  isMandatory: boolean;
  eventTypeFK: number;
  institutionLocationFK?: number;
  headquarterLocationFK?: number;
  createdAt: string;
  updatedAt: string;
  eventType?: EventType;
  institutionLocation?: Institution;
  headquarterLocation?: Headquarters;
};

export type CreateEventRequest = {
  name: string;
  eventDateTime: string;
  location?: string;
  maxParticipants: number;
  isMandatory: boolean;
  eventTypeFK: number;
  institutionLocationFK?: number;
  headquarterLocationFK?: number;
};

export type MandatoryEventMissed = {
  event: Event;
  missedVolunteers: Volunteer[];
};

export type UpdateEventRequest = {
  name?: string;
  eventDateTime?: string;
  location?: string;
  maxParticipants?: number;
  isMandatory?: boolean;
  eventTypeFK?: number;
  institutionLocationFK?: number;
  headquarterLocationFK?: number;
};
