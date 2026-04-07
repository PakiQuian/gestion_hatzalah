/**
 * Convierte una fecha ISO string del servidor a formato datetime-local para input
 * Mantiene la fecha/hora en Argentina (GMT-3) sin conversión a UTC
 */
export function toDatetimeLocalString(isoString: string): string {
  const date = new Date(isoString);
  // Ajustar a Argentina timezone (GMT-3)
  const offset = -3 * 60; // -180 minutos
  const localDate = new Date(date.getTime() + offset * 60 * 1000);
  return localDate.toISOString().slice(0, 16);
}

/**
 * Convierte un valor de input datetime-local a ISO string para enviar al servidor
 * Asume que el usuario está ingresando hora local de Argentina (GMT-3)
 */
export function fromDatetimeLocalString(datetimeLocal: string): string {
  // El input datetime-local ya está en hora local, solo agregamos el offset de Argentina
  const date = new Date(datetimeLocal);
  const offset = -3 * 60; // -180 minutos
  const utcDate = new Date(date.getTime() - offset * 60 * 1000);
  return utcDate.toISOString();
}

/**
 * Formatea una fecha para mostrar en Argentina (GMT-3)
 */
export function formatArgentinaDateTime(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleString("es-AR", {
    timeZone: "America/Argentina/Buenos_Aires",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatDate(
  value: string,
  options: Intl.DateTimeFormatOptions = {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  },
): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Fecha inválida";

  return date.toLocaleString("es-AR", {
    timeZone: "America/Argentina/Buenos_Aires",
    ...options,
  });
}

export function formatMonthLabel(value: Date): string {
  return value.toLocaleDateString("es-AR", {
    month: "long",
    year: "numeric",
  });
}

export function toDateKey(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function toDisplayDateTime(value: string): string {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()} ${pad(
    date.getHours(),
  )}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

export function fromDisplayDateTime(value: string): string {
  const match = value
    .trim()
    .match(/^(\d{2})\/(\d{2})\/(\d{4})\s+(\d{2}):(\d{2})(?::(\d{2}))?$/);

  if (!match) return "";

  const [, dd, mm, yyyy, hh, min, ss] = match;
  const date = new Date(
    Number(yyyy),
    Number(mm) - 1,
    Number(dd),
    Number(hh),
    Number(min),
    Number(ss ?? "0"),
  );

  if (Number.isNaN(date.getTime())) return "";

  return date.toISOString();
}

/**
 * Formatea una fecha completa para mostrar en Argentina (GMT-3)
 */
export function formatArgentinaDateTimeFull(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleString("es-AR", {
    timeZone: "America/Argentina/Buenos_Aires",
  });
}
