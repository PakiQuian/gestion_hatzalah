"use client";

import React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Button,
  Card,
  CardBody,
  Chip,
  Divider,
  Input,
  Pagination,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
  Tabs,
  Tab,
  Tooltip,
} from "@heroui/react";
import PageHeader from "@/components/PageHeader";
import SectionCard from "@/components/SectionCard";
import ConfirmDialog from "@/components/ConfirmDialog";
import { FaSearch, FaEye, FaEdit, FaTrash } from "react-icons/fa";

import { getEmergencies, deleteEmergency } from "@/services/emergencies";
import { Emergency } from "@/types/emergency";
import {
  getTriageByLevel,
  getTriageShortLabel,
  normalizeTriageLevel,
} from "@/constants/triage";

export default function EmergenciasPage() {
  const [mounted, setMounted] = React.useState(false);
  const [emergencies, setEmergencies] = React.useState<Emergency[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [query, setQuery] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [activeFilter, setActiveFilter] = React.useState<
    "all" | "active" | "pending_report" | "finished"
  >("all");
  const rowsPerPage = 10;
  const router = useRouter();
  const searchParams = useSearchParams();
  const [selectedKeys, setSelectedKeys] = React.useState<Set<string> | "all">(
    new Set()
  );
  const [isDeleteOpen, setIsDeleteOpen] = React.useState(false);
  const [itemToDelete, setItemToDelete] = React.useState<number | null>(null);

  const created = searchParams.get("created") === "1";
  const updated = searchParams.get("updated") === "1";

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    const fetchEmergencies = async () => {
      try {
        setIsLoading(true);
        const searchQuery = query.trim() || undefined;
        const data = await getEmergencies(searchQuery);
        setEmergencies(data);
        setError(null);
      } catch (err) {
        setError(
          "No se pudieron cargar las emergencias. Inténtalo de nuevo más tarde."
        );
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    const timeoutId = setTimeout(() => {
      fetchEmergencies();
    }, 300); // Debounce search

    return () => clearTimeout(timeoutId);
  }, [query]);

  const handleDelete = async () => {
    const toDelete = new Set(
      selectedKeys === "all"
        ? emergencies.map((e) => e.id)
        : Array.from(selectedKeys).map(Number)
    );

    if (itemToDelete !== null) {
      toDelete.add(itemToDelete);
    }

    if (toDelete.size === 0) return;

    try {
      await Promise.all(Array.from(toDelete).map((id) => deleteEmergency(id)));
      // Refetch after deletion
      const searchQuery = query.trim() || undefined;
      const data = await getEmergencies(searchQuery);
      setEmergencies(data);
      setSelectedKeys(new Set());
      setIsDeleteOpen(false);
      setItemToDelete(null);
    } catch (err) {
      setError("Error al eliminar emergencias.");
      console.error(err);
    }
  };

  const openDeleteModal = (id: number) => {
    setItemToDelete(id);
    setIsDeleteOpen(true);
  };

  const getEmergencyStatus = (emergency: Emergency) => {
    if (!emergency.active) return "finished";
    if (emergency.endServiceDateTime && !emergency.reportFK)
      return "pending_report";
    if (emergency.arrivalDateTime) return "inProgress";
    return "pending";
  };

  const getTriageChip = (e: Emergency) => {
    const level = normalizeTriageLevel(e.triageLevel);
    const t = getTriageByLevel(level);
    const title = `${t.type} (${t.colorName}) — ${t.waitTime}`;
    if (t.chipColor) {
      return (
        <Chip color={t.chipColor} variant="flat" size="sm" title={title}>
          {getTriageShortLabel(level)}
        </Chip>
      );
    }
    return (
      <Chip variant="flat" size="sm" classNames={t.chipClassNames} title={title}>
        {getTriageShortLabel(level)}
      </Chip>
    );
  };

  const getStatusChip = (status: string) => {
    switch (status) {
      case "pending":
        return (
          <Chip color="warning" variant="flat" size="sm">
            En camino
          </Chip>
        );
      case "inProgress":
        return (
          <Chip color="primary" variant="flat" size="sm">
            En curso
          </Chip>
        );
      case "pending_report":
        return (
          <Chip color="secondary" variant="flat" size="sm">
            Pendiente de reporte
          </Chip>
        );
      case "finished":
        return (
          <Chip color="success" variant="flat" size="sm">
            Finalizada
          </Chip>
        );
      default:
        return (
          <Chip variant="flat" size="sm">
            Desconocido
          </Chip>
        );
    }
  };

  const filtered = React.useMemo(() => {
    const arr = emergencies.filter((e) => {
      const status = getEmergencyStatus(e);
      const matchesFilter =
        activeFilter === "all" ||
        (activeFilter === "active" &&
          status !== "finished" &&
          status !== "pending_report") ||
        (activeFilter === "pending_report" && status === "pending_report") ||
        (activeFilter === "finished" && status === "finished");

      return matchesFilter;
    });
    arr.sort((a, b) => {
      const ta = normalizeTriageLevel(a.triageLevel);
      const tb = normalizeTriageLevel(b.triageLevel);
      if (ta !== tb) return ta - tb;
      return (
        new Date(b.dateTime).getTime() - new Date(a.dateTime).getTime()
      );
    });
    return arr;
  }, [emergencies, activeFilter]);

  const pages = Math.max(1, Math.ceil(filtered.length / rowsPerPage));
  const pageItems = filtered.slice(
    (page - 1) * rowsPerPage,
    page * rowsPerPage
  );

  React.useEffect(() => {
    setPage(1);
  }, [query, activeFilter]);

  const activeEmergencies = emergencies.filter((e) => {
    const status = getEmergencyStatus(e);
    return status !== "finished" && status !== "pending_report";
  });
  const pendingReportEmergencies = emergencies.filter(
    (e) => getEmergencyStatus(e) === "pending_report"
  );
  const finishedEmergencies = emergencies.filter(
    (e) => getEmergencyStatus(e) === "finished"
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Emergencias"
        description="Gestión de emergencias activas y registro de nuevos casos."
        actions={
          <Button
            as={Link}
            href="/emergencias/crear"
            color="primary"
            radius="lg"
          >
            Nueva emergencia
          </Button>
        }
      />

      {error && (
        <Card className="bg-danger-50 border border-danger-200">
          <CardBody className="text-danger-700">{error}</CardBody>
        </Card>
      )}

      {created && (
        <Card className="bg-success-50 border border-success-200">
          <CardBody className="text-success-700">
            Emergencia creada correctamente.
          </CardBody>
        </Card>
      )}

      {updated && (
        <Card className="bg-success-50 border border-success-200">
          <CardBody className="text-success-700">
            Emergencia actualizada correctamente.
          </CardBody>
        </Card>
      )}

      <SectionCard>
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="flex flex-1 gap-3">
            <Input
              value={query}
              onValueChange={setQuery}
              startContent={
                <span className="text-foreground/60">
                  <FaSearch />
                </span>
              }
              placeholder="Buscar por dirección, paciente, DNI o motivo..."
              aria-label="Buscar emergencias"
              radius="lg"
            />
          </div>
        </div>

        <Divider className="my-4" />

        <Tabs
          aria-label="Filtros de emergencias"
          variant="underlined"
          color="primary"
          className="-mx-2"
          selectedKey={activeFilter}
          onSelectionChange={(key) =>
            setActiveFilter(key as typeof activeFilter)
          }
        >
          <Tab key="all" title={`Todas (${emergencies.length})`}>
            <div className="flex justify-between items-center pb-3">
              <p className="text-sm text-foreground/60">
                Mostrando {pageItems.length} de {filtered.length} emergencias
              </p>
            </div>

            {mounted && (
              <Table
                aria-label="Listado de emergencias"
                removeWrapper
                selectionMode="multiple"
                selectedKeys={selectedKeys}
                onSelectionChange={(k) =>
                  setSelectedKeys(k as Set<string> | "all")
                }
              >
                <TableHeader>
                  <TableColumn>Triage / estado</TableColumn>
                  <TableColumn>Paciente</TableColumn>
                  <TableColumn>DNI</TableColumn>
                  <TableColumn className="w-36">Dirección</TableColumn>
                  <TableColumn>Motivo</TableColumn>
                  <TableColumn className="w-56">Fecha/Hora</TableColumn>
                  <TableColumn className="text-right">Acciones</TableColumn>
                </TableHeader>
                <TableBody
                  emptyContent={
                    isLoading ? "Cargando..." : "No se encontraron emergencias"
                  }
                  isLoading={isLoading}
                >
                  {pageItems.map((e) => (
                    <TableRow
                      key={String(e.id)}
                      className="[&>td]:!text-current"
                    >
                      <TableCell>
                        <div className="flex flex-wrap gap-1 items-center">
                          {getTriageChip(e)}
                          {getStatusChip(getEmergencyStatus(e))}
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">
                        {e.patientLastName}, {e.patientName}
                      </TableCell>
                      <TableCell>{e.patientDNI}</TableCell>
                      <TableCell className="max-w-[9rem] truncate">
                        {e.address}
                      </TableCell>
                      <TableCell className="max-w-[9rem] truncate">
                        {e.callReason}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        {new Date(e.dateTime).toLocaleString("es-AR", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2 justify-end">
                          <Tooltip content="Ver detalles">
                            <Button
                              size="sm"
                              variant="flat"
                              radius="lg"
                              onPress={() =>
                                router.push(`/emergencias/${e.id}`)
                              }
                              isIconOnly
                            >
                              <FaEye />
                            </Button>
                          </Tooltip>
                          <Tooltip content="Editar">
                            <Button
                              size="sm"
                              variant="flat"
                              radius="lg"
                              onPress={() =>
                                router.push(`/emergencias/${e.id}/editar`)
                              }
                              isIconOnly
                            >
                              <FaEdit />
                            </Button>
                          </Tooltip>
                          <Tooltip color="danger" content="Eliminar">
                            <Button
                              size="sm"
                              variant="flat"
                              color="danger"
                              radius="lg"
                              onPress={() => openDeleteModal(e.id)}
                              isIconOnly
                            >
                              <FaTrash />
                            </Button>
                          </Tooltip>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}

            <div className="flex justify-center pt-2">
              <Pagination
                total={pages}
                page={page}
                onChange={setPage}
                showControls
                className="justify-center"
              />
            </div>
          </Tab>

          <Tab key="active" title={`Activas (${activeEmergencies.length})`}>
            <div className="flex justify-between items-center pb-3">
              <p className="text-sm text-foreground/60">
                Mostrando {pageItems.length} de {filtered.length} emergencias
                activas
              </p>
            </div>

            {mounted && (
              <Table
                aria-label="Emergencias activas"
                removeWrapper
                selectionMode="multiple"
                selectedKeys={selectedKeys}
                onSelectionChange={(k) =>
                  setSelectedKeys(k as Set<string> | "all")
                }
              >
                <TableHeader>
                  <TableColumn>Triage / estado</TableColumn>
                  <TableColumn>Paciente</TableColumn>
                  <TableColumn>DNI</TableColumn>
                  <TableColumn className="w-36">Dirección</TableColumn>
                  <TableColumn>Motivo</TableColumn>
                  <TableColumn className="w-56">Fecha/Hora</TableColumn>
                  <TableColumn className="text-right">Acciones</TableColumn>
                </TableHeader>
                <TableBody
                  emptyContent={
                    isLoading ? "Cargando..." : "No hay emergencias activas"
                  }
                  isLoading={isLoading}
                >
                  {pageItems.map((e) => (
                    <TableRow
                      key={String(e.id)}
                      className="[&>td]:!text-current"
                    >
                      <TableCell>
                        <div className="flex flex-wrap gap-1 items-center">
                          {getTriageChip(e)}
                          {getStatusChip(getEmergencyStatus(e))}
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">
                        {e.patientLastName}, {e.patientName}
                      </TableCell>
                      <TableCell>{e.patientDNI}</TableCell>
                      <TableCell className="max-w-[9rem] truncate">
                        {e.address}
                      </TableCell>
                      <TableCell className="max-w-[9rem] truncate">
                        {e.callReason}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        {new Date(e.dateTime).toLocaleString("es-AR", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2 justify-end">
                          <Tooltip content="Ver detalles">
                            <Button
                              size="sm"
                              variant="flat"
                              radius="lg"
                              onPress={() =>
                                router.push(`/emergencias/${e.id}`)
                              }
                              isIconOnly
                            >
                              <FaEye />
                            </Button>
                          </Tooltip>
                          <Tooltip content="Editar">
                            <Button
                              size="sm"
                              variant="flat"
                              radius="lg"
                              onPress={() =>
                                router.push(`/emergencias/${e.id}/editar`)
                              }
                              isIconOnly
                            >
                              <FaEdit />
                            </Button>
                          </Tooltip>
                          <Tooltip color="danger" content="Eliminar">
                            <Button
                              size="sm"
                              variant="flat"
                              color="danger"
                              radius="lg"
                              onPress={() => openDeleteModal(e.id)}
                              isIconOnly
                            >
                              <FaTrash />
                            </Button>
                          </Tooltip>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}

            <div className="flex justify-center pt-2">
              <Pagination
                total={pages}
                page={page}
                onChange={setPage}
                showControls
                className="justify-center"
              />
            </div>
          </Tab>

          <Tab
            key="pending_report"
            title={`Pendientes de reporte (${pendingReportEmergencies.length})`}
          >
            <div className="flex justify-between items-center pb-3">
              <p className="text-sm text-foreground/60">
                Mostrando {pageItems.length} de {filtered.length} emergencias
                pendientes de reporte
              </p>
            </div>

            {mounted && (
              <Table
                aria-label="Emergencias pendientes de reporte"
                removeWrapper
                selectionMode="multiple"
                selectedKeys={selectedKeys}
                onSelectionChange={(k) =>
                  setSelectedKeys(k as Set<string> | "all")
                }
              >
                <TableHeader>
                  <TableColumn>Triage / estado</TableColumn>
                  <TableColumn>Paciente</TableColumn>
                  <TableColumn>DNI</TableColumn>
                  <TableColumn className="w-36">Dirección</TableColumn>
                  <TableColumn>Motivo</TableColumn>
                  <TableColumn className="w-56">Fecha/Hora</TableColumn>
                  <TableColumn className="text-right">Acciones</TableColumn>
                </TableHeader>
                <TableBody
                  emptyContent={
                    isLoading
                      ? "Cargando..."
                      : "No hay emergencias pendientes de reporte"
                  }
                  isLoading={isLoading}
                >
                  {pageItems.map((e) => (
                    <TableRow
                      key={String(e.id)}
                      className="[&>td]:!text-current"
                    >
                      <TableCell>
                        <div className="flex flex-wrap gap-1 items-center">
                          {getTriageChip(e)}
                          {getStatusChip(getEmergencyStatus(e))}
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">
                        {e.patientLastName}, {e.patientName}
                      </TableCell>
                      <TableCell>{e.patientDNI}</TableCell>
                      <TableCell className="max-w-[9rem] truncate">
                        {e.address}
                      </TableCell>
                      <TableCell className="max-w-[9rem] truncate">
                        {e.callReason}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        {new Date(e.dateTime).toLocaleString("es-AR", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2 justify-end">
                          <Tooltip content="Ver detalles">
                            <Button
                              size="sm"
                              variant="flat"
                              radius="lg"
                              onPress={() =>
                                router.push(`/emergencias/${e.id}`)
                              }
                              isIconOnly
                            >
                              <FaEye />
                            </Button>
                          </Tooltip>
                          <Tooltip content="Editar">
                            <Button
                              size="sm"
                              variant="flat"
                              radius="lg"
                              onPress={() =>
                                router.push(`/emergencias/${e.id}/editar`)
                              }
                              isIconOnly
                            >
                              <FaEdit />
                            </Button>
                          </Tooltip>
                          <Tooltip color="danger" content="Eliminar">
                            <Button
                              size="sm"
                              variant="flat"
                              color="danger"
                              radius="lg"
                              onPress={() => openDeleteModal(e.id)}
                              isIconOnly
                            >
                              <FaTrash />
                            </Button>
                          </Tooltip>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}

            <div className="flex justify-center pt-2">
              <Pagination
                total={pages}
                page={page}
                onChange={setPage}
                showControls
                className="justify-center"
              />
            </div>
          </Tab>

          <Tab
            key="finished"
            title={`Finalizadas (${finishedEmergencies.length})`}
          >
            <div className="flex justify-between items-center pb-3">
              <p className="text-sm text-foreground/60">
                Mostrando {pageItems.length} de {filtered.length} emergencias
                finalizadas
              </p>
            </div>

            {mounted && (
              <Table
                aria-label="Emergencias finalizadas"
                removeWrapper
                selectionMode="multiple"
                selectedKeys={selectedKeys}
                onSelectionChange={(k) =>
                  setSelectedKeys(k as Set<string> | "all")
                }
              >
                <TableHeader>
                  <TableColumn>Triage / estado</TableColumn>
                  <TableColumn>Paciente</TableColumn>
                  <TableColumn>DNI</TableColumn>
                  <TableColumn className="w-36">Dirección</TableColumn>
                  <TableColumn>Motivo</TableColumn>
                  <TableColumn className="w-56">Fecha/Hora</TableColumn>
                  <TableColumn className="text-right">Acciones</TableColumn>
                </TableHeader>
                <TableBody
                  emptyContent={
                    isLoading ? "Cargando..." : "No hay emergencias finalizadas"
                  }
                  isLoading={isLoading}
                >
                  {pageItems.map((e) => (
                    <TableRow
                      key={String(e.id)}
                      className="[&>td]:!text-current"
                    >
                      <TableCell>
                        <div className="flex flex-wrap gap-1 items-center">
                          {getTriageChip(e)}
                          {getStatusChip(getEmergencyStatus(e))}
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">
                        {e.patientLastName}, {e.patientName}
                      </TableCell>
                      <TableCell>{e.patientDNI}</TableCell>
                      <TableCell className="max-w-[9rem] truncate">
                        {e.address}
                      </TableCell>
                      <TableCell className="max-w-[9rem] truncate">
                        {e.callReason}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        {new Date(e.dateTime).toLocaleString("es-AR", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2 justify-end">
                          <Tooltip content="Ver detalles">
                            <Button
                              size="sm"
                              variant="flat"
                              radius="lg"
                              onPress={() =>
                                router.push(`/emergencias/${e.id}`)
                              }
                              isIconOnly
                            >
                              <FaEye />
                            </Button>
                          </Tooltip>
                          <Tooltip content="Editar">
                            <Button
                              size="sm"
                              variant="flat"
                              radius="lg"
                              onPress={() =>
                                router.push(`/emergencias/${e.id}/editar`)
                              }
                              isIconOnly
                            >
                              <FaEdit />
                            </Button>
                          </Tooltip>
                          <Tooltip color="danger" content="Eliminar">
                            <Button
                              size="sm"
                              variant="flat"
                              color="danger"
                              radius="lg"
                              onPress={() => openDeleteModal(e.id)}
                              isIconOnly
                            >
                              <FaTrash />
                            </Button>
                          </Tooltip>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}

            <div className="flex justify-center pt-2">
              <Pagination
                total={pages}
                page={page}
                onChange={setPage}
                showControls
                className="justify-center"
              />
            </div>
          </Tab>
        </Tabs>
      </SectionCard>

      <ConfirmDialog
        isOpen={isDeleteOpen}
        onOpenChange={(isOpen) => {
          if (!isOpen) setItemToDelete(null);
          setIsDeleteOpen(isOpen);
        }}
        title="Eliminar emergencia"
        description="Esta acción es irreversible. ¿Deseas eliminar la emergencia seleccionada?"
        confirmColor="danger"
        confirmLabel="Eliminar"
        onConfirm={handleDelete}
      />
    </div>
  );
}
