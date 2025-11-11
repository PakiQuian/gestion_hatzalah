"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import SectionCard from "@/components/SectionCard";
import { Button, Input, Chip, Spinner, Divider } from "@heroui/react";
import { getEmergencyById, updateEmergency } from "@/services/emergencies";
import { Emergency } from "@/types/emergency";

export default function EmergenciaDetallePage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [loading, setLoading] = React.useState(true);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [emergency, setEmergency] = React.useState<Emergency | null>(null);

  // Campos editables
  const [address, setAddress] = React.useState("");
  const [callReason, setCallReason] = React.useState("");
  const [arrivalDateTime, setArrivalDateTime] = React.useState<string>("");
  const [endServiceDateTime, setEndServiceDateTime] = React.useState<string>("");

  React.useEffect(() => {
    const fetchEmergency = async () => {
      try {
        const data = await getEmergencyById(parseInt(id));
        setEmergency(data);
        setAddress(data.address);
        setCallReason(data.callReason);
        
        // Convertir las fechas ISO a formato datetime-local
        if (data.arrivalDateTime) {
          const arrivalDate = new Date(data.arrivalDateTime);
          setArrivalDateTime(
            arrivalDate.toISOString().slice(0, 16)
          );
        }
        if (data.endServiceDateTime) {
          const endDate = new Date(data.endServiceDateTime);
          setEndServiceDateTime(
            endDate.toISOString().slice(0, 16)
          );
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

  const getEmergencyStatus = (emergency: Emergency) => {
    if (emergency.endServiceDateTime) return "finished";
    if (emergency.arrivalDateTime) return "inProgress";
    return "pending";
  };

  const getStatusChip = (status: string) => {
    switch (status) {
      case "pending":
        return <Chip color="warning" variant="flat">Pendiente</Chip>;
      case "inProgress":
        return <Chip color="primary" variant="flat">En curso</Chip>;
      case "finished":
        return <Chip color="success" variant="flat">Finalizada</Chip>;
      default:
        return <Chip variant="flat">Desconocido</Chip>;
    }
  };

  const onSave = async () => {
    if (!emergency) return;

    setSubmitting(true);
    setError(null);

    try {
      const updateData: any = {
        address,
        callReason,
      };

      // Solo enviar las fechas si tienen valor
      if (arrivalDateTime) {
        updateData.arrivalDateTime = new Date(arrivalDateTime).toISOString();
      }
      if (endServiceDateTime) {
        updateData.endServiceDateTime = new Date(endServiceDateTime).toISOString();
      }

      await updateEmergency(emergency.id, updateData);
      router.push("/emergencias?updated=1");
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
        description={`${emergency.patientLastName}, ${emergency.patientName}`}
        breadcrumb={[
          { label: "Emergencias", href: "/emergencias" },
          { label: "Detalle" },
        ]}
        actions={getStatusChip(getEmergencyStatus(emergency))}
      />

      {error && (
        <div className="bg-danger-50 border border-danger-200 rounded-lg p-4 text-danger-700">
          {error}
        </div>
      )}

      <SectionCard title="Información del Paciente">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Nombre"
            value={emergency.patientName}
            isReadOnly
            radius="lg"
            variant="bordered"
          />
          <Input
            label="Apellido"
            value={emergency.patientLastName}
            isReadOnly
            radius="lg"
            variant="bordered"
          />
          <Input
            label="Edad"
            value={emergency.patientAge.toString()}
            isReadOnly
            radius="lg"
            variant="bordered"
          />
          <Input
            label="DNI"
            value={emergency.patientDNI}
            isReadOnly
            radius="lg"
            variant="bordered"
          />
          <Input
            label="Sexo"
            value={emergency.patientSex}
            isReadOnly
            radius="lg"
            variant="bordered"
          />
          <Input
            label="Teléfono"
            value={emergency.patientPhone}
            isReadOnly
            radius="lg"
            variant="bordered"
          />
        </div>
      </SectionCard>

      <SectionCard title="Detalles de la Emergencia">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Dirección"
            value={address}
            onValueChange={setAddress}
            radius="lg"
            className="md:col-span-2"
          />
          <Input
            label="Motivo de llamada"
            value={callReason}
            onValueChange={setCallReason}
            radius="lg"
            className="md:col-span-2"
          />
          <Input
            label="Fecha y hora de llamada"
            value={new Date(emergency.dateTime).toLocaleString('es-AR')}
            isReadOnly
            radius="lg"
            variant="bordered"
          />
          <Input
            type="datetime-local"
            label="Fecha y hora de llegada"
            placeholder="Aún no registrada"
            value={arrivalDateTime}
            onValueChange={setArrivalDateTime}
            radius="lg"
          />
          <Input
            type="datetime-local"
            label="Fecha y hora de finalización"
            placeholder="Aún no finalizada"
            value={endServiceDateTime}
            onValueChange={setEndServiceDateTime}
            radius="lg"
          />
        </div>

        <Divider className="my-6" />

        <div className="flex justify-between items-center">
          <Button 
            variant="light" 
            radius="lg" 
            onPress={() => router.push("/emergencias")}
          >
            Volver
          </Button>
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

      <SectionCard title="Información Adicional">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {emergency.reportFK && (
            <div className="space-y-2">
              <p className="text-sm text-foreground/60">ID de Reporte</p>
              <p className="font-medium">#{emergency.reportFK}</p>
            </div>
          )}
          <div className="space-y-2">
            <p className="text-sm text-foreground/60">Fecha de creación</p>
            <p className="font-medium">
              {new Date(emergency.createdAt).toLocaleString('es-AR')}
            </p>
          </div>
          <div className="space-y-2">
            <p className="text-sm text-foreground/60">Última actualización</p>
            <p className="font-medium">
              {new Date(emergency.updatedAt).toLocaleString('es-AR')}
            </p>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
