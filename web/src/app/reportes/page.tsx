"use client";

import React from "react";
import { useRouter } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import {
  Button,
  Card,
  CardBody,
  Divider,
  Input,
  Spinner,
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  Chip,
} from "@heroui/react";
import { getReports } from "@/services/reports";
import { getEmergencies } from "@/services/emergencies";
import { Report } from "@/types/report";
import { Emergency } from "@/types/emergency";
import { formatArgentinaDateTime } from "@/utils/dateHelpers";

export default function ReportesPage() {
  const router = useRouter();
  const [loading, setLoading] = React.useState(true);
  const [reports, setReports] = React.useState<Report[]>([]);
  const [emergencies, setEmergencies] = React.useState<Emergency[]>([]);
  const [filteredReports, setFilteredReports] = React.useState<Report[]>([]);
  const [startDate, setStartDate] = React.useState("");
  const [endDate, setEndDate] = React.useState("");

  // Fetch total reports (unfiltered) on mount
  React.useEffect(() => {
    const fetchTotalReports = async () => {
      try {
        const reportsData = await getReports();
        setReports(reportsData);
      } catch (err) {
        console.error("Error loading total reports:", err);
      }
    };
    fetchTotalReports();
  }, []);

  // Fetch filtered reports when filters change
  React.useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [reportsData, emergenciesData] = await Promise.all([
          getReports(startDate || undefined, endDate || undefined),
          getEmergencies(),
        ]);
        setFilteredReports(reportsData);
        setEmergencies(emergenciesData);
      } catch (err) {
        console.error("Error loading data:", err);
      } finally {
        setLoading(false);
      }
    };
    // Fetch on mount and when filters change
    fetchData();
  }, [startDate, endDate]);

  const applyFilters = () => {
    // Filters are applied via API, just trigger refetch
    // This function is kept for the button but the effect handles it
  };

  const clearFilters = () => {
    setStartDate("");
    setEndDate("");
  };

  const exportToCSV = () => {
    if (filteredReports.length === 0) {
      alert("No hay reportes para exportar");
      return;
    }

    const headers = [
      "Número de Reporte",
      "Impresión General",
      "Queja Principal",
      "Alergias",
      "Historial Previo",
      "Medicamentos Actuales",
      "Última Ingesta",
      "Eventos Previos",
      "Traslado Realizado",
      "Destino Traslado",
      "Ambulancia Presente",
      "Rechazo de Atención",
      "Observaciones Generales",
      "Fecha de Creación",
    ];

    const csvContent = [
      headers.join(","),
      ...filteredReports.map((report) =>
        [
          report.reportNumber,
          `"${report.generalImpression}"`,
          `"${report.mainComplaint}"`,
          `"${report.allergies}"`,
          `"${report.pastHistory}"`,
          `"${report.currentMedications}"`,
          `"${report.lastIntake}"`,
          `"${report.priorEvents}"`,
          `"${report.transferMade}"`,
          `"${report.transferDestination}"`,
          `"${report.ambulancePresent}"`,
          `"${report.refusalOfCare}"`,
          `"${report.generalObservations}"`,
          formatArgentinaDateTime(report.createdAt),
        ].join(",")
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `reportes_${new Date().toISOString().split("T")[0]}.csv`
    );
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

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
        title="Reportes"
        description="Visualización y exportación de reportes de emergencias."
        actions={
          <Button
            color="primary"
            radius="lg"
            onPress={exportToCSV}
            isDisabled={filteredReports.length === 0}
          >
            Exportar CSV
          </Button>
        }
      />

      <Card className="border border-foreground/10">
        <CardBody className="space-y-6">
          <h3 className="text-lg font-semibold">Filtros</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <Input
              type="date"
              label="Desde"
              radius="lg"
              value={startDate}
              onValueChange={setStartDate}
            />
            <Input
              type="date"
              label="Hasta"
              radius="lg"
              value={endDate}
              onValueChange={setEndDate}
            />
            <Button color="primary" radius="lg" onPress={applyFilters}>
              Aplicar filtros
            </Button>
            <Button
              variant="flat"
              radius="lg"
              onPress={clearFilters}
              isDisabled={!startDate && !endDate}
            >
              Limpiar filtros
            </Button>
          </div>

          <Divider />

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="border border-foreground/10">
              <CardBody className="space-y-1">
                <div className="text-sm text-foreground/60">
                  Total de reportes
                </div>
                <div className="text-3xl font-semibold">{reports.length}</div>
              </CardBody>
            </Card>
            <Card className="border border-foreground/10">
              <CardBody className="space-y-1">
                <div className="text-sm text-foreground/60">
                  Reportes filtrados
                </div>
                <div className="text-3xl font-semibold">
                  {filteredReports.length}
                </div>
              </CardBody>
            </Card>
            <Card className="border border-foreground/10">
              <CardBody className="space-y-1">
                <div className="text-sm text-foreground/60">
                  Emergencias activas
                </div>
                <div className="text-3xl font-semibold">
                  {emergencies.filter((e) => e.active).length}
                </div>
              </CardBody>
            </Card>
            <Card className="border border-foreground/10">
              <CardBody className="space-y-1">
                <div className="text-sm text-foreground/60">
                  Pendientes de reporte
                </div>
                <div className="text-3xl font-semibold text-warning">
                  {emergencies.filter((e) => !e.active && !e.reportFK).length}
                </div>
              </CardBody>
            </Card>
          </div>

          <Divider />

          <div>
            <h3 className="text-lg font-semibold mb-4">Lista de Reportes</h3>
            {filteredReports.length === 0 ? (
              <Card className="border border-foreground/10">
                <CardBody>
                  <p className="text-center text-foreground/60 py-8">
                    No hay reportes disponibles
                  </p>
                </CardBody>
              </Card>
            ) : (
              <Table aria-label="Tabla de reportes" radius="lg">
                <TableHeader>
                  <TableColumn>NÚMERO DE REPORTE</TableColumn>
                  <TableColumn>IMPRESIÓN GENERAL</TableColumn>
                  <TableColumn>QUEJA PRINCIPAL</TableColumn>
                  <TableColumn>FECHA DE CREACIÓN</TableColumn>
                  <TableColumn>ACCIONES</TableColumn>
                </TableHeader>
                <TableBody>
                  {filteredReports.map((report) => (
                    <TableRow key={report.id}>
                      <TableCell>
                        <Chip color="primary" variant="flat">
                          {report.reportNumber}
                        </Chip>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-xs truncate">
                          {report.generalImpression || "Sin información"}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-xs truncate">
                          {report.mainComplaint || "Sin información"}
                        </div>
                      </TableCell>
                      <TableCell>
                        {formatArgentinaDateTime(report.createdAt)}
                      </TableCell>
                      <TableCell>
                        <Button
                          size="sm"
                          variant="flat"
                          radius="lg"
                          onPress={() => router.push(`/reportes/${report.id}`)}
                        >
                          Ver detalle
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
