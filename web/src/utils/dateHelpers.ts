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
  if (!datetimeLocal) return "";
  // Interpreta el valor del input como hora Argentina (UTC-3) de forma explícita,
  // sin depender del timezone del entorno (evita doble offset en browsers locales).
  const normalized = datetimeLocal.length === 16 ? `${datetimeLocal}:00` : datetimeLocal;
  return new Date(`${normalized}-03:00`).toISOString();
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

  // Usar timezone Argentina para que eventos cerca de medianoche queden en el día correcto
  return date.toLocaleDateString("en-CA", {
    timeZone: "America/Argentina/Buenos_Aires",
  });
}

export function toDisplayDateTime(value: string): string {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  // Convertir a Argentina (UTC-3) de forma explícita, independiente del timezone del entorno
  const argDate = new Date(date.getTime() - 3 * 60 * 60 * 1000);
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${pad(argDate.getUTCDate())}/${pad(argDate.getUTCMonth() + 1)}/${argDate.getUTCFullYear()} ${pad(
    argDate.getUTCHours(),
  )}:${pad(argDate.getUTCMinutes())}:${pad(argDate.getUTCSeconds())}`;
}

export function fromDisplayDateTime(value: string): string {
  const match = value
    .trim()
    .match(/^(\d{2})\/(\d{2})\/(\d{4})\s+(\d{2}):(\d{2})(?::(\d{2}))?$/);

  if (!match) return "";

  const [, dd, mm, yyyy, hh, min, ss] = match;
  // Construir ISO string con offset Argentina (UTC-3) explícito para evitar
  // diferencias entre SSR (UTC) y browser local
  const isoWithOffset = `${yyyy}-${mm}-${dd}T${hh}:${min}:${ss ?? "00"}-03:00`;
  const date = new Date(isoWithOffset);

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
