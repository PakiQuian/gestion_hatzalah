export type EventType = {
  id: number;
  eventTypeName: string;
  createdAt: string;
  updatedAt: string;
};

export type CreateEventTypeRequest = {
  eventTypeName: string;
};

export type UpdateEventTypeRequest = {
  eventTypeName?: string;
};
