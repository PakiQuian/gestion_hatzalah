"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
  Button,
  Card,
  CardBody,
  Divider,
  Input,
  Select,
  SelectItem,
  Chip,
  Spinner,
} from "@heroui/react";
import PageHeader from "@/components/PageHeader";
import { createEmergencyWithVolunteers } from "@/services/emergencies";
import { getVolunteers } from "@/services/volunteers";
import { fromDatetimeLocalString } from "@/utils/dateHelpers";
import { Volunteer } from "@/types/volunteer";

export default function NuevaEmergenciaPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = React.useState(false);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [volunteers, setVolunteers] = React.useState<Volunteer[]>([]);
  const [selectedVolunteers, setSelectedVolunteers] = React.useState<
    Set<number>
  >(new Set());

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

  React.useEffect(() => {
    const fetchVolunteers = async () => {
      try {
        const data = await getVolunteers();
        setVolunteers(data);
      } catch (err) {
        console.error("Error loading volunteers:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchVolunteers();
  }, []);

  const handleVolunteerToggle = (volunteerId: number) => {
    const newSelected = new Set(selectedVolunteers);
    if (newSelected.has(volunteerId)) {
      newSelected.delete(volunteerId);
    } else {
      if (newSelected.size >= 10) {
        setError("No se pueden asignar más de 10 voluntarios a una emergencia");
        return;
      }
      newSelected.add(volunteerId);
    }
    setSelectedVolunteers(newSelected);
    if (error) setError(null);
  };

  // Individual field validations
  const [touched, setTouched] = React.useState({
    patientName: false,
    patientLastName: false,
    patientAge: false,
    patientDNI: false,
    patientSex: false,
    patientPhone: false,
    address: false,
    callReason: false,
    dateTime: false,
  });

  const validations = {
    patientName: patientName.trim().length > 1,
    patientLastName: patientLastName.trim().length > 1,
    patientAge: patientAge.trim().length > 0 && parseInt(patientAge) > 0,
    patientDNI: patientDNI.trim().length > 0,
    patientSex: patientSex.trim().length > 0,
    patientPhone: patientPhone.trim().length > 0,
    address: address.trim().length > 3,
    callReason: callReason.trim().length > 3,
    dateTime: !!dateTime,
  };

  const isValid = Object.values(validations).every((v) => v);

  const getErrorMessage = (field: keyof typeof validations) => {
    if (!touched[field]) return undefined;
    switch (field) {
      case "patientName":
        return !validations.patientName
          ? "El nombre debe tener al menos 2 caracteres"
          : undefined;
      case "patientLastName":
        return !validations.patientLastName
          ? "El apellido debe tener al menos 2 caracteres"
          : undefined;
      case "patientAge":
        return !validations.patientAge
          ? "La edad debe ser mayor a 0"
          : undefined;
      case "patientDNI":
        return !validations.patientDNI ? "El DNI es requerido" : undefined;
      case "patientSex":
        return !validations.patientSex ? "Debe seleccionar el sexo" : undefined;
      case "patientPhone":
        return !validations.patientPhone
          ? "El teléfono es requerido"
          : undefined;
      case "address":
        return !validations.address
          ? "La dirección debe tener al menos 4 caracteres"
          : undefined;
      case "callReason":
        return !validations.callReason
          ? "El motivo debe tener al menos 4 caracteres"
          : undefined;
      case "dateTime":
        return !validations.dateTime
          ? "La fecha y hora son requeridas"
          : undefined;
    }
  };

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();

    // Mark all fields as touched to show validation errors
    if (!isValid) {
      setTouched({
        patientName: true,
        patientLastName: true,
        patientAge: true,
        patientDNI: true,
        patientSex: true,
        patientPhone: true,
        address: true,
        callReason: true,
        dateTime: true,
      });

      // Show error message with specific invalid fields
      const invalidFields = Object.entries(validations)
        .filter(([, isValid]) => !isValid)
        .map(([field]) => {
          const fieldNames: Record<string, string> = {
            patientName: "Nombre",
            patientLastName: "Apellido",
            patientAge: "Edad",
            patientDNI: "DNI",
            patientSex: "Sexo",
            patientPhone: "Teléfono",
            address: "Dirección",
            callReason: "Motivo de llamada",
            dateTime: "Fecha y hora",
          };
          return fieldNames[field];
        });

      setError(
        `Por favor completa los siguientes campos correctamente: ${invalidFields.join(
          ", "
        )}`
      );
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      await createEmergencyWithVolunteers({
        emergency: {
          patientName,
          patientLastName,
          patientAge: parseInt(patientAge),
          patientDNI,
          patientSex,
          patientPhone,
          address,
          callReason,
          dateTime: fromDatetimeLocalString(dateTime),
        },
        volunteerIds: Array.from(selectedVolunteers),
      });
      router.push("/emergencias?created=1");
    } catch (err: unknown) {
      const apiError = err as { response?: { data?: { error?: string } } };
      setError(
        apiError.response?.data?.error ||
          "Error al crear la emergencia. Inténtalo de nuevo."
      );
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Spinner size="lg" />
      </div>
    );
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

      <form onSubmit={onSubmit} className="grid grid-cols-1 gap-6">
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
                onBlur={() =>
                  setTouched((prev) => ({ ...prev, patientName: true }))
                }
                isInvalid={touched.patientName && !validations.patientName}
                errorMessage={getErrorMessage("patientName")}
                isRequired
                radius="lg"
              />
              <Input
                label="Apellido"
                placeholder="Pérez"
                value={patientLastName}
                onValueChange={setPatientLastName}
                onBlur={() =>
                  setTouched((prev) => ({ ...prev, patientLastName: true }))
                }
                isInvalid={
                  touched.patientLastName && !validations.patientLastName
                }
                errorMessage={getErrorMessage("patientLastName")}
                isRequired
                radius="lg"
              />
              <Input
                type="number"
                label="Edad"
                placeholder="25"
                value={patientAge}
                onValueChange={setPatientAge}
                onBlur={() =>
                  setTouched((prev) => ({ ...prev, patientAge: true }))
                }
                isInvalid={touched.patientAge && !validations.patientAge}
                errorMessage={getErrorMessage("patientAge")}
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
                onBlur={() =>
                  setTouched((prev) => ({ ...prev, patientDNI: true }))
                }
                isInvalid={touched.patientDNI && !validations.patientDNI}
                errorMessage={getErrorMessage("patientDNI")}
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
                  setTouched((prev) => ({ ...prev, patientSex: true }));
                }}
                isInvalid={touched.patientSex && !validations.patientSex}
                errorMessage={getErrorMessage("patientSex")}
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
                placeholder="1234567890"
                value={patientPhone}
                onValueChange={setPatientPhone}
                onBlur={() =>
                  setTouched((prev) => ({ ...prev, patientPhone: true }))
                }
                isInvalid={touched.patientPhone && !validations.patientPhone}
                errorMessage={getErrorMessage("patientPhone")}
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
                onBlur={() =>
                  setTouched((prev) => ({ ...prev, address: true }))
                }
                isInvalid={touched.address && !validations.address}
                errorMessage={getErrorMessage("address")}
                isRequired
                radius="lg"
                className="md:col-span-2"
              />
              <Input
                label="Motivo de llamada"
                placeholder="Descripción breve del motivo"
                value={callReason}
                onValueChange={setCallReason}
                onBlur={() =>
                  setTouched((prev) => ({ ...prev, callReason: true }))
                }
                isInvalid={touched.callReason && !validations.callReason}
                errorMessage={getErrorMessage("callReason")}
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
                onBlur={() =>
                  setTouched((prev) => ({ ...prev, dateTime: true }))
                }
                isInvalid={touched.dateTime && !validations.dateTime}
                errorMessage={getErrorMessage("dateTime")}
                isRequired
                radius="lg"
              />
            </div>

            <Divider />

            {!isValid && (
              <Card className="bg-warning-50 border border-warning-200">
                <CardBody className="py-3">
                  <p className="text-sm text-warning-700 font-medium">
                    ⚠️ Completa los siguientes campos para habilitar el botón de
                    crear:
                  </p>
                  <ul className="mt-2 text-sm text-warning-600 list-disc list-inside">
                    {!validations.patientName && (
                      <li>Nombre del paciente (mínimo 2 caracteres)</li>
                    )}
                    {!validations.patientLastName && (
                      <li>Apellido del paciente (mínimo 2 caracteres)</li>
                    )}
                    {!validations.patientAge && (
                      <li>Edad del paciente (mayor a 0)</li>
                    )}
                    {!validations.patientDNI && <li>DNI del paciente</li>}
                    {!validations.patientSex && <li>Sexo del paciente</li>}
                    {!validations.patientPhone && (
                      <li>Teléfono del paciente</li>
                    )}
                    {!validations.address && (
                      <li>Dirección (mínimo 4 caracteres)</li>
                    )}
                    {!validations.callReason && (
                      <li>Motivo de llamada (mínimo 4 caracteres)</li>
                    )}
                    {!validations.dateTime && <li>Fecha y hora</li>}
                  </ul>
                </CardBody>
              </Card>
            )}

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

        {/* Asignar Voluntarios */}
        <Card className="border border-foreground/10">
          <CardBody className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Asignar Voluntarios</h3>
              <Chip
                color={selectedVolunteers.size >= 10 ? "danger" : "primary"}
                variant="flat"
              >
                {selectedVolunteers.size}/10 seleccionados
              </Chip>
            </div>
            <p className="text-sm text-foreground/60">
              Selecciona los voluntarios que atenderán esta emergencia (máximo
              10)
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {volunteers.map((volunteer) => {
                const isSelected = selectedVolunteers.has(volunteer.id);
                const userName = volunteer.user
                  ? `${volunteer.user.lastName}, ${volunteer.user.name}`
                  : "Usuario desconocido";
                return (
                  <Card
                    key={volunteer.id}
                    isPressable
                    onPress={() => handleVolunteerToggle(volunteer.id)}
                    className={`border-2 transition-colors ${
                      isSelected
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
                        {isSelected && (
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
          </CardBody>
        </Card>
      </form>
    </div>
  );
}
