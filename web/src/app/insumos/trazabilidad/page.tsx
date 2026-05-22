"use client";

import React from "react";
import PageHeader from "@/components/PageHeader";
import SectionCard from "@/components/SectionCard";
import {
  Button,
  Card,
  CardBody,
  Input,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
  Pagination,
  Spinner,
} from "@heroui/react";
import Link from "next/link";
import { FaSearch, FaEye } from "react-icons/fa";
import { getConsumptionLogs } from "@/services/consumptionLogs";
import { ConsumptionLog } from "@/types/consumptionLog";
import { formatArgentinaDateTimeFull } from "@/utils/dateHelpers";

export default function TrazabilidadPage() {
  const [logs, setLogs] = React.useState<ConsumptionLog[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [startDate, setStartDate] = React.useState("");
  const [endDate, setEndDate] = React.useState("");
  const [page, setPage] = React.useState(1);
  const rowsPerPage = 15;

  const fetchLogs = React.useCallback(async () => {
    try {
      setIsLoading(true);
      const params: { start_date?: string; end_date?: string } = {};
      if (startDate) params.start_date = startDate;
      if (endDate) params.end_date = endDate;
      const data = await getConsumptionLogs(
        Object.keys(params).length > 0 ? params : undefined
      );
      setLogs(data);
      setError(null);
    } catch (err) {
      setError("No se pudieron cargar los registros de trazabilidad.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [startDate, endDate]);

  React.useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const paginatedLogs = logs.slice((page - 1) * rowsPerPage, page * rowsPerPage);
  const totalPages = Math.ceil(logs.length / rowsPerPage);

  const getVolunteerName = (log: ConsumptionLog) => {
    if (!log.volunteer) return `Voluntario #${log.volunteerFK}`;
    const user = log.volunteer.user;
    if (user) return `${user.lastName}, ${user.name}`;
    return `#${log.volunteer.volunteerNumber}`;
  };

  const getItemName = (log: ConsumptionLog) => {
    if (!log.instance) return `Instancia #${log.instanceFK}`;
    if (log.instance.item) return log.instance.item.name;
    return `Serie: ${log.instance.serialNumber}`;
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchLogs();
  };

  const handleClear = () => {
    setStartDate("");
    setEndDate("");
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Trazabilidad de Insumos"
        description="Historial completo de uso de insumos y equipos médicos."
        breadcrumb={[
          { label: "Insumos", href: "/insumos" },
          { label: "Trazabilidad" },
        ]}
      />

      <SectionCard title="Filtros">
        <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-3 items-end">
          <div className="flex-1">
            <label className="text-sm text-foreground/60 mb-1 block">Desde</label>
            <Input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              radius="lg"
              size="sm"
            />
          </div>
          <div className="flex-1">
            <label className="text-sm text-foreground/60 mb-1 block">Hasta</label>
            <Input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              radius="lg"
              size="sm"
            />
          </div>
          <div className="flex gap-2">
            <Button type="submit" color="primary" radius="lg" startContent={<FaSearch />}>
              Buscar
            </Button>
            <Button type="button" variant="flat" radius="lg" onPress={handleClear}>
              Limpiar
            </Button>
          </div>
        </form>
      </SectionCard>

      {error && (
        <Card className="bg-danger-50 border border-danger-200">
          <CardBody className="text-danger-700">{error}</CardBody>
        </Card>
      )}

      <SectionCard title={`Registros${logs.length > 0 ? ` (${logs.length})` : ""}`}>
        {isLoading ? (
          <div className="flex justify-center py-8">
            <Spinner size="lg" />
          </div>
        ) : logs.length === 0 ? (
          <div className="text-center py-8 text-foreground/50">
            No hay registros de uso para los filtros seleccionados.
          </div>
        ) : (
          <div className="space-y-4">
            <Table aria-label="Registros de trazabilidad" removeWrapper>
              <TableHeader>
                <TableColumn>FECHA</TableColumn>
                <TableColumn>INSUMO</TableColumn>
                <TableColumn>N° SERIE</TableColumn>
                <TableColumn>VOLUNTARIO</TableColumn>
                <TableColumn>REPORTE</TableColumn>
                <TableColumn>CANTIDAD</TableColumn>
                <TableColumn>ACCIONES</TableColumn>
              </TableHeader>
              <TableBody>
                {paginatedLogs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="whitespace-nowrap">
                      {formatArgentinaDateTimeFull(log.consumptionDate)}
                    </TableCell>
                    <TableCell>{getItemName(log)}</TableCell>
                    <TableCell className="font-mono text-sm">
                      {log.instance?.serialNumber ?? "-"}
                    </TableCell>
                    <TableCell>{getVolunteerName(log)}</TableCell>
                    <TableCell>
                      {log.report ? (
                        <Button
                          as={Link}
                          href={`/reportes/${log.reportFK}`}
                          size="sm"
                          variant="light"
                          radius="lg"
                          className="p-0 min-w-0 h-auto"
                        >
                          #{log.report.reportNumber}
                        </Button>
                      ) : (
                        `#${log.reportFK}`
                      )}
                    </TableCell>
                    <TableCell>
                      {log.quantityConsumed != null ? log.quantityConsumed : "-"}
                    </TableCell>
                    <TableCell>
                      <Button
                        as={Link}
                        href={`/insumos/inventario/${log.instanceFK}`}
                        size="sm"
                        variant="flat"
                        radius="lg"
                        startContent={<FaEye />}
                      >
                        Ver insumo
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {totalPages > 1 && (
              <div className="flex justify-center">
                <Pagination
                  total={totalPages}
                  page={page}
                  onChange={setPage}
                  radius="lg"
                />
              </div>
            )}
          </div>
        )}
      </SectionCard>
    </div>
  );
}
