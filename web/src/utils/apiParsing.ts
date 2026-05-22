import type { EventType } from "@/types/eventType";

export type ApiRawRecord = Record<string, unknown>;

export function toNumber(value: unknown): number {
  if (typeof value === "number") return value;
  if (typeof value === "string") return Number(value);
  return 0;
}

export function toOptionalNumber(value: unknown): number | undefined {
  if (value === null || value === undefined || value === "") return undefined;
  return toNumber(value);
}

export function toStringValue(value: unknown): string {
  return typeof value === "string" ? value : "";
}

export function toOptionalString(value: unknown): string | undefined {
  const parsed = toStringValue(value).trim();
  return parsed.length > 0 ? parsed : undefined;
}

export function toBoolean(value: unknown): boolean {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value === 1;
  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    return normalized === "true" || normalized === "1";
  }
  return false;
}

export function getField(
  obj: ApiRawRecord,
  camel: string,
  pascal: string
): unknown {
  return obj[camel] ?? obj[pascal];
}

export function parseEventType(raw: unknown): EventType | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const obj = raw as ApiRawRecord;
  return {
    id: toNumber(getField(obj, "id", "ID")),
    eventTypeName: toStringValue(
      getField(obj, "eventTypeName", "EventTypeName")
    ),
    createdAt: toStringValue(getField(obj, "createdAt", "CreatedAt")),
    updatedAt: toStringValue(getField(obj, "updatedAt", "UpdatedAt")),
  };
}

export function requireEventType(raw: unknown): EventType {
  const parsed = parseEventType(raw);
  if (parsed === undefined) {
    throw new Error("Invalid event type payload from API");
  }
  return parsed;
}
