"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import SectionCard from "@/components/SectionCard";
import { Button, Input, Chip, Spinner } from "@heroui/react";
import { getVolunteerById, updateVolunteer } from "@/services/volunteers";
import { updateUser } from "@/services/users";
import { Volunteer } from "@/types/volunteer";
import {
  VOLUNTEER_STATUS_LABELS,
  VOLUNTEER_STATUS_COLORS,
  type VolunteerStatus,
} from "@/constants/labels";

export default function VoluntarioDetallePage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [loading, setLoading] = React.useState(true);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [volunteer, setVolunteer] = React.useState<Volunteer | null>(null);

  const [name, setName] = React.useState("");
  const [lastName, setLastName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [volunteerNumber, setVolunteerNumber] = React.useState("");
  const [entryDate, setEntryDate] = React.useState<string>("");

  React.useEffect(() => {
    const fetchVolunteer = async () => {
      try {
        const data = await getVolunteerById(parseInt(id));
        setVolunteer(data);
        setName(data.user?.name || "");
        setLastName(data.user?.lastName || "");
        setEmail(data.user?.email || "");
        setVolunteerNumber(data.volunteerNumber);
        // Convertir la fecha ISO a formato YYYY-MM-DD para el input
        setEntryDate(data.entryDate.split("T")[0]);
      } catch (err: unknown) {
        setError("Error al cargar el voluntario");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchVolunteer();
  }, [id]);

  const onSave = async () => {
    if (!volunteer) return;

    setSubmitting(true);
    setError(null);

    try {
      // Actualizar usuario
      await updateUser(volunteer.userFK, {
        name,
        lastName,
        email,
      });

      // Actualizar voluntario con la fecha en formato ISO
      await updateVolunteer(volunteer.id, {
        volunteerNumber,
        entryDate: new Date(entryDate).toISOString(),
      });

      router.push("/voluntarios?updated=1");
    } catch (err: unknown) {
      const apiError = err as { response?: { data?: { error?: string } } };
      setError(
        apiError.response?.data?.error ||
          "Error al actualizar el voluntario. Inténtalo de nuevo."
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

  if (error && !volunteer) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Error"
          description="No se pudo cargar el voluntario"
          breadcrumb={[
            { label: "Voluntarios", href: "/voluntarios" },
            { label: "Detalle" },
          ]}
        />
        <div className="text-center text-danger">{error}</div>
      </div>
    );
  }

  if (!volunteer) {
    return null;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${volunteer.user?.lastName}, ${volunteer.user?.name}`}
        description={`N.º ${volunteer.volunteerNumber}`}
        breadcrumb={[
          { label: "Voluntarios", href: "/voluntarios" },
          { label: "Detalle" },
        ]}
        actions={
          (() => {
            const key = (volunteer.status ?? "active") as VolunteerStatus;
            return (
              <Chip
                color={VOLUNTEER_STATUS_COLORS[key] ?? "default"}
                variant="flat"
              >
                {VOLUNTEER_STATUS_LABELS[key] ?? volunteer.status}
              </Chip>
            );
          })()
        }
      />

      {error && (
        <div className="bg-danger-50 border border-danger-200 rounded-lg p-4 text-danger-700">
          {error}
        </div>
      )}

      <SectionCard title="Información básica">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Nombre"
            value={name}
            onValueChange={setName}
            radius="lg"
          />
          <Input
            label="Apellido"
            value={lastName}
            onValueChange={setLastName}
            radius="lg"
          />
          <Input
            label="Email"
            type="email"
            value={email}
            onValueChange={setEmail}
            radius="lg"
          />
          <Input
            label="Número de voluntario"
            value={volunteerNumber}
            onValueChange={setVolunteerNumber}
            radius="lg"
          />
          <Input
            type="date"
            label="Fecha de ingreso"
            placeholder="Seleccionar fecha"
            value={entryDate}
            onValueChange={setEntryDate}
            radius="lg"
          />
        </div>
        <div className="flex justify-end pt-4">
          <Button
            color="primary"
            radius="lg"
            onPress={onSave}
            isLoading={submitting}
            isDisabled={submitting}
          >
            Guardar cambios
          </Button>
        </div>
      </SectionCard>
    </div>
  );
}
