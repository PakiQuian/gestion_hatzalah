"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardBody, Spinner } from "@heroui/react";
import PageHeader from "@/components/PageHeader";
import EventForm from "@/components/events/EventForm";
import { getEventById, updateEvent } from "@/services/events";
import { CreateEventRequest, Event } from "@/types/event";

export default function EditEventPage() {
  const params = useParams<{ id: string }>();
  const eventId = Number(params.id);
  const router = useRouter();

  const [event, setEvent] = React.useState<Event | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const fetchEvent = async () => {
      try {
        setIsLoading(true);
        const data = await getEventById(eventId);
        setEvent(data);
        setError(null);
      } catch (err) {
        setError("No se pudo cargar el evento para editar.");
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    if (!Number.isNaN(eventId)) {
      fetchEvent();
    }
  }, [eventId]);

  const handleSubmit = async (payload: CreateEventRequest) => {
    try {
      setSubmitting(true);
      setError(null);
      await updateEvent(eventId, payload);
      router.push("/eventos?updated=1");
    } catch (err: unknown) {
      const apiError = err as { response?: { data?: { error?: string } } };
      setError(
        apiError.response?.data?.error ||
          "No se pudo actualizar el evento. Intentalo nuevamente."
      );
      setSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[280px]">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error && !event) {
    return (
      <Card className="bg-danger-50 border border-danger-200">
        <CardBody className="text-danger-700">{error}</CardBody>
      </Card>
    );
  }

  if (!event) {
    return (
      <Card className="bg-warning-50 border border-warning-200">
        <CardBody className="text-warning-700">Evento no encontrado.</CardBody>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Editar evento"
        description="Actualizá los datos del evento institucional."
        breadcrumb={[
          { label: "Eventos", href: "/eventos" },
          { label: event.name, href: `/eventos/${event.id}` },
          { label: "Editar" },
        ]}
      />

      {error && (
        <Card className="bg-danger-50 border border-danger-200">
          <CardBody className="text-danger-700">{error}</CardBody>
        </Card>
      )}

      <EventForm
        initialEvent={event}
        submitLabel="Guardar cambios"
        submitting={submitting}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
