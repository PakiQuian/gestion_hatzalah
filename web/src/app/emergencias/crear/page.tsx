"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Button, Card, CardBody, Divider, Input, Select, SelectItem } from "@heroui/react";
import PageHeader from "@/components/PageHeader";
import { createEmergency } from "@/services/emergencies";

export default function NuevaEmergenciaPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // Datos del paciente
  const [patientName, setPatientName] = React.useState("");
  const [patientLastName, setPatientLastName] = React.useState("");
  const [patientAge, setPatientAge] = React.useState("");
  const [patientDNI, setPatientDNI] = React.useState("");
  const [patientSex, setPatientSex] = React.useState("");
  const [patientPhone, setPatientPhone] = React.useState("");

  // Datos de la emergencia
  const [address, setAddress] = React.useState("");
  const [callReason, setCallReason] = React.useState("");
  const [dateTime, setDateTime] = React.useState<string>("");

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
    !!dateTime;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isValid) return;

    setSubmitting(true);
    setError(null);

    try {
      await createEmergency({
        patientName,
        patientLastName,
        patientAge: parseInt(patientAge),
        patientDNI,
        patientSex,
        patientPhone,
        address,
        callReason,
        dateTime: new Date(dateTime).toISOString(),
      });
      router.push("/emergencias?created=1");
    } catch (err: any) {
      setError(
        err.response?.data?.error ||
          "Error al crear la emergencia. Inténtalo de nuevo."
      );
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Nueva emergencia"
        description="Registrar una nueva emergencia con los datos del paciente."
        breadcrumb={[
          { label: "Emergencias", href: "/emergencias" },
          { label: "Nueva" },
        ]}
      />

      {error && (
        <Card className="bg-danger-50 border border-danger-200">
          <CardBody className="text-danger-700">{error}</CardBody>
        </Card>
      )}

      <form
        onSubmit={onSubmit}
        className="grid grid-cols-1 gap-6"
      >
        {/* Datos del Paciente */}
        <Card className="border border-foreground/10">
          <CardBody className="space-y-6">
            <h3 className="text-lg font-semibold">Datos del Paciente</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Nombre"
                placeholder="Juan"
                value={patientName}
                onValueChange={setPatientName}
                isRequired
                radius="lg"
              />
              <Input
                label="Apellido"
                placeholder="Pérez"
                value={patientLastName}
                onValueChange={setPatientLastName}
                isRequired
                radius="lg"
              />
              <Input
                type="number"
                label="Edad"
                placeholder="25"
                value={patientAge}
                onValueChange={setPatientAge}
                isRequired
                radius="lg"
                min="0"
                max="120"
              />
              <Input
                label="DNI"
                placeholder="12345678"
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
                <SelectItem key="Masculino">
                  Masculino
                </SelectItem>
                <SelectItem key="Femenino">
                  Femenino
                </SelectItem>
                <SelectItem key="Otro">
                  Otro
                </SelectItem>
              </Select>
              <Input
                type="tel"
                label="Teléfono"
                placeholder="1234567890"
                value={patientPhone}
                onValueChange={setPatientPhone}
                isRequired
                radius="lg"
              />
            </div>
          </CardBody>
        </Card>

        {/* Datos de la Emergencia */}
        <Card className="border border-foreground/10">
          <CardBody className="space-y-6">
            <h3 className="text-lg font-semibold">Datos de la Emergencia</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Dirección"
                placeholder="Av. Corrientes 1234, CABA"
                value={address}
                onValueChange={setAddress}
                isRequired
                radius="lg"
                className="md:col-span-2"
              />
              <Input
                label="Motivo de llamada"
                placeholder="Descripción breve del motivo"
                value={callReason}
                onValueChange={setCallReason}
                isRequired
                radius="lg"
                className="md:col-span-2"
              />
              <Input
                type="datetime-local"
                label="Fecha y hora"
                placeholder="Seleccionar fecha y hora"
                value={dateTime}
                onValueChange={setDateTime}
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
                Crear emergencia
              </Button>
            </div>
          </CardBody>
        </Card>
      </form>
    </div>
  );
}
