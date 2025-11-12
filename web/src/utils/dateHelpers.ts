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

/**
 * Formatea una fecha completa para mostrar en Argentina (GMT-3)
 */
export function formatArgentinaDateTimeFull(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleString("es-AR", {
    timeZone: "America/Argentina/Buenos_Aires",
  });
}
