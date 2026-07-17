export type InstanceStatus =
  | "available"
  | "partially_used"
  | "empty"
  | "consumed"
  | "expired"
  | "discarded"
  | "in_transit"
  | "in_use"
  | "maintenance"
  | "damaged";

export const INSTANCE_STATUS_LABELS: Record<InstanceStatus, string> = {
  available: "Disponible",
  partially_used: "Parcialmente usado",
  empty: "Vacío",
  consumed: "Consumido",
  expired: "Vencido",
  discarded: "Descartado",
  in_transit: "En tránsito",
  in_use: "En uso",
  maintenance: "En mantenimiento",
  damaged: "Dañado",
};

export const INSTANCE_STATUS_COLORS: Record<
  InstanceStatus,
  "default" | "primary" | "secondary" | "success" | "warning" | "danger"
> = {
  available: "success",
  partially_used: "warning",
  empty: "default",
  consumed: "default",
  expired: "danger",
  discarded: "danger",
  in_transit: "secondary",
  in_use: "primary",
  maintenance: "warning",
  damaged: "danger",
};

export type UserRole =
  | "admin"
  | "volunteer"
  | "volunteer_in_training"
  | "volunteer_admin"
  | "inventory_admin"
  | "event_admin"
  | "emergency_admin";

export const ROLE_LABELS: Record<string, string> = {
  admin: "Administrador",
  volunteer: "Voluntario",
  volunteer_in_training: "Voluntario en formación",
  volunteer_admin: "Admin de Voluntarios",
  inventory_admin: "Admin de Inventario",
  event_admin: "Admin de Eventos",
  emergency_admin: "Admin de Emergencias",
};

export const ROLE_COLORS: Record<
  string,
  "default" | "primary" | "secondary" | "success" | "warning" | "danger"
> = {
  admin: "danger",
  volunteer: "primary",
  volunteer_in_training: "warning",
  volunteer_admin: "secondary",
  inventory_admin: "warning",
  event_admin: "success",
  emergency_admin: "secondary",
};

export type VolunteerStatus = "active" | "in_training";

export const VOLUNTEER_STATUS_LABELS: Record<VolunteerStatus, string> = {
  active: "Activo",
  in_training: "En formación",
};

export const VOLUNTEER_STATUS_COLORS: Record<
  VolunteerStatus,
  "default" | "primary" | "secondary" | "success" | "warning" | "danger"
> = {
  active: "success",
  in_training: "warning",
};

export type EmergencyStatus =
  | "pending"
  | "inProgress"
  | "pending_report"
  | "finished";

export const EMERGENCY_STATUS_LABELS: Record<EmergencyStatus, string> = {
  pending: "En camino",
  inProgress: "En curso",
  pending_report: "Pendiente de reporte",
  finished: "Finalizada",
};

export const EMERGENCY_STATUS_COLORS: Record<
  EmergencyStatus,
  "default" | "primary" | "secondary" | "success" | "warning" | "danger"
> = {
  pending: "warning",
  inProgress: "primary",
  pending_report: "secondary",
  finished: "success",
};
