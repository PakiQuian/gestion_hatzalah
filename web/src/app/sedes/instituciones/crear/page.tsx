"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Button, Card, CardBody, Divider, Input } from "@heroui/react";
import PageHeader from "@/components/PageHeader";
import { createInstitution } from "@/services/institutions";

export default function CrearInstitucionPage() {
  const router = useRouter();
  const [name, setName] = React.useState("");
  const [address, setAddress] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const isValid =
    name.trim().length > 0 &&
    address.trim().length > 0 &&
    phone.trim().length > 0;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isValid) return;

    setSubmitting(true);
    setError(null);

    try {
      await createInstitution({
        name: name.trim(),
        address: address.trim(),
        phone: phone.trim(),
      });
      router.push("/sedes?createdInstitution=1");
    } catch (err: unknown) {
      const apiError = err as { response?: { data?: { error?: string } } };
      setError(
        apiError.response?.data?.error ??
          "Error al crear la institución. Intentá de nuevo."
      );
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Nueva institución"
        description="Registrá una nueva institución."
        breadcrumb={[
          { label: "Sedes", href: "/sedes" },
          { label: "Nueva institución" },
        ]}
      />

      {error && (
        <Card className="bg-danger-50 border border-danger-200">
          <CardBody className="text-danger-700">{error}</CardBody>
        </Card>
      )}

      <form onSubmit={onSubmit}>
        <Card className="border border-foreground/10">
          <CardBody className="space-y-4">
            <Input
              label="Nombre"
              placeholder="Ej: Hospital Italiano"
              value={name}
              onValueChange={setName}
              isRequired
              radius="lg"
            />
            <Input
              label="Dirección"
              placeholder="Ej: Av. Pueyrredón 1234, Buenos Aires"
              value={address}
              onValueChange={setAddress}
              isRequired
              radius="lg"
            />
            <Input
              label="Teléfono"
              placeholder="Ej: +54 11 4123-4567"
              value={phone}
              onValueChange={setPhone}
              isRequired
              radius="lg"
            />

            <Divider />

            <div className="flex justify-between">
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
                Crear institución
              </Button>
            </div>
          </CardBody>
        </Card>
      </form>
    </div>
  );
}
