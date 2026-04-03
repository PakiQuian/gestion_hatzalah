"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import SectionCard from "@/components/SectionCard";
import { Button, Chip, Spinner, Divider, Card, CardBody } from "@heroui/react";
import { getEmergencyById } from "@/services/emergencies";
import { getVolunteersByEmergency } from "@/api/volunteersXEmergency";
import { Emergency } from "@/types/emergency";
import {
  getTriageByLevel,
  getTriageShortLabel,
  normalizeTriageLevel,
} from "@/constants/triage";
import { VolunteersXEmergency } from "@/types/volunteersXEmergency";
import {
  formatArgentinaDateTime,
  formatArgentinaDateTimeFull,
} from "@/utils/dateHelpers";
import {
  FaClock,
  FaAmbulance,
  FaCheckCircle,
  FaUser,
  FaExclamationTriangle,
  FaUsers,
  FaInfoCircle,
  FaPhone,
  FaClock as FaClockAlt,
} from "react-icons/fa";

export default function EmergenciaDetallePage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [emergency, setEmergency] = React.useState<Emergency | null>(null);
  const [volunteers, setVolunteers] = React.useState<VolunteersXEmergency[]>([]);

  React.useEffect(() => {
    const fetchEmergency = async () => {
      try {
        const data = await getEmergencyById(parseInt(id));
        setEmergency(data);

        // Cargar voluntarios asignados
        try {
          const volunteersData = await getVolunteersByEmergency(parseInt(id));
          setVolunteers(volunteersData || []);
        } catch (err) {
          console.error("Error loading volunteers:", err);
          setVolunteers([]);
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

  const getEmergencyStatus = (emergency: Emergency) => {
    if (emergency.endServiceDateTime) return "finished";
    if (emergency.arrivalDateTime) return "inProgress";
    return "pending";
  };

  const getTriageChip = (e: Emergency) => {
    const level = normalizeTriageLevel(e.triageLevel);
    const t = getTriageByLevel(level);
    const title = `${t.type} (${t.colorName}) — ${t.waitTime}`;
    if (t.chipColor) {
      return (
        <Chip color={t.chipColor} variant="flat" size="lg" title={title}>
          {getTriageShortLabel(level)}
        </Chip>
      );
    }
    return (
      <Chip
        variant="flat"
        size="lg"
        classNames={t.chipClassNames}
        title={title}
      >
        {getTriageShortLabel(level)}
      </Chip>
    );
  };

  const getStatusChip = (status: string) => {
    switch (status) {
      case "pending":
        return (
          <Chip
            color="warning"
            variant="flat"
            size="lg"
            startContent={<FaClock />}
          >
            En camino
          </Chip>
        );
      case "inProgress":
        return (
          <Chip
            color="primary"
            variant="flat"
            size="lg"
            startContent={<FaAmbulance />}
          >
            En curso
          </Chip>
        );
      case "finished":
        return (
          <Chip
            color="success"
            variant="flat"
            size="lg"
            startContent={<FaCheckCircle />}
          >
            Finalizada
          </Chip>
        );
      default:
        return (
          <Chip variant="flat" size="lg">
            Desconocido
          </Chip>
        );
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
            { label: "Detalle" },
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
        title={`Emergencia #${emergency.id}`}
        description={`Detalles completos de la emergencia`}
        breadcrumb={[
          { label: "Emergencias", href: "/emergencias" },
          { label: "Detalle" },
        ]}
        actions={
          <div className="flex flex-wrap gap-2 items-center">
            {getTriageChip(emergency)}
            {getStatusChip(getEmergencyStatus(emergency))}
            <Button
              color="primary"
              radius="lg"
              onPress={() => router.push(`/emergencias/${emergency.id}/editar`)}
            >
              Editar
            </Button>
          </div>
        }
      />

      <SectionCard title="Información del Paciente">
        <div className="flex items-center gap-2 mb-4 text-foreground/80">
          <FaUser />
          <span className="text-sm font-medium">Datos personales</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-1">
            <p className="text-sm text-foreground/60">Nombre completo</p>
            <p className="text-lg font-semibold">
              {emergency.patientLastName}, {emergency.patientName}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-foreground/60">DNI</p>
            <p className="text-lg font-semibold">{emergency.patientDNI}</p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-foreground/60">Edad</p>
            <p className="text-lg font-semibold">{emergency.patientAge} años</p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-foreground/60">Sexo</p>
            <p className="text-lg font-semibold">{emergency.patientSex}</p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-foreground/60">Teléfono</p>
            <p className="text-lg font-semibold">{emergency.patientPhone}</p>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Detalles de la Emergencia">
        <div className="flex items-center gap-2 mb-4 text-foreground/80">
          <FaExclamationTriangle />
          <span className="text-sm font-medium">
            Información de la emergencia
          </span>
        </div>
        <div className="space-y-6">
          <div className="space-y-2">
            <p className="text-sm text-foreground/60">Triage</p>
            {(() => {
              const t = getTriageByLevel(
                normalizeTriageLevel(emergency.triageLevel)
              );
              return (
                <>
                  <p className="text-lg font-semibold">
                    Nivel {t.level} — {t.type} ({t.colorName})
                  </p>
                  <p className="text-sm text-foreground/70">
                    Tiempo objetivo: {t.waitTime}
                  </p>
                </>
              );
            })()}
          </div>
          <Divider />
          <div className="space-y-1">
            <p className="text-sm text-foreground/60">Dirección</p>
            <p className="text-lg font-semibold">{emergency.address}</p>
          </div>
          <Divider />
          <div className="space-y-1">
            <p className="text-sm text-foreground/60">Motivo de llamada</p>
            <p className="text-lg">{emergency.callReason}</p>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Línea de Tiempo">
        <div className="flex items-center gap-2 mb-4 text-foreground/80">
          <FaClockAlt />
          <span className="text-sm font-medium">Registro temporal</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm text-foreground/60">
              <FaPhone size={14} />
              <p>Llamada recibida</p>
            </div>
            <p className="text-lg font-semibold">
              {formatArgentinaDateTime(emergency.dateTime)}
            </p>
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm text-foreground/60">
              <FaAmbulance size={14} />
              <p>Llegada al lugar</p>
            </div>
            <p className="text-lg font-semibold">
              {emergency.arrivalDateTime
                ? formatArgentinaDateTime(emergency.arrivalDateTime)
                : "Aún no registrada"}
            </p>
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm text-foreground/60">
              <FaCheckCircle size={14} />
              <p>Finalización</p>
            </div>
            <p className="text-lg font-semibold">
              {emergency.endServiceDateTime
                ? formatArgentinaDateTime(emergency.endServiceDateTime)
                : "Aún no finalizada"}
            </p>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Voluntarios Asignados">
        <div className="flex items-center gap-2 mb-4 text-foreground/80">
          <FaUsers />
          <span className="text-sm font-medium">Personal asignado</span>
        </div>
        {volunteers.length === 0 ? (
          <p className="text-foreground/60">
            No hay voluntarios asignados a esta emergencia
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {volunteers.map((vxe: VolunteersXEmergency) => {
              const volunteer = vxe.volunteer;
              const userName = volunteer?.user
                ? `${volunteer.user.lastName}, ${volunteer.user.name}`
                : "Usuario desconocido";
              return (
                <Card
                  key={volunteer?.id}
                  className="border border-foreground/10"
                >
                  <CardBody className="p-3">
                    <div>
                      <p className="font-semibold text-sm">{userName}</p>
                      <p className="text-xs text-foreground/60">
                        #{volunteer?.volunteerNumber || "N/A"}
                      </p>
                    </div>
                  </CardBody>
                </Card>
              );
            })}
          </div>
        )}
      </SectionCard>

      <SectionCard title="Información del Sistema">
        <div className="flex items-center gap-2 mb-4 text-foreground/80">
          <FaInfoCircle />
          <span className="text-sm font-medium">Metadatos</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {emergency.reportFK && (
            <div className="space-y-1">
              <p className="text-sm text-foreground/60">ID de Reporte</p>
              <p className="text-lg font-medium">#{emergency.reportFK}</p>
            </div>
          )}
          <div className="space-y-1">
            <p className="text-sm text-foreground/60">Creada el</p>
            <p className="text-lg font-medium">
              {formatArgentinaDateTimeFull(emergency.createdAt)}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-foreground/60">Última actualización</p>
            <p className="text-lg font-medium">
              {formatArgentinaDateTimeFull(emergency.updatedAt)}
            </p>
          </div>
        </div>
      </SectionCard>

      <div className="flex justify-between items-center">
        <Button
          variant="light"
          radius="lg"
          onPress={() => router.push("/emergencias")}
        >
          Volver a emergencias
        </Button>
      </div>
    </div>
  );
}
