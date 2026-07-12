"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Button, Card, CardBody, Chip, Divider, Spinner } from "@heroui/react";
import { FaArrowLeft, FaEdit } from "react-icons/fa";
import PageHeader from "@/components/PageHeader";
import SectionCard from "@/components/SectionCard";
import { getEventAttenders, getEventById } from "@/services/events";
import { Event, EventAttender } from "@/types/event";
import { formatDate } from "@/utils/dateHelpers";

export default function EventoDetallePage() {
  const params = useParams<{ id: string }>();
  const eventId = Number(params.id);

  const [event, setEvent] = React.useState<Event | null>(null);
  const [attenders, setAttenders] = React.useState<EventAttender[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const fetchEvent = async () => {
      try {
        setIsLoading(true);
        const [data, attendersData] = await Promise.all([
          getEventById(eventId),
          getEventAttenders(eventId).catch((err) => {
            console.error(err);
            return [] as EventAttender[];
          }),
        ]);
        setEvent(data);
        setAttenders(attendersData);
        setError(null);
      } catch (err) {
        setError("No se pudo cargar el evento solicitado.");
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    if (!Number.isNaN(eventId)) {
      fetchEvent();
    }
  }, [eventId]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[280px]">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error || !event) {
    return (
      <Card className="bg-danger-50 border border-danger-200">
        <CardBody className="text-danger-700">{error ?? "Evento no encontrado."}</CardBody>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={event.name}
        description="Detalle completo del evento institucional."
        breadcrumb={[{ label: "Eventos", href: "/eventos" }, { label: "Detalle" }]}
        actions={
          <>
            <Button
              as={Link}
              href="/eventos"
              variant="flat"
              radius="lg"
              startContent={<FaArrowLeft />}
            >
              Volver
            </Button>
            <Button
              as={Link}
              href={`/eventos/${event.id}/editar`}
              color="primary"
              radius="lg"
              startContent={<FaEdit />}
            >
              Editar
            </Button>
          </>
        }
      />

      <SectionCard title="Información general">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-foreground/60">Fecha y hora</p>
            <p className="font-medium">{formatDate(event.eventDateTime)}</p>
          </div>
          <div>
            <p className="text-sm text-foreground/60">Tipo de evento</p>
            <p className="font-medium">
              {event.eventType?.eventTypeName ?? `Tipo #${event.eventTypeFK}`}
            </p>
          </div>
          <div>
            <p className="text-sm text-foreground/60">Cupo máximo</p>
            <p className="font-medium">{event.maxParticipants}</p>
          </div>
          <div>
            <p className="text-sm text-foreground/60">Obligatorio</p>
            <div className="mt-1">
              <Chip
                color={event.isMandatory ? "warning" : "default"}
                variant="flat"
              >
                {event.isMandatory ? "Sí" : "No"}
              </Chip>
            </div>
          </div>
          <div className="md:col-span-2">
            <p className="text-sm text-foreground/60">Ubicación textual</p>
            <p className="font-medium">{event.location || "Sin especificar"}</p>
          </div>
        </div>

        <Divider className="my-5" />

        {event.institutionLocationFK ? (
          <div>
            <p className="text-sm text-foreground/60">Institución asociada</p>
            <p className="font-medium">
              {event.institutionLocation?.name ||
                `Institución #${event.institutionLocationFK}`}
            </p>
            {event.institutionLocation?.address && (
              <p className="text-sm text-foreground/70">
                {event.institutionLocation.address}
              </p>
            )}
          </div>
        ) : event.headquarterLocationFK ? (
          <div>
            <p className="text-sm text-foreground/60">Sede asociada</p>
            <p className="font-medium">
              {event.headquarterLocation?.name ||
                `Sede #${event.headquarterLocationFK}`}
            </p>
            {event.headquarterLocation?.address && (
              <p className="text-sm text-foreground/70">
                {event.headquarterLocation.address}
              </p>
            )}
          </div>
        ) : (
          <div>
            <p className="text-sm text-foreground/60">Ubicación institucional</p>
            <p className="font-medium">Sin ubicación institucional</p>
          </div>
        )}
      </SectionCard>

      <SectionCard
        title="Inscriptos"
        subtitle={`${attenders.length} de ${event.maxParticipants} cupos ocupados`}
      >
        {attenders.length === 0 ? (
          <p className="text-sm text-foreground/60 py-2">
            Todavía no hay nadie inscripto en este evento.
          </p>
        ) : (
          <ul className="divide-y divide-foreground/10">
            {attenders.map((attender) => (
              <li
                key={attender.userFK}
                className="flex items-center justify-between gap-4 py-3"
              >
                <div className="min-w-0">
                  <p className="font-medium truncate">
                    {attender.user
                      ? `${attender.user.name} ${attender.user.lastName}`.trim()
                      : `Usuario #${attender.userFK}`}
                  </p>
                  {attender.user?.email && (
                    <p className="text-sm text-foreground/60 truncate">
                      {attender.user.email}
                    </p>
                  )}
                </div>
                <Chip variant="flat" color="success" size="sm">
                  Inscripto
                </Chip>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>
    </div>
  );
}
