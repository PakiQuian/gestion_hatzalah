"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Button,
  Card,
  CardBody,
  Chip,
  Divider,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  Progress,
  Textarea,
  Tooltip,
} from "@heroui/react";
import PageHeader from "@/components/PageHeader";
import SectionCard from "@/components/SectionCard";
import ConfirmDialog from "@/components/ConfirmDialog";
import {
  FaCheck,
  FaTimes,
  FaUserCheck,
  FaLock,
} from "react-icons/fa";
import {
  getVolunteerProgress,
  markPhaseComplete,
  unmarkPhaseComplete,
  promoteVolunteer,
} from "@/services/training";
import { getVolunteerById } from "@/services/volunteers";
import { VolunteerProgressResponse } from "@/types/training";
import { Volunteer } from "@/types/volunteer";

export default function IncorporacionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const volunteerID = Number(id);

  const [volunteer, setVolunteer] = React.useState<Volunteer | null>(null);
  const [progressData, setProgressData] = React.useState<VolunteerProgressResponse | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const [markingPhaseId, setMarkingPhaseId] = React.useState<number | null>(null);
  const [notes, setNotes] = React.useState("");
  const [isMarkModalOpen, setIsMarkModalOpen] = React.useState(false);
  const [isPromoteOpen, setIsPromoteOpen] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);

  const loadData = React.useCallback(async () => {
    try {
      const [vol, prog] = await Promise.all([
        getVolunteerById(volunteerID),
        getVolunteerProgress(volunteerID),
      ]);
      setVolunteer(vol);
      setProgressData(prog);
    } catch {
      setError("No se pudo cargar la información del voluntario.");
    } finally {
      setIsLoading(false);
    }
  }, [volunteerID]);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  const completedPhaseIds = React.useMemo(
    () => new Set(progressData?.progress.map((p) => p.phaseFK) ?? []),
    [progressData]
  );

  const getProgressForPhase = (phaseId: number) =>
    progressData?.progress.find((p) => p.phaseFK === phaseId);

  const openMarkModal = (phaseId: number) => {
    setMarkingPhaseId(phaseId);
    setNotes("");
    setIsMarkModalOpen(true);
  };

  const handleMarkComplete = async () => {
    if (!markingPhaseId) return;
    setSubmitting(true);
    try {
      await markPhaseComplete(volunteerID, markingPhaseId, notes);
      setIsMarkModalOpen(false);
      await loadData();
    } catch {
      setError("Error al marcar la fase como completada.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleUnmark = async (phaseId: number) => {
    try {
      await unmarkPhaseComplete(volunteerID, phaseId);
      await loadData();
    } catch {
      setError("Error al desmarcar la fase.");
    }
  };

  const handlePromote = async () => {
    setSubmitting(true);
    try {
      await promoteVolunteer(volunteerID);
      router.push("/incorporacion?promoted=1");
    } catch (err: unknown) {
      const e = err as { response?: { data?: { error?: string } } };
      setError(e.response?.data?.error ?? "Error al dar de alta al voluntario.");
      setIsPromoteOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  const pct =
    progressData && progressData.total > 0
      ? Math.round((progressData.completed / progressData.total) * 100)
      : 0;

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <p className="text-foreground/50">Cargando...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={
          volunteer?.user
            ? `${volunteer.user.lastName}, ${volunteer.user.name}`
            : "Detalle de formación"
        }
        description={`Número: ${volunteer?.volunteerNumber ?? "-"} · Voluntario en formación`}
        breadcrumb={[
          { label: "Incorporación", href: "/incorporacion" },
          { label: volunteer?.user ? `${volunteer.user.name} ${volunteer.user.lastName}` : "Detalle" },
        ]}
      />

      {error && (
        <Card className="bg-danger-50 border border-danger-200">
          <CardBody className="text-danger-700">{error}</CardBody>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border border-foreground/10">
          <CardBody className="space-y-1">
            <p className="text-xs text-foreground/50 uppercase font-semibold">Email</p>
            <p className="font-medium">{volunteer?.user?.email ?? "-"}</p>
          </CardBody>
        </Card>
        <Card className="border border-foreground/10">
          <CardBody className="space-y-1">
            <p className="text-xs text-foreground/50 uppercase font-semibold">Fecha de ingreso</p>
            <p className="font-medium">
              {volunteer?.entryDate
                ? new Date(volunteer.entryDate).toLocaleDateString("es-AR")
                : "-"}
            </p>
          </CardBody>
        </Card>
        <Card className="border border-foreground/10">
          <CardBody className="space-y-1">
            <p className="text-xs text-foreground/50 uppercase font-semibold">Progreso general</p>
            <div className="flex items-center gap-2">
              <Progress
                value={pct}
                color={pct === 100 ? "success" : pct >= 50 ? "warning" : "primary"}
                size="sm"
                className="flex-1"
                aria-label="Progreso"
              />
              <span className="text-sm font-semibold">
                {progressData?.completed}/{progressData?.total}
              </span>
            </div>
          </CardBody>
        </Card>
      </div>

      <SectionCard>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Fases de formación</h2>
          {progressData?.canPromote && (
            <Button
              color="success"
              radius="lg"
              startContent={<FaUserCheck />}
              onPress={() => setIsPromoteOpen(true)}
            >
              Dar de alta
            </Button>
          )}
        </div>

        <div className="space-y-3">
          {progressData?.phases.map((phase, idx) => {
            const isCompleted = completedPhaseIds.has(phase.id);
            const prog = getProgressForPhase(phase.id);
            return (
              <div key={phase.id}>
                {idx > 0 && <Divider className="my-3" />}
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 mt-1">
                    {isCompleted ? (
                      <div className="h-7 w-7 rounded-full bg-success-100 flex items-center justify-center">
                        <FaCheck className="text-success-600" size={13} />
                      </div>
                    ) : (
                      <div className="h-7 w-7 rounded-full bg-foreground/10 flex items-center justify-center">
                        <span className="text-xs font-bold text-foreground/40">
                          {phase.displayOrder}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className={`font-medium ${isCompleted ? "text-success-700 dark:text-success-400" : ""}`}>
                        {phase.name}
                      </p>
                      {phase.required && (
                        <Chip size="sm" variant="flat" color="danger" radius="sm">
                          Obligatoria
                        </Chip>
                      )}
                      {isCompleted && (
                        <Chip size="sm" variant="flat" color="success" radius="sm">
                          Completada
                        </Chip>
                      )}
                    </div>
                    <p className="text-sm text-foreground/60 mt-0.5">{phase.description}</p>
                    {isCompleted && prog && (
                      <div className="mt-1 text-xs text-foreground/50">
                        Completada el{" "}
                        {new Date(prog.completedAt).toLocaleDateString("es-AR")}{" "}
                        por {prog.completedBy?.name} {prog.completedBy?.lastName}
                        {prog.notes && ` · "${prog.notes}"`}
                      </div>
                    )}
                  </div>

                  <div className="flex-shrink-0">
                    {isCompleted ? (
                      <Tooltip content="Desmarcar fase">
                        <Button
                          size="sm"
                          variant="flat"
                          color="danger"
                          radius="lg"
                          isIconOnly
                          onPress={() => handleUnmark(phase.id)}
                        >
                          <FaTimes size={12} />
                        </Button>
                      </Tooltip>
                    ) : (
                      <Tooltip content="Marcar como completada">
                        <Button
                          size="sm"
                          variant="flat"
                          color="success"
                          radius="lg"
                          isIconOnly
                          onPress={() => openMarkModal(phase.id)}
                        >
                          <FaCheck size={12} />
                        </Button>
                      </Tooltip>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {progressData?.canPromote && (
          <>
            <Divider className="my-4" />
            <div className="flex items-center gap-3 p-4 rounded-xl bg-success-50 border border-success-200">
              <FaUserCheck className="text-success-600 flex-shrink-0" size={20} />
              <div className="flex-1">
                <p className="font-semibold text-success-700">
                  Formación completada
                </p>
                <p className="text-sm text-success-600">
                  El voluntario completó todas las fases obligatorias y puede ser dado de alta.
                </p>
              </div>
              <Button
                color="success"
                radius="lg"
                startContent={<FaUserCheck />}
                onPress={() => setIsPromoteOpen(true)}
              >
                Dar de alta
              </Button>
            </div>
          </>
        )}

        {!progressData?.canPromote && progressData && (
          <div className="flex items-center gap-2 mt-4 p-3 rounded-xl bg-foreground/5">
            <FaLock className="text-foreground/30 flex-shrink-0" size={14} />
            <p className="text-sm text-foreground/50">
              Faltan {progressData.total - progressData.completed} fase
              {progressData.total - progressData.completed !== 1 ? "s" : ""} obligatoria
              {progressData.total - progressData.completed !== 1 ? "s" : ""} para poder dar de alta.
            </p>
          </div>
        )}
      </SectionCard>

      <Modal isOpen={isMarkModalOpen} onOpenChange={setIsMarkModalOpen} radius="lg">
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader>Marcar fase como completada</ModalHeader>
              <ModalBody>
                <p className="text-sm text-foreground/70 mb-2">
                  {progressData?.phases.find((p) => p.id === markingPhaseId)?.name}
                </p>
                <Textarea
                  label="Observaciones (opcional)"
                  placeholder="Ej: Aprobó el examen con 85 puntos"
                  value={notes}
                  onValueChange={setNotes}
                  radius="lg"
                  minRows={2}
                />
              </ModalBody>
              <ModalFooter>
                <Button variant="light" radius="lg" onPress={onClose}>
                  Cancelar
                </Button>
                <Button
                  color="success"
                  radius="lg"
                  isLoading={submitting}
                  onPress={handleMarkComplete}
                >
                  Confirmar
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>

      <ConfirmDialog
        isOpen={isPromoteOpen}
        onOpenChange={setIsPromoteOpen}
        title="Dar de alta al voluntario"
        description="Esta acción promoverá al voluntario a estado activo y le asignará el rol de voluntario completo. ¿Deseas continuar?"
        confirmColor="success"
        confirmLabel="Dar de alta"
        onConfirm={handlePromote}
      />
    </div>
  );
}
