"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Card, CardBody } from "@heroui/react";
import PageHeader from "@/components/PageHeader";
import EventForm from "@/components/events/EventForm";
import { createEvent } from "@/services/events";
import { CreateEventRequest } from "@/types/event";

export default function CreateEventPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleSubmit = async (payload: CreateEventRequest) => {
    try {
      setSubmitting(true);
      setError(null);
      await createEvent(payload);
      router.push("/eventos?created=1");
    } catch (err: unknown) {
      const apiError = err as { response?: { data?: { error?: string } } };
      setError(
        apiError.response?.data?.error ||
          "No se pudo crear el evento. Intentalo nuevamente."
      );
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Nuevo evento"
        description="Creá un evento institucional con cupo y configuración de ubicación opcional."
        breadcrumb={[{ label: "Eventos", href: "/eventos" }, { label: "Nuevo" }]}
      />

      {error && (
        <Card className="bg-danger-50 border border-danger-200">
          <CardBody className="text-danger-700">{error}</CardBody>
        </Card>
      )}

      <EventForm
        submitLabel="Crear evento"
        submitting={submitting}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
