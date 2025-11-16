"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Chip,
  Divider,
  Spinner,
} from "@heroui/react";
import PageHeader from "@/components/PageHeader";
import { getReportById } from "@/services/reports";
import { Report } from "@/types/report";
import { formatArgentinaDateTime } from "@/utils/dateHelpers";
import { FaArrowLeft, FaFilePdf } from "react-icons/fa";

export default function ReporteDetallePage() {
  const params = useParams();
  const router = useRouter();
  const [loading, setLoading] = React.useState(true);
  const [report, setReport] = React.useState<Report | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const fetchReport = async () => {
      try {
        const id = Number(params.id);
        console.log("Fetching report with ID:", id);

        if (isNaN(id)) {
          setError("ID de reporte inválido");
          setLoading(false);
          return;
        }

        const data = await getReportById(id);
        console.log("Report data received:", data);
        setReport(data);
      } catch (err: any) {
        console.error("Error loading report:", err);
        if (err.response?.status === 404) {
          setError("Reporte no encontrado. Verifique que el ID sea correcto.");
        } else {
          setError(
            "No se pudo cargar el reporte. Inténtelo de nuevo más tarde."
          );
        }
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, [params.id]);

  const handleExportPDF = () => {
    // Implementación futura para exportar a PDF
    alert("Funcionalidad de exportación a PDF en desarrollo");
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="space-y-6">
        <PageHeader title="Error" description="No se pudo cargar el reporte" />
        <Card className="bg-danger-50 border border-danger-200">
          <CardBody className="text-danger-700">
            {error || "Reporte no encontrado"}
          </CardBody>
        </Card>
        <Button
          color="primary"
          radius="lg"
          startContent={<FaArrowLeft />}
          onPress={() => router.push("/reportes")}
        >
          Volver a reportes
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Reporte #${report.reportNumber}`}
        description={`Creado el ${formatArgentinaDateTime(report.createdAt)}`}
        actions={
          <div className="flex gap-3">
            <Button
              variant="flat"
              radius="lg"
              startContent={<FaArrowLeft />}
              onPress={() => router.push("/reportes")}
            >
              Volver
            </Button>
            <Button
              color="primary"
              radius="lg"
              startContent={<FaFilePdf />}
              onPress={handleExportPDF}
            >
              Exportar PDF
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Columna principal */}
        <div className="lg:col-span-2 space-y-6">
          {/* Información General */}
          <Card className="border border-foreground/10">
            <CardHeader className="pb-0">
              <h3 className="text-xl font-semibold">Información General</h3>
            </CardHeader>
            <CardBody className="space-y-4">
              <div>
                <p className="text-sm text-foreground/60 mb-1">
                  Impresión General
                </p>
                <p className="text-base">
                  {report.generalImpression || "No especificado"}
                </p>
              </div>
              <Divider />
              <div>
                <p className="text-sm text-foreground/60 mb-1">
                  Queja Principal
                </p>
                <p className="text-base">
                  {report.mainComplaint || "No especificado"}
                </p>
              </div>
            </CardBody>
          </Card>

          {/* Historial del Paciente */}
          <Card className="border border-foreground/10">
            <CardHeader className="pb-0">
              <h3 className="text-xl font-semibold">Historial del Paciente</h3>
            </CardHeader>
            <CardBody className="space-y-4">
              <div>
                <p className="text-sm text-foreground/60 mb-1">Alergias</p>
                <p className="text-base">{report.allergies || "Ninguna"}</p>
              </div>
              <Divider />
              <div>
                <p className="text-sm text-foreground/60 mb-1">
                  Historial Médico Previo
                </p>
                <p className="text-base">
                  {report.pastHistory || "Sin historial"}
                </p>
              </div>
              <Divider />
              <div>
                <p className="text-sm text-foreground/60 mb-1">
                  Medicamentos Actuales
                </p>
                <p className="text-base">
                  {report.currentMedications || "Ninguno"}
                </p>
              </div>
              <Divider />
              <div>
                <p className="text-sm text-foreground/60 mb-1">
                  Última Ingesta
                </p>
                <p className="text-base">
                  {report.lastIntake || "Desconocido"}
                </p>
              </div>
              <Divider />
              <div>
                <p className="text-sm text-foreground/60 mb-1">
                  Eventos Previos
                </p>
                <p className="text-base">{report.priorEvents || "Ninguno"}</p>
              </div>
            </CardBody>
          </Card>

          {/* Traslado y Atención */}
          <Card className="border border-foreground/10">
            <CardHeader className="pb-0">
              <h3 className="text-xl font-semibold">Traslado y Atención</h3>
            </CardHeader>
            <CardBody className="space-y-4">
              <div>
                <p className="text-sm text-foreground/60 mb-1">
                  ¿Se realizó traslado?
                </p>
                <Chip
                  color={report.transferMade === "Sí" ? "success" : "default"}
                  variant="flat"
                >
                  {report.transferMade || "No especificado"}
                </Chip>
              </div>
              {report.transferMade === "Sí" && (
                <>
                  <Divider />
                  <div>
                    <p className="text-sm text-foreground/60 mb-1">
                      Destino del Traslado
                    </p>
                    <p className="text-base">
                      {report.transferDestination || "No especificado"}
                    </p>
                  </div>
                </>
              )}
              <Divider />
              <div>
                <p className="text-sm text-foreground/60 mb-1">
                  Ambulancia Presente
                </p>
                <Chip
                  color={
                    report.ambulancePresent === "Sí" ? "success" : "default"
                  }
                  variant="flat"
                >
                  {report.ambulancePresent || "No especificado"}
                </Chip>
              </div>
              <Divider />
              <div>
                <p className="text-sm text-foreground/60 mb-1">
                  Rechazo de Atención
                </p>
                <Chip
                  color={report.refusalOfCare === "Sí" ? "warning" : "default"}
                  variant="flat"
                >
                  {report.refusalOfCare || "No"}
                </Chip>
              </div>
            </CardBody>
          </Card>

          {/* Observaciones Generales */}
          <Card className="border border-foreground/10">
            <CardHeader className="pb-0">
              <h3 className="text-xl font-semibold">Observaciones Generales</h3>
            </CardHeader>
            <CardBody>
              <p className="text-base whitespace-pre-wrap">
                {report.generalObservations || "Sin observaciones adicionales"}
              </p>
            </CardBody>
          </Card>
        </div>

        {/* Columna lateral */}
        <div className="space-y-6">
          {/* Información del Reporte */}
          <Card className="border border-foreground/10">
            <CardHeader className="pb-0">
              <h3 className="text-lg font-semibold">Información del Reporte</h3>
            </CardHeader>
            <CardBody className="space-y-3">
              <div>
                <p className="text-sm text-foreground/60">Número de Reporte</p>
                <Chip color="primary" variant="flat" className="mt-1">
                  {report.reportNumber}
                </Chip>
              </div>
              <Divider />
              <div>
                <p className="text-sm text-foreground/60">Fecha de Creación</p>
                <p className="text-base mt-1">
                  {formatArgentinaDateTime(report.createdAt)}
                </p>
              </div>
              <Divider />
              <div>
                <p className="text-sm text-foreground/60">
                  Última Actualización
                </p>
                <p className="text-base mt-1">
                  {formatArgentinaDateTime(report.updatedAt)}
                </p>
              </div>
            </CardBody>
          </Card>

          {/* Resumen Rápido */}
          <Card className="border border-foreground/10 bg-primary-50/50">
            <CardHeader className="pb-0">
              <h3 className="text-lg font-semibold">Resumen Rápido</h3>
            </CardHeader>
            <CardBody className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-foreground/60">Alergias</span>
                <Chip
                  size="sm"
                  color={report.allergies ? "warning" : "default"}
                  variant="flat"
                >
                  {report.allergies ? "Sí" : "No"}
                </Chip>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-foreground/60">Traslado</span>
                <Chip
                  size="sm"
                  color={report.transferMade === "Sí" ? "success" : "default"}
                  variant="flat"
                >
                  {report.transferMade || "No"}
                </Chip>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-foreground/60">Ambulancia</span>
                <Chip
                  size="sm"
                  color={
                    report.ambulancePresent === "Sí" ? "success" : "default"
                  }
                  variant="flat"
                >
                  {report.ambulancePresent || "No"}
                </Chip>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-foreground/60">
                  Rechazo de atención
                </span>
                <Chip
                  size="sm"
                  color={report.refusalOfCare === "Sí" ? "danger" : "success"}
                  variant="flat"
                >
                  {report.refusalOfCare || "No"}
                </Chip>
              </div>
            </CardBody>
          </Card>

          {/* Acciones Rápidas */}
          <Card className="border border-foreground/10">
            <CardHeader className="pb-0">
              <h3 className="text-lg font-semibold">Acciones</h3>
            </CardHeader>
            <CardBody className="space-y-2">
              <Button
                color="primary"
                variant="flat"
                radius="lg"
                fullWidth
                onPress={handleExportPDF}
                startContent={<FaFilePdf />}
              >
                Descargar PDF
              </Button>
              <Button
                variant="flat"
                radius="lg"
                fullWidth
                onPress={() => router.push("/reportes")}
                startContent={<FaArrowLeft />}
              >
                Volver a reportes
              </Button>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}
