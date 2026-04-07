"use client";

import React from "react";
import PageHeader from "@/components/PageHeader";
import SectionCard from "@/components/SectionCard";
import ConfirmDialog from "@/components/ConfirmDialog";
import {
  Button,
  Card,
  CardBody,
  Chip,
  Divider,
  Pagination,
  Select,
  SelectItem,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
  Tooltip,
} from "@heroui/react";
import { FaCheck, FaTrash, FaBoxOpen } from "react-icons/fa";
import {
  getItemRequests,
  markItemRequestAsReady,
  deleteItemRequest,
} from "@/services/itemRequests";
import { ItemRequest } from "@/types/itemRequest";

type StatusFilter = "all" | "pending" | "ready";

export default function PedidosPage() {
  const [requests, setRequests] = React.useState<ItemRequest[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>("all");
  const [page, setPage] = React.useState(1);
  const rowsPerPage = 10;

  const [isDeleteOpen, setIsDeleteOpen] = React.useState(false);
  const [requestToDelete, setRequestToDelete] = React.useState<number | null>(null);
  const [isMarkingReady, setIsMarkingReady] = React.useState<number | null>(null);

  const fetchRequests = React.useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await getItemRequests();
      setRequests(data);
      setError(null);
    } catch (err) {
      setError("No se pudieron cargar los pedidos. Intentá de nuevo más tarde.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  React.useEffect(() => {
    setPage(1);
  }, [statusFilter]);

  const filteredRequests = React.useMemo(() => {
    if (statusFilter === "pending") return requests.filter((r) => !r.isReady);
    if (statusFilter === "ready") return requests.filter((r) => r.isReady);
    return requests;
  }, [requests, statusFilter]);

  const pages = Math.max(1, Math.ceil(filteredRequests.length / rowsPerPage));
  const pageItems = filteredRequests.slice(
    (page - 1) * rowsPerPage,
    page * rowsPerPage
  );

  const handleMarkAsReady = async (id: number) => {
    setIsMarkingReady(id);
    try {
      await markItemRequestAsReady(id);
      setRequests((prev) =>
        prev.map((r) => (r.id === id ? { ...r, isReady: true } : r))
      );
    } catch (err) {
      setError("Error al marcar el pedido como listo.");
      console.error(err);
    } finally {
      setIsMarkingReady(null);
    }
  };

  const handleDelete = async () => {
    if (requestToDelete === null) return;
    try {
      await deleteItemRequest(requestToDelete);
      setRequests((prev) => prev.filter((r) => r.id !== requestToDelete));
      setIsDeleteOpen(false);
      setRequestToDelete(null);
    } catch (err) {
      setError("Error al eliminar el pedido.");
      console.error(err);
    }
  };

  const pendingCount = requests.filter((r) => !r.isReady).length;
  const readyCount = requests.filter((r) => r.isReady).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pedidos de reposición"
        description="Pedidos de insumos enviados por los voluntarios."
        breadcrumb={[
          { label: "Insumos", href: "/insumos" },
          { label: "Pedidos" },
        ]}
      />

      {error && (
        <Card className="bg-danger-50 border border-danger-200">
          <CardBody className="text-danger-700">{error}</CardBody>
        </Card>
      )}

      {/* Summary chips */}
      <div className="flex gap-3">
        <Chip
          color="warning"
          variant="flat"
          size="lg"
          startContent={<FaBoxOpen size={14} />}
        >
          {pendingCount} pendiente{pendingCount !== 1 ? "s" : ""}
        </Chip>
        <Chip color="success" variant="flat" size="lg">
          {readyCount} listo{readyCount !== 1 ? "s" : ""}
        </Chip>
      </div>

      <SectionCard>
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <Select
            label="Estado"
            selectedKeys={new Set([statusFilter])}
            onSelectionChange={(keys) => {
              const selected = Array.from(keys)[0] as StatusFilter;
              setStatusFilter(selected || "all");
            }}
            radius="lg"
            className="w-full md:w-52"
          >
            <SelectItem key="all">Todos</SelectItem>
            <SelectItem key="pending">Pendientes</SelectItem>
            <SelectItem key="ready">Listos</SelectItem>
          </Select>
        </div>

        <Divider className="my-4" />

        <div className="flex justify-between items-center pb-3">
          <p className="text-sm text-foreground/60">
            Mostrando {pageItems.length} de {filteredRequests.length} pedidos
          </p>
        </div>

        <Table
          aria-label="Listado de pedidos de reposición"
          removeWrapper
        >
          <TableHeader>
            <TableColumn>ID</TableColumn>
            <TableColumn>Insumo</TableColumn>
            <TableColumn>Voluntario</TableColumn>
            <TableColumn>Sede</TableColumn>
            <TableColumn>Cantidad</TableColumn>
            <TableColumn>Fecha</TableColumn>
            <TableColumn>Estado</TableColumn>
            <TableColumn className="text-right">Acciones</TableColumn>
          </TableHeader>
          <TableBody
            emptyContent={isLoading ? "Cargando..." : "No hay pedidos"}
            isLoading={isLoading}
          >
            {pageItems.map((request) => (
              <TableRow key={String(request.id)}>
                <TableCell className="font-medium">{request.id}</TableCell>
                <TableCell className="font-medium text-foreground">
                  {request.item?.name ?? `#${request.itemFK}`}
                </TableCell>
                <TableCell className="text-foreground/70">
                  {request.requesterVolunteer?.user
                    ? `${request.requesterVolunteer.user.lastName}, ${request.requesterVolunteer.user.name}`
                    : `Voluntario #${request.requesterVolunteerFK}`}
                </TableCell>
                <TableCell className="text-foreground/70">
                  {request.sourceHeadquarter?.name ?? `Sede #${request.sourceHeadquarterFK}`}
                </TableCell>
                <TableCell>{request.quantity}</TableCell>
                <TableCell className="text-foreground/70 text-sm">
                  {new Date(request.requestDate).toLocaleDateString("es-AR")}
                </TableCell>
                <TableCell>
                  {request.isReady ? (
                    <Chip size="sm" color="success" variant="flat">
                      Listo
                    </Chip>
                  ) : (
                    <Chip size="sm" color="warning" variant="flat">
                      Pendiente
                    </Chip>
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex gap-2 justify-end">
                    {!request.isReady && (
                      <Tooltip content="Marcar como listo">
                        <Button
                          size="sm"
                          variant="flat"
                          color="success"
                          radius="lg"
                          isIconOnly
                          isLoading={isMarkingReady === request.id}
                          onPress={() => handleMarkAsReady(request.id)}
                        >
                          <FaCheck />
                        </Button>
                      </Tooltip>
                    )}
                    <Tooltip color="danger" content="Eliminar">
                      <Button
                        size="sm"
                        variant="flat"
                        color="danger"
                        radius="lg"
                        isIconOnly
                        onPress={() => {
                          setRequestToDelete(request.id);
                          setIsDeleteOpen(true);
                        }}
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

        <div className="flex justify-center pt-2">
          <Pagination
            total={pages}
            page={page}
            onChange={setPage}
            showControls
            className="justify-center"
          />
        </div>
      </SectionCard>

      <ConfirmDialog
        isOpen={isDeleteOpen}
        onOpenChange={(isOpen) => {
          if (!isOpen) setRequestToDelete(null);
          setIsDeleteOpen(isOpen);
        }}
        title="Eliminar pedido"
        description="Esta acción es irreversible. ¿Deseas eliminar el pedido seleccionado?"
        confirmColor="danger"
        confirmLabel="Eliminar"
        onConfirm={handleDelete}
      />
    </div>
  );
}
