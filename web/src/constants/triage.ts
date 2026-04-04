export type TriageLevelNumber = 1 | 2 | 3 | 4 | 5;

export type TriageChipColor =
  | "danger"
  | "warning"
  | "success"
  | "primary"
  | "secondary";

/** Estilos para selector visual (p. ej. pantalla crear emergencia) */
export type TriagePickerUi = {
  dot: string;
  idle: string;
  selected: string;
};

export type TriageLevelDef = {
  level: TriageLevelNumber;
  type: string;
  colorName: string;
  waitTime: string;
  /** HeroUI Chip color; omit when using custom classNames (e.g. naranja) */
  chipColor?: TriageChipColor;
  chipClassNames?: { base?: string };
  picker: TriagePickerUi;
};

export const TRIAGE_LEVELS: readonly TriageLevelDef[] = [
  {
    level: 1,
    type: "Resucitación",
    colorName: "Rojo",
    waitTime: "Atención inmediata",
    chipColor: "danger",
    picker: {
      dot: "bg-red-500 shadow-[0_0_12px_rgba(239,68,68,0.7)]",
      idle:
        "border-red-400/40 bg-gradient-to-br from-red-500/25 via-red-600/10 to-transparent hover:from-red-500/35",
      selected:
        "ring-2 ring-red-500 ring-offset-2 ring-offset-background shadow-lg shadow-red-500/25 border-red-500",
    },
  },
  {
    level: 2,
    type: "Emergencia",
    colorName: "Naranja",
    waitTime: "10 a 15 minutos",
    chipClassNames: {
      base: "bg-orange-500/15 text-orange-900 border border-orange-400/40",
    },
    picker: {
      dot: "bg-orange-500 shadow-[0_0_12px_rgba(249,115,22,0.65)]",
      idle:
        "border-orange-400/45 bg-gradient-to-br from-orange-500/30 via-orange-500/10 to-transparent hover:from-orange-500/40",
      selected:
        "ring-2 ring-orange-500 ring-offset-2 ring-offset-background shadow-lg shadow-orange-500/25 border-orange-500",
    },
  },
  {
    level: 3,
    type: "Urgencia",
    colorName: "Amarillo",
    waitTime: "60 minutos",
    chipColor: "warning",
    picker: {
      dot: "bg-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.7)]",
      idle:
        "border-amber-400/45 bg-gradient-to-br from-amber-400/35 via-amber-500/10 to-transparent hover:from-amber-400/45",
      selected:
        "ring-2 ring-amber-400 ring-offset-2 ring-offset-background shadow-lg shadow-amber-400/30 border-amber-400",
    },
  },
  {
    level: 4,
    type: "Urgencia menor",
    colorName: "Verde",
    waitTime: "2 horas",
    chipColor: "success",
    picker: {
      dot: "bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.55)]",
      idle:
        "border-emerald-400/40 bg-gradient-to-br from-emerald-500/25 via-emerald-500/8 to-transparent hover:from-emerald-500/35",
      selected:
        "ring-2 ring-emerald-500 ring-offset-2 ring-offset-background shadow-lg shadow-emerald-500/20 border-emerald-500",
    },
  },
  {
    level: 5,
    type: "Sin urgencia",
    colorName: "Azul",
    waitTime: "4 horas",
    chipColor: "primary",
    picker: {
      dot: "bg-sky-500 shadow-[0_0_12px_rgba(14,165,233,0.6)]",
      idle:
        "border-sky-400/40 bg-gradient-to-br from-sky-500/25 via-sky-500/8 to-transparent hover:from-sky-500/35",
      selected:
        "ring-2 ring-sky-500 ring-offset-2 ring-offset-background shadow-lg shadow-sky-500/25 border-sky-500",
    },
  },
] as const;

export function normalizeTriageLevel(
  n: number | undefined | null
): TriageLevelNumber {
  if (n == null || n < 1 || n > 5) return 3;
  return n as TriageLevelNumber;
}

export function getTriageByLevel(level: number): TriageLevelDef {
  const n = normalizeTriageLevel(level);
  return TRIAGE_LEVELS[n - 1];
}

/** Texto para opciones del Select (crear / editar) */
export function getTriageSelectLabel(def: TriageLevelDef): string {
  return `Nivel ${def.level} — ${def.type} (${def.colorName}) — ${def.waitTime}`;
}

/** Etiqueta corta para chips en tablas */
export function getTriageShortLabel(level: number): string {
  const t = getTriageByLevel(level);
  return `N${t.level} · ${t.type}`;
}
