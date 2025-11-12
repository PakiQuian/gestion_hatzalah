"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import SectionCard from "@/components/SectionCard";
import {
  Button,
  Input,
  Spinner,
  Divider,
  Select,
  SelectItem,
} from "@heroui/react";
import { getEmergencyById, updateEmergency } from "@/services/emergencies";
import { Emergency } from "@/types/emergency";
import {
  toDatetimeLocalString,
  fromDatetimeLocalString,
  formatArgentinaDateTime,
} from "@/utils/dateHelpers";

export default function EditarEmergenciaPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [loading, setLoading] = React.useState(true);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [emergency, setEmergency] = React.useState<Emergency | null>(null);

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

        // Convertir las fechas ISO a formato datetime-local
        if (data.arrivalDateTime) {
          setArrivalDateTime(toDatetimeLocalString(data.arrivalDateTime));
        }
        if (data.endServiceDateTime) {
          setEndServiceDateTime(toDatetimeLocalString(data.endServiceDateTime));
        }
      } catch (err: any) {
        setError("Error al cargar la emergencia");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchEmergency();
  }, [id]);

  const isValid =
    patientName.trim().length > 1 &&
    patientLastName.trim().length > 1 &&
    patientAge.trim().length > 0 &&
    parseInt(patientAge) > 0 &&
    patientDNI.trim().length > 0 &&
    patientSex.trim().length > 0 &&
    patientPhone.trim().length > 0 &&
    address.trim().length > 3 &&
    callReason.trim().length > 3;

  const onSave = async () => {
    if (!emergency || !isValid) return;

    setSubmitting(true);
    setError(null);

    try {
      const updateData: any = {
        address,
        callReason,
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
      router.push(`/emergencias/${emergency.id}?updated=1`);
    } catch (err: any) {
      setError(
        err.response?.data?.error ||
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

          <Divider className="my-6" />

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
