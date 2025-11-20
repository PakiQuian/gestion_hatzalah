"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Button, Card, CardBody, Divider, Input } from "@heroui/react";
import PageHeader from "@/components/PageHeader";
import { createFullVolunteer } from "@/services/volunteers";

export default function NuevoVoluntarioPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const [name, setName] = React.useState("");
  const [lastName, setLastName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [volunteerNumber, setVolunteerNumber] = React.useState("");
  const [entryDate, setEntryDate] = React.useState<string>("");

  const isValid =
    name.trim().length > 1 &&
    lastName.trim().length > 1 &&
    /.+@.+\..+/.test(email) &&
    password.length >= 6 &&
    volunteerNumber.trim().length > 0 &&
    !!entryDate;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isValid) return;

    setSubmitting(true);
    setError(null);

    try {
      await createFullVolunteer({
        user: {
          email,
          password,
          name,
          lastName: lastName,
        },
        volunteer: {
          volunteerNumber: volunteerNumber,
          entryDate: new Date(entryDate).toISOString(),
        },
      });
      router.push("/voluntarios?created=1");
    } catch (err: unknown) {
      const apiError = err as { response?: { data?: { error?: string } } };
      setError(
        apiError.response?.data?.error ||
          "Error al crear el voluntario. Inténtalo de nuevo."
      );
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Registrar voluntario"
        description="Cargá la información básica para el alta inicial."
        breadcrumb={[
          { label: "Voluntarios", href: "/voluntarios" },
          { label: "Nuevo" },
        ]}
      />

      {error && (
        <Card className="bg-danger-50 border border-danger-200">
          <CardBody className="text-danger-700">{error}</CardBody>
        </Card>
      )}

      <form
        onSubmit={onSubmit}
        className="grid grid-cols-1 md:grid-cols-2 gap-6"
      >
        <Card className="md:col-span-2 border border-foreground/10">
          <CardBody className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Nombre"
                placeholder="María"
                value={name}
                onValueChange={setName}
                isRequired
                radius="lg"
              />
              <Input
                label="Apellido"
                placeholder="García"
                value={lastName}
                onValueChange={setLastName}
                isRequired
                radius="lg"
              />
              <Input
                type="email"
                label="Email"
                placeholder="nombre.apellido@hatzalah.org"
                value={email}
                onValueChange={setEmail}
                isRequired
                radius="lg"
              />
              <Input
                type="password"
                label="Contraseña"
                placeholder="Mínimo 6 caracteres"
                value={password}
                onValueChange={setPassword}
                isRequired
                radius="lg"
                description="Mínimo 6 caracteres"
              />
              <Input
                label="Número de voluntario"
                placeholder="HZ-001"
                value={volunteerNumber}
                onValueChange={setVolunteerNumber}
                isRequired
                radius="lg"
              />
              <Input
                type="date"
                label="Fecha de ingreso"
                placeholder="Seleccionar fecha"
                value={entryDate}
                onValueChange={setEntryDate}
                isRequired
                radius="lg"
              />
            </div>

            <Divider />

            <div className="flex items-center justify-between">
              <Button variant="light" radius="lg" onPress={() => router.back()}>
                Cancelar
              </Button>
              <Button
                color="primary"
                type="submit"
                isDisabled={!isValid}
                isLoading={submitting}
                radius="lg"
              >
                Guardar voluntario
              </Button>
            </div>
          </CardBody>
        </Card>
      </form>
    </div>
  );
}
