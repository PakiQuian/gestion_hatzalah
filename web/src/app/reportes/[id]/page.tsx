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
import { apiClient } from "@/config/apiClient";
import {
  getConsumptionLogsByReport,
  getReportById,
} from "@/services/reports";
import { ConsumptionLog } from "@/types/consumptionLog";
import { Report } from "@/types/report";
import { formatArgentinaDateTime } from "@/utils/dateHelpers";
import { exportReportToPDF } from "@/utils/pdfExport";
import { FaArrowLeft, FaExclamationTriangle, FaFilePdf } from "react-icons/fa";

export default function ReporteDetallePage() {
  const params = useParams();
  const router = useRouter();
  const [loading, setLoading] = React.useState(true);
  const [report, setReport] = React.useState<Report | null>(null);
  const [consumptionLogs, setConsumptionLogs] = React.useState<
    ConsumptionLog[]
  >([]);
  const [error, setError] = React.useState<string | null>(null);
  const [signatureObjectUrl, setSignatureObjectUrl] = React.useState<
    string | null
  >(null);
  const signatureUrlRef = React.useRef<string | null>(null);

  // Helper function to convert "0"/"1" to "No"/"Sí"
  const formatBooleanField = (value: string): string => {
    if (value === "1") return "Sí";
    if (value === "0") return "No";
    return value || "No especificado";
  };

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
        const logs = await getConsumptionLogsByReport(id);
        setConsumptionLogs(logs);
      } catch (err: unknown) {
        console.error("Error loading report:", err);
        const apiError = err as { response?: { status?: number } };
        if (apiError.response?.status === 404) {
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

  React.useEffect(() => {
    const prev = signatureUrlRef.current;
    if (prev) {
      URL.revokeObjectURL(prev);
      signatureUrlRef.current = null;
    }
    setSignatureObjectUrl(null);

    if (!report?.id || !report.signatureImagePath) {
      return;
    }

    let cancelled = false;
    void (async () => {
      try {
        const res = await apiClient.get<Blob>(
          `/reports/${report.id}/signature`,
          { responseType: "blob" },
        );
        if (cancelled) return;
        const u = URL.createObjectURL(res.data);
        signatureUrlRef.current = u;
        setSignatureObjectUrl(u);
      } catch {
        if (!cancelled) setSignatureObjectUrl(null);
      }
    })();

    return () => {
      cancelled = true;
      const u = signatureUrlRef.current;
      if (u) {
        URL.revokeObjectURL(u);
        signatureUrlRef.current = null;
      }
    };
  }, [report?.id, report?.signatureImagePath]);

  const handleExportPDF = () => {
    if (report) {
      void exportReportToPDF(report, consumptionLogs);
    }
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

      {report.insumosCompletionStatus !== "completed" && (
        <Card className="bg-warning-50 border border-warning-300">
          <CardBody className="flex flex-row items-center gap-3 text-warning-800">
            <FaExclamationTriangle className="shrink-0 text-warning-600" size={18} />
            <span className="text-sm font-medium">
              Los insumos utilizados en esta atención aún no fueron registrados.
            </span>
          </CardBody>
        </Card>
      )}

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
                  color={report.transferMade === "1" ? "success" : "default"}
                  variant="flat"
                >
                  {formatBooleanField(report.transferMade)}
                </Chip>
              </div>
              {report.transferMade === "1" && (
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
                    report.ambulancePresent === "1" ? "success" : "default"
                  }
                  variant="flat"
                >
                  {formatBooleanField(report.ambulancePresent)}
                </Chip>
              </div>
              <Divider />
              <div>
                <p className="text-sm text-foreground/60 mb-1">
                  Rechazo de Atención
                </p>
                <Chip
                  color={report.refusalOfCare === "1" ? "warning" : "default"}
                  variant="flat"
                >
                  {formatBooleanField(report.refusalOfCare)}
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

          {signatureObjectUrl && (
            <Card className="border border-foreground/10">
              <CardHeader className="pb-0">
                <h3 className="text-xl font-semibold">Firma de validación</h3>
              </CardHeader>
              <CardBody>
                {/* Blob URL from authenticated API; next/image is not applicable. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={signatureObjectUrl}
                  alt="Firma del paciente o familiar"
                  className="max-h-64 w-auto rounded-md border border-foreground/10 bg-white object-contain"
                />
              </CardBody>
            </Card>
          )}

          {/* Signos Vitales */}
          {report.vitalSigns && report.vitalSigns.length > 0 && (
            <Card className="border border-foreground/10">
              <CardHeader className="pb-0">
                <h3 className="text-xl font-semibold">Signos Vitales</h3>
              </CardHeader>
              <CardBody>
                {report.vitalSigns.map((vs, index) => (
                  <div key={vs.id}>
                    {index > 0 && <Divider className="my-4" />}
                    <div className="space-y-2">
                      <p className="text-sm font-semibold text-foreground/80">
                        Registro #{index + 1} -{" "}
                        {new Date(vs.recordTime).toLocaleString("es-AR")}
                      </p>
                      <div className="grid grid-cols-2 gap-3">
                        {vs.pulse && (
                          <div>
                            <p className="text-xs text-foreground/60">Pulso</p>
                            <p className="text-sm">{vs.pulse} lpm</p>
                          </div>
                        )}
                        {vs.ventilation && (
                          <div>
                            <p className="text-xs text-foreground/60">
                              Ventilación
                            </p>
                            <p className="text-sm">{vs.ventilation} rpm</p>
                          </div>
                        )}
                        <div>
                          <p className="text-xs text-foreground/60">
                            Escala AVPU
                          </p>
                          <p className="text-sm">{vs.avpuScale}</p>
                        </div>
                        {vs.glucose && (
                          <div>
                            <p className="text-xs text-foreground/60">
                              Glucosa
                            </p>
                            <p className="text-sm">{vs.glucose} mg/dL</p>
                          </div>
                        )}
                        {vs.temperature && (
                          <div>
                            <p className="text-xs text-foreground/60">
                              Temperatura
                            </p>
                            <p className="text-sm">{vs.temperature}°C</p>
                          </div>
                        )}
                        <div>
                          <p className="text-xs text-foreground/60">
                            Condición de Piel
                          </p>
                          <p className="text-sm">{vs.skinCondition}</p>
                        </div>
                        <div>
                          <p className="text-xs text-foreground/60">
                            Condición de Pupilas
                          </p>
                          <p className="text-sm">{vs.pupilsCondition}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </CardBody>
            </Card>
          )}

          {/* Lesiones */}
          {report.injuries && report.injuries.length > 0 && (
            <Card className="border border-foreground/10">
              <CardHeader className="pb-0">
                <h3 className="text-xl font-semibold">Lesiones</h3>
              </CardHeader>
              <CardBody>
                {report.injuries.map((injury, index) => (
                  <div key={injury.id}>
                    {index > 0 && <Divider className="my-4" />}
                    <div className="space-y-2">
                      <div className="flex gap-2">
                        <Chip color="danger" variant="flat" size="sm">
                          {injury.injuryType}
                        </Chip>
                        <Chip color="warning" variant="flat" size="sm">
                          {injury.location}
                        </Chip>
                      </div>
                      <p className="text-sm">{injury.description}</p>
                    </div>
                  </div>
                ))}
              </CardBody>
            </Card>
          )}

          {/* Tratamientos Aplicados */}
          {report.appliedTreatments && report.appliedTreatments.length > 0 && (
            <Card className="border border-foreground/10">
              <CardHeader className="pb-0">
                <h3 className="text-xl font-semibold">
                  Tratamientos Aplicados
                </h3>
              </CardHeader>
              <CardBody>
                {report.appliedTreatments.map((treatment, index) => (
                  <div key={treatment.id}>
                    {index > 0 && <Divider className="my-4" />}
                    <div className="space-y-2">
                      <Chip color="success" variant="flat" size="sm">
                        {treatment.treatmentType}
                      </Chip>
                      <p className="text-sm">{treatment.details}</p>
                    </div>
                  </div>
                ))}
              </CardBody>
            </Card>
          )}

          {/* Escala de Glasgow */}
          {report.glasgowComaScales && report.glasgowComaScales.length > 0 && (
            <Card className="border border-foreground/10">
              <CardHeader className="pb-0">
                <h3 className="text-xl font-semibold">
                  Escala de Coma de Glasgow
                </h3>
              </CardHeader>
              <CardBody>
                {report.glasgowComaScales.map((gcs, index) => (
                  <div key={gcs.id}>
                    {index > 0 && <Divider className="my-4" />}
                    <div className="space-y-2">
                      <p className="text-sm font-semibold text-foreground/80">
                        Registro #{index + 1} -{" "}
                        {new Date(gcs.recordTime).toLocaleString("es-AR")}
                      </p>
                      <div className="grid grid-cols-2 gap-3">
                        {gcs.eyes && (
                          <div>
                            <p className="text-xs text-foreground/60">Ojos</p>
                            <p className="text-sm">{gcs.eyes}</p>
                          </div>
                        )}
                        {gcs.verbal && (
                          <div>
                            <p className="text-xs text-foreground/60">Verbal</p>
                            <p className="text-sm">{gcs.verbal}</p>
                          </div>
                        )}
                        {gcs.motor && (
                          <div>
                            <p className="text-xs text-foreground/60">Motor</p>
                            <p className="text-sm">{gcs.motor}</p>
                          </div>
                        )}
                        {gcs.totalScore && (
                          <div>
                            <p className="text-xs text-foreground/60">
                              Puntaje Total
                            </p>
                            <Chip
                              color={
                                gcs.totalScore >= 13
                                  ? "success"
                                  : gcs.totalScore >= 9
                                  ? "warning"
                                  : "danger"
                              }
                              variant="flat"
                              size="sm"
                            >
                              {gcs.totalScore} / 15
                            </Chip>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </CardBody>
            </Card>
          )}

          {/* Puntaje APGAR */}
          {report.apgarScores && report.apgarScores.length > 0 && (
            <Card className="border border-foreground/10">
              <CardHeader className="pb-0">
                <h3 className="text-xl font-semibold">Puntaje APGAR</h3>
              </CardHeader>
              <CardBody>
                {report.apgarScores.map((apgar, index) => (
                  <div key={apgar.id}>
                    {index > 0 && <Divider className="my-4" />}
                    <div className="space-y-2">
                      {apgar.scoreMinute && (
                        <p className="text-sm font-semibold text-foreground/80">
                          Minuto {apgar.scoreMinute}
                        </p>
                      )}
                      <div className="grid grid-cols-2 gap-3">
                        {apgar.appearance !== undefined && (
                          <div>
                            <p className="text-xs text-foreground/60">
                              Apariencia
                            </p>
                            <p className="text-sm">{apgar.appearance}</p>
                          </div>
                        )}
                        {apgar.pulse !== undefined && (
                          <div>
                            <p className="text-xs text-foreground/60">Pulso</p>
                            <p className="text-sm">{apgar.pulse}</p>
                          </div>
                        )}
                        {apgar.grimace !== undefined && (
                          <div>
                            <p className="text-xs text-foreground/60">Mueca</p>
                            <p className="text-sm">{apgar.grimace}</p>
                          </div>
                        )}
                        {apgar.activity !== undefined && (
                          <div>
                            <p className="text-xs text-foreground/60">
                              Actividad
                            </p>
                            <p className="text-sm">{apgar.activity}</p>
                          </div>
                        )}
                        {apgar.respiration !== undefined && (
                          <div>
                            <p className="text-xs text-foreground/60">
                              Respiración
                            </p>
                            <p className="text-sm">{apgar.respiration}</p>
                          </div>
                        )}
                        {apgar.totalScore !== undefined && (
                          <div>
                            <p className="text-xs text-foreground/60">
                              Puntaje Total
                            </p>
                            <Chip
                              color={
                                apgar.totalScore >= 7
                                  ? "success"
                                  : apgar.totalScore >= 4
                                  ? "warning"
                                  : "danger"
                              }
                              variant="flat"
                              size="sm"
                            >
                              {apgar.totalScore} / 10
                            </Chip>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </CardBody>
            </Card>
          )}

          {/* Insumos utilizados */}
          <Card className="border border-foreground/10">
            <CardHeader className="pb-0 flex items-center gap-3">
              <h3 className="text-xl font-semibold">Insumos utilizados</h3>
              {report.insumosCompletionStatus === "completed" ? (
                <Chip color="success" variant="flat" size="sm">Completado</Chip>
              ) : (
                <Chip color="warning" variant="flat" size="sm">Pendiente</Chip>
              )}
            </CardHeader>
            <CardBody>
              {consumptionLogs.length === 0 ? (
                <p className="text-sm text-foreground/60 italic">
                  {report.insumosCompletionStatus === "completed"
                    ? "No se registraron insumos para esta atención."
                    : "El voluntario aún no completó el registro de insumos."}
                </p>
              ) : (
                <div className="space-y-2">
                  {consumptionLogs.map((log) => (
                    <div
                      key={log.id}
                      className="flex items-center justify-between py-2 border-b border-foreground/8 last:border-0"
                    >
                      <div>
                        <p className="text-sm font-medium">
                          {log.instance?.item?.name ??
                            `Instancia #${log.instanceFK}`}
                        </p>
                        <p className="text-xs text-foreground/60">
                          Serie: {log.instance?.serialNumber ?? "—"} · Lote:{" "}
                          {log.instance?.lotNumber ?? "—"}
                        </p>
                      </div>
                      <div className="text-right shrink-0 ml-4">
                        {log.quantityConsumed != null ? (
                          <p className="text-sm font-semibold">
                            {log.quantityConsumed} {log.quantityUnit ?? "u"}
                          </p>
                        ) : (
                          <Chip size="sm" variant="flat" color="default">
                            1 unidad
                          </Chip>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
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
                  color={report.transferMade === "1" ? "success" : "default"}
                  variant="flat"
                >
                  {formatBooleanField(report.transferMade)}
                </Chip>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-foreground/60">Ambulancia</span>
                <Chip
                  size="sm"
                  color={
                    report.ambulancePresent === "1" ? "success" : "default"
                  }
                  variant="flat"
                >
                  {formatBooleanField(report.ambulancePresent)}
                </Chip>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-foreground/60">
                  Rechazo de atención
                </span>
                <Chip
                  size="sm"
                  color={report.refusalOfCare === "1" ? "danger" : "success"}
                  variant="flat"
                >
                  {formatBooleanField(report.refusalOfCare)}
                </Chip>
              </div>
              <Divider className="my-2" />
              <div className="flex justify-between items-center">
                <span className="text-sm text-foreground/60">
                  Signos Vitales
                </span>
                <Chip size="sm" variant="flat" color="primary">
                  {report.vitalSigns?.length || 0}
                </Chip>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-foreground/60">Lesiones</span>
                <Chip size="sm" variant="flat" color="primary">
                  {report.injuries?.length || 0}
                </Chip>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-foreground/60">Tratamientos</span>
                <Chip size="sm" variant="flat" color="primary">
                  {report.appliedTreatments?.length || 0}
                </Chip>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-foreground/60">Glasgow</span>
                <Chip size="sm" variant="flat" color="primary">
                  {report.glasgowComaScales?.length || 0}
                </Chip>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-foreground/60">APGAR</span>
                <Chip size="sm" variant="flat" color="primary">
                  {report.apgarScores?.length || 0}
                </Chip>
              </div>
              <Divider className="my-1" />
              <div className="flex justify-between items-center">
                <span className="text-sm text-foreground/60">Insumos</span>
                <Chip
                  size="sm"
                  variant="flat"
                  color={
                    report.insumosCompletionStatus === "completed"
                      ? "success"
                      : "warning"
                  }
                >
                  {report.insumosCompletionStatus === "completed"
                    ? consumptionLogs.length
                    : "Pendiente"}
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
