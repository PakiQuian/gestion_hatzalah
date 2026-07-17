"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import SectionCard from "@/components/SectionCard";
import {
  Button,
  Input,
  Spinner,
  Select,
  SelectItem,
  Chip,
  Card,
  CardBody,
} from "@heroui/react";
import { FaExclamationTriangle } from "react-icons/fa";
import { getEmergencyById, updateEmergency } from "@/services/emergencies";
import { getVolunteers } from "@/services/volunteers";
import {
  getVolunteersByEmergency,
  addVolunteerToEmergency,
  removeVolunteerFromEmergency,
} from "@/api/volunteersXEmergency";
import { Emergency, UpdateEmergencyRequest } from "@/types/emergency";
import { Volunteer } from "@/types/volunteer";
import { TRIAGE_LEVELS, normalizeTriageLevel } from "@/constants/triage";
import { VolunteersXEmergency } from "@/types/volunteersXEmergency";
import {
  toDatetimeLocalString,
  fromDatetimeLocalString,
  formatArgentinaDateTime,
} from "@/utils/dateHelpers";

interface ApiError {
  response?: {
    data?: {
      error?: string;
    };
  };
}

export default function EditarEmergenciaPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [loading, setLoading] = React.useState(true);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [emergency, setEmergency] = React.useState<Emergency | null>(null);
  const [volunteers, setVolunteers] = React.useState<Volunteer[]>([]);
  const [assignedVolunteers, setAssignedVolunteers] = React.useState<
    Set<number>
  >(new Set());
  const [initialVolunteers, setInitialVolunteers] = React.useState<Set<number>>(
    new Set()
  );

  // Campos del paciente
  const [patientName, setPatientName] = React.useState("");
  const [patientLastName, setPatientLastName] = React.useState("");
  const [patientAge, setPatientAge] = React.useState("");
  const [patientDNI, setPatientDNI] = React.useState("");
  const [patientSex, setPatientSex] = React.useState("");
  const [patientPhone, setPatientPhone] = React.useState("");

  // Campos editables de la emergencia
  const [address, setAddress] = React.useState("");
  const [callReason, setCallReason] = React.useState("");
  const [triageLevel, setTriageLevel] = React.useState(3);
  const [triageFieldTouched, setTriageFieldTouched] = React.useState(false);
  const [arrivalDateTime, setArrivalDateTime] = React.useState<string>("");
  const [endServiceDateTime, setEndServiceDateTime] =
    React.useState<string>("");

  React.useEffect(() => {
    const fetchEmergency = async () => {
      try {
        const data = await getEmergencyById(parseInt(id));
        setEmergency(data);

        // Datos del paciente
        setPatientName(data.patientName);
        setPatientLastName(data.patientLastName);
        setPatientAge(data.patientAge.toString());
        setPatientDNI(data.patientDNI);
        setPatientSex(data.patientSex);
        setPatientPhone(data.patientPhone);

        // Datos de la emergencia
        setAddress(data.address);
        setCallReason(data.callReason);
        setTriageLevel(normalizeTriageLevel(data.triageLevel));

        // Convertir las fechas ISO a formato datetime-local
        if (data.arrivalDateTime) {
          setArrivalDateTime(toDatetimeLocalString(data.arrivalDateTime));
        }
        if (data.endServiceDateTime) {
          setEndServiceDateTime(toDatetimeLocalString(data.endServiceDateTime));
        }

        // Cargar voluntarios disponibles y asignados
        try {
          const [allVolunteers, assignedData] = await Promise.all([
            getVolunteers(),
            getVolunteersByEmergency(parseInt(id)),
          ]);

          setVolunteers(allVolunteers);

          const assignedIds = new Set<number>(
            (assignedData || []).map((vxe: VolunteersXEmergency) => vxe.volunteerFK)
          );
          setAssignedVolunteers(assignedIds);
          setInitialVolunteers(new Set(assignedIds));
        } catch (err) {
          console.error("Error loading volunteers:", err);
        }
      } catch (err: unknown) {
        setError("Error al cargar la emergencia");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchEmergency();
  }, [id]);

  const triageValid = triageLevel >= 1 && triageLevel <= 5;

  const isValid =
    patientName.trim().length > 1 &&
    patientLastName.trim().length > 1 &&
    patientAge.trim().length > 0 &&
    parseInt(patientAge) > 0 &&
    patientDNI.trim().length > 0 &&
    patientSex.trim().length > 0 &&
    patientPhone.trim().length > 0 &&
    address.trim().length > 3 &&
    callReason.trim().length > 3 &&
    triageValid;

  const handleVolunteerToggle = (volunteerId: number) => {
    const newAssigned = new Set(assignedVolunteers);
    if (newAssigned.has(volunteerId)) {
      newAssigned.delete(volunteerId);
    } else {
      if (newAssigned.size >= 10) {
        setError("No se pueden asignar más de 10 voluntarios a una emergencia");
        return;
      }
      newAssigned.add(volunteerId);
    }
    setAssignedVolunteers(newAssigned);
    if (error) setError(null);
  };

  const onSave = async () => {
    if (!emergency || !isValid) return;

    setSubmitting(true);
    setError(null);

    try {
      const updateData: UpdateEmergencyRequest = {
        address,
        callReason,
        triageLevel,
        patientName,
        patientLastName,
        patientAge: parseInt(patientAge),
        patientDNI,
        patientSex,
        patientPhone,
      };

      if (arrivalDateTime) {
        updateData.arrivalDateTime = fromDatetimeLocalString(arrivalDateTime);
      }
      if (endServiceDateTime) {
        updateData.endServiceDateTime =
          fromDatetimeLocalString(endServiceDateTime);
      }

      await updateEmergency(emergency.id, updateData);

      // Actualizar voluntarios
      // Agregar nuevos voluntarios
      const toAdd = Array.from(assignedVolunteers).filter(
        (id) => !initialVolunteers.has(id)
      );
      for (const volunteerId of toAdd) {
        await addVolunteerToEmergency(volunteerId, emergency.id);
      }

      // Remover voluntarios desasignados
      const toRemove = Array.from(initialVolunteers).filter(
        (id) => !assignedVolunteers.has(id)
      );
      for (const volunteerId of toRemove) {
        await removeVolunteerFromEmergency(volunteerId, emergency.id);
      }

      router.push(`/emergencias/${emergency.id}?updated=1`);
    } catch (err: unknown) {
      const apiError = err as ApiError;
      setError(
        apiError.response?.data?.error ||
          "Error al actualizar la emergencia. Inténtalo de nuevo."
      );
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error && !emergency) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Error"
          description="No se pudo cargar la emergencia"
          breadcrumb={[
            { label: "Emergencias", href: "/emergencias" },
            { label: "Editar" },
          ]}
        />
        <div className="text-center text-danger">{error}</div>
      </div>
    );
  }

  if (!emergency) {
    return null;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Editar Emergencia #${emergency.id}`}
        description="Modificar los detalles de la emergencia"
        breadcrumb={[
          { label: "Emergencias", href: "/emergencias" },
          {
            label: `Emergencia #${emergency.id}`,
            href: `/emergencias/${emergency.id}`,
          },
          { label: "Editar" },
        ]}
      />

      {error && (
        <div className="bg-danger-50 border border-danger-200 rounded-lg p-4 text-danger-700">
          {error}
        </div>
      )}

      <form
        className="space-y-6"
        onSubmit={(e) => {
          e.preventDefault();
          onSave();
        }}
      >
        {/* Datos del Paciente */}
        <SectionCard title="Información del Paciente">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Nombre"
              value={patientName}
              onValueChange={setPatientName}
              isRequired
              radius="lg"
            />
            <Input
              label="Apellido"
              value={patientLastName}
              onValueChange={setPatientLastName}
              isRequired
              radius="lg"
            />
            <Input
              type="number"
              label="Edad"
              value={patientAge}
              onValueChange={setPatientAge}
              isRequired
              radius="lg"
              min="0"
              max="120"
            />
            <Input
              label="DNI"
              value={patientDNI}
              onValueChange={setPatientDNI}
              isRequired
              radius="lg"
            />
            <Select
              label="Sexo"
              placeholder="Seleccionar"
              selectedKeys={patientSex ? [patientSex] : []}
              onSelectionChange={(keys) => {
                const value = Array.from(keys)[0] as string;
                setPatientSex(value);
              }}
              isRequired
              radius="lg"
            >
              <SelectItem key="Masculino">Masculino</SelectItem>
              <SelectItem key="Femenino">Femenino</SelectItem>
              <SelectItem key="Otro">Otro</SelectItem>
            </Select>
            <Input
              type="tel"
              label="Teléfono"
              value={patientPhone}
              onValueChange={setPatientPhone}
              isRequired
              radius="lg"
            />
          </div>
        </SectionCard>

        {/* Triage — selector visual por colores (misma UI que crear) */}
        <Card className="border border-foreground/10">
          <CardBody className="space-y-6">
            <h3 className="text-lg font-semibold">Clasificación de triage</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 px-3 pb-4">
              {TRIAGE_LEVELS.map((t) => {
                const selected = triageLevel === t.level;
                return (
                  <button
                    key={t.level}
                    type="button"
                    aria-pressed={selected}
                    aria-label={`Nivel ${t.level}, ${t.type}, color ${t.colorName}, tiempo objetivo ${t.waitTime}`}
                    onClick={() => {
                      setTriageLevel(t.level);
                      setTriageFieldTouched(true);
                    }}
                    className={[
                      "rounded-xl border-2 p-4 text-left transition-all duration-200",
                      "outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
                      t.picker.idle,
                      selected ? t.picker.selected : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`h-3.5 w-3.5 rounded-full shrink-0 ${t.picker.dot}`}
                        aria-hidden
                      />
                      <span className="text-2xl font-black tabular-nums leading-none text-foreground">
                        {t.level}
                      </span>
                      <span className="text-xs font-semibold uppercase tracking-wide text-foreground/50">
                        {t.colorName}
                      </span>
                    </div>
                    <p className="font-semibold text-foreground mt-3 leading-snug">
                      {t.type}
                    </p>
                    <p className="text-xs text-foreground/65 mt-1.5 leading-relaxed">
                      {t.waitTime}
                    </p>
                  </button>
                );
              })}
            </div>

            {triageFieldTouched && !triageValid && (
              <p className="text-sm text-danger font-medium">
                Selecciona un nivel de triage
              </p>
            )}
          </CardBody>
        </Card>

        {/* Detalles de la Emergencia */}
        <SectionCard title="Detalles de la Emergencia">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Dirección"
              value={address}
              onValueChange={setAddress}
              isRequired
              radius="lg"
              className="md:col-span-2"
            />
            <Input
              label="Motivo de llamada"
              value={callReason}
              onValueChange={setCallReason}
              isRequired
              radius="lg"
              className="md:col-span-2"
            />
            <Input
              label="Fecha y hora de llamada"
              value={formatArgentinaDateTime(emergency.dateTime)}
              isReadOnly
              radius="lg"
              variant="bordered"
              description="No se puede modificar la fecha de la llamada original"
            />
            <Input
              type="datetime-local"
              label="Fecha y hora de llegada"
              placeholder="Aún no registrada"
              value={arrivalDateTime}
              onValueChange={setArrivalDateTime}
              radius="lg"
              description="Registrar cuándo llegó el equipo al lugar"
            />
            <Input
              type="datetime-local"
              label="Fecha y hora de finalización"
              placeholder="Aún no finalizada"
              value={endServiceDateTime}
              onValueChange={setEndServiceDateTime}
              radius="lg"
              description="Registrar cuándo finalizó el servicio"
              className="md:col-span-2"
            />
          </div>
        </SectionCard>

        {/* Asignar Voluntarios */}
        <SectionCard title="Voluntarios Asignados">
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <p className="text-sm text-foreground/60">
                Selecciona los voluntarios que atenderán esta emergencia (máximo
                10)
              </p>
              <Chip
                color={assignedVolunteers.size >= 10 ? "danger" : "primary"}
                variant="flat"
              >
                {assignedVolunteers.size}/10 seleccionados
              </Chip>
            </div>
            {assignedVolunteers.size === 0 && (
              <div className="flex items-center gap-2 rounded-lg bg-warning-50 border border-warning-200 px-3 py-2 text-sm text-warning-700">
                <FaExclamationTriangle className="shrink-0" />
                <span>
                  No hay voluntarios asignados. Podés guardar los cambios de
                  todas formas, pero se recomienda asignar al menos uno.
                </span>
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {volunteers.map((volunteer) => {
                const isAssigned = assignedVolunteers.has(volunteer.id);
                const userName = volunteer.user
                  ? `${volunteer.user.lastName}, ${volunteer.user.name}`
                  : "Usuario desconocido";
                return (
                  <Card
                    key={volunteer.id}
                    isPressable
                    onPress={() => handleVolunteerToggle(volunteer.id)}
                    className={`border-2 transition-colors ${
                      isAssigned
                        ? "border-primary bg-primary-50"
                        : "border-foreground/10 hover:border-foreground/30"
                    }`}
                  >
                    <CardBody className="p-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold text-sm">{userName}</p>
                          <p className="text-xs text-foreground/60">
                            #{volunteer.volunteerNumber}
                          </p>
                        </div>
                        {isAssigned && (
                          <Chip size="sm" color="primary" variant="flat">
                            ✓
                          </Chip>
                        )}
                      </div>
                    </CardBody>
                  </Card>
                );
              })}
            </div>
          </div>
        </SectionCard>

        {/* Botones de acción */}
        <SectionCard title="">
          <div className="flex justify-between items-center">
            <Button
              variant="light"
              radius="lg"
              onPress={() => router.push(`/emergencias/${emergency.id}`)}
            >
              Cancelar
            </Button>
            <Button
              color="primary"
              type="submit"
              radius="lg"
              isLoading={submitting}
              isDisabled={!isValid || submitting}
            >
              Guardar cambios
            </Button>
          </div>
        </SectionCard>
      </form>
    </div>
  );
}
