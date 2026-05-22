"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
  Button,
  Card,
  CardBody,
  Chip,
  Input,
  Progress,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
  Tooltip,
} from "@heroui/react";
import PageHeader from "@/components/PageHeader";
import SectionCard from "@/components/SectionCard";
import PhaseEditorModal from "@/components/PhaseEditorModal";
import { FaSearch, FaChevronRight, FaListOl } from "react-icons/fa";
import { getInTrainingVolunteers } from "@/services/training";
import { VolunteerWithProgress } from "@/types/training";

export default function IncorporacionPage() {
  const router = useRouter();
  const [volunteers, setVolunteers] = React.useState<VolunteerWithProgress[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [query, setQuery] = React.useState("");
  const [isPhaseEditorOpen, setIsPhaseEditorOpen] = React.useState(false);

  React.useEffect(() => {
    getInTrainingVolunteers()
      .then(setVolunteers)
      .catch(() => setError("No se pudieron cargar los voluntarios en formación."))
      .finally(() => setIsLoading(false));
  }, []);

  const filtered = React.useMemo(() => {
    if (!query.trim()) return volunteers;
    const q = query.trim().toLowerCase();
    return volunteers.filter(
      (v) =>
        v.user?.name?.toLowerCase().includes(q) ||
        v.user?.lastName?.toLowerCase().includes(q) ||
        v.user?.email?.toLowerCase().includes(q) ||
        v.volunteerNumber.toLowerCase().includes(q)
    );
  }, [volunteers, query]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Incorporación de Voluntarios"
        description="Seguimiento del proceso de formación de voluntarios en capacitación."
        actions={
          <Button
            variant="flat"
            radius="lg"
            startContent={<FaListOl />}
            onPress={() => setIsPhaseEditorOpen(true)}
          >
            Editar pasos
          </Button>
        }
      />

      {error && (
        <Card className="bg-danger-50 border border-danger-200">
          <CardBody className="text-danger-700">{error}</CardBody>
        </Card>
      )}

      <SectionCard>
        <div className="flex gap-3 items-center mb-4">
          <Input
            value={query}
            onValueChange={setQuery}
            startContent={
              <span className="text-foreground/60">
                <FaSearch />
              </span>
            }
            placeholder="Buscar por nombre, email o número..."
            aria-label="Buscar voluntarios en formación"
            radius="lg"
            className="flex-1"
          />
        </div>

        <div className="mb-3">
          <p className="text-sm text-foreground/60">
            {filtered.length} voluntario{filtered.length !== 1 ? "s" : ""} en formación
          </p>
        </div>

        <Table aria-label="Voluntarios en formación" removeWrapper>
          <TableHeader>
            <TableColumn>Voluntario</TableColumn>
            <TableColumn>Nro.</TableColumn>
            <TableColumn>Fecha de ingreso</TableColumn>
            <TableColumn>Progreso</TableColumn>
            <TableColumn className="text-right">Acción</TableColumn>
          </TableHeader>
          <TableBody
            emptyContent={
              isLoading ? "Cargando..." : "No hay voluntarios en formación"
            }
            isLoading={isLoading}
          >
            {filtered.map((v) => {
              const pct = v.total > 0 ? Math.round((v.completed / v.total) * 100) : 0;
              const color =
                pct === 100 ? "success" : pct >= 50 ? "warning" : "primary";
              return (
                <TableRow key={String(v.id)}>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-medium">
                        {v.user?.lastName}, {v.user?.name}
                      </span>
                      <span className="text-xs text-foreground/50">{v.user?.email}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Chip size="sm" variant="flat" radius="sm" color="primary">
                      {v.volunteerNumber}
                    </Chip>
                  </TableCell>
                  <TableCell className="text-sm text-foreground/70">
                    {new Date(v.entryDate).toLocaleDateString("es-AR")}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2 min-w-40">
                      <Progress
                        value={pct}
                        color={color}
                        size="sm"
                        className="flex-1"
                        aria-label="Progreso de formación"
                      />
                      <span className="text-xs font-medium w-16 text-right">
                        {v.completed}/{v.total} ({pct}%)
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end">
                      <Tooltip content="Ver detalle de formación">
                        <Button
                          size="sm"
                          variant="flat"
                          radius="lg"
                          onPress={() => router.push(`/incorporacion/${v.id}`)}
                          endContent={<FaChevronRight size={12} />}
                        >
                          Detalle
                        </Button>
                      </Tooltip>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </SectionCard>

      <PhaseEditorModal
        isOpen={isPhaseEditorOpen}
        onOpenChange={setIsPhaseEditorOpen}
      />
    </div>
  );
}
