"use client";

import React from "react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import SectionCard from "@/components/SectionCard";
import {
  Button,
  Card,
  CardBody,
  Input,
  Select,
  SelectItem,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
  Chip,
  Pagination,
  Divider,
  Tooltip,
} from "@heroui/react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { FaSearch, FaStethoscope, FaPlus, FaEye, FaEdit, FaTrash, FaExclamationTriangle } from "react-icons/fa";
import { getInventoryInstances, deleteInventoryInstance } from "@/services/inventoryInstances";
import { InventoryInstance } from "@/types/inventoryInstance";

function isLowStock(inst: InventoryInstance): boolean {
  if (inst.remainingQuantity == null || inst.item?.lowStockThreshold == null)
    return false;
  return inst.remainingQuantity <= inst.item.lowStockThreshold;
}

function formatStock(inst: InventoryInstance): string {
  if (inst.remainingQuantity == null) return "—";
  const unit = inst.item?.unitOfMeasure ?? "";
  const pack = inst.item?.packSize;
  if (pack && (inst.item?.trackingMode === "serialized_pack" || inst.item?.trackingMode === "serialized_volumetric")) {
    return `${inst.remainingQuantity} / ${pack} ${unit}`.trim();
  }
  return `${inst.remainingQuantity} ${unit}`.trim();
}
import ConfirmDialog from "@/components/ConfirmDialog";

export default function InsumosPage() {
  const [instances, setInstances] = React.useState<InventoryInstance[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [query, setQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<string>("all");
  const [lowStockOnly, setLowStockOnly] = React.useState(false);
  const [page, setPage] = React.useState(1);
  const rowsPerPage = 10;
  const searchParams = useSearchParams();
  const router = useRouter();
  const [isDeleteOpen, setIsDeleteOpen] = React.useState(false);
  const [itemToDelete, setItemToDelete] = React.useState<number | null>(null);

  const created = searchParams.get("created") === "1";

  const fetchInstances = React.useCallback(async () => {
    try {
      setIsLoading(true);
      const searchQuery = query.trim() || undefined;
      const status = statusFilter !== "all" ? statusFilter : undefined;
      const data = await getInventoryInstances(searchQuery, status);
      setInstances(data);
      setError(null);
    } catch (err) {
      setError(
        "No se pudieron cargar los insumos. Inténtalo de nuevo más tarde.",
      );
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [query, statusFilter]);

  React.useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchInstances();
    }, 300); // Debounce search

    return () => clearTimeout(timeoutId);
  }, [fetchInstances]);

  const filteredInstances = React.useMemo(() => {
    if (!lowStockOnly) return instances;
    return instances.filter(isLowStock);
  }, [instances, lowStockOnly]);

  const pages = Math.max(1, Math.ceil(filteredInstances.length / rowsPerPage));
  const pageItems = filteredInstances.slice(
    (page - 1) * rowsPerPage,
    page * rowsPerPage,
  );

  React.useEffect(() => {
    setPage(1);
  }, [query, statusFilter, lowStockOnly]);

  const handleDelete = async () => {
    if (itemToDelete === null) return;

    try {
      await deleteInventoryInstance(itemToDelete);
      // Refetch after deletion
      const searchQuery = query.trim() || undefined;
      const status = statusFilter !== "all" ? statusFilter : undefined;
      const data = await getInventoryInstances(searchQuery, status);
      setInstances(data);
      setIsDeleteOpen(false);
      setItemToDelete(null);
    } catch (err) {
      setError("Error al eliminar el insumo.");
      console.error(err);
    }
  };

  const openDeleteModal = (id: number) => {
    setItemToDelete(id);
    setIsDeleteOpen(true);
  };

  const getStatusChip = (status: string) => {
    const statusMap: Record<
      string,
      {
        label: string;
        color:
          | "default"
          | "primary"
          | "secondary"
          | "success"
          | "warning"
          | "danger";
      }
    > = {
      available: { label: "Disponible", color: "success" },
      partially_used: { label: "Parcialmente usado", color: "warning" },
      empty: { label: "Vacío", color: "default" },
      consumed: { label: "Consumido", color: "default" },
      expired: { label: "Vencido", color: "danger" },
      discarded: { label: "Descartado", color: "danger" },
      in_use: { label: "En uso", color: "primary" },
      maintenance: { label: "En mantenimiento", color: "warning" },
      damaged: { label: "Dañado", color: "danger" },
    };

    const statusInfo = statusMap[status] || { label: status, color: "default" };
    return (
      <Chip size="sm" color={statusInfo.color} variant="flat">
        {statusInfo.label}
      </Chip>
    );
  };

  const getLocationText = (instance: InventoryInstance) => {
    if (instance.headquarter) {
      return `Sede: ${instance.headquarter.name}`;
    }
    if (instance.institution) {
      return `Institución: ${instance.institution.name}`;
    }
    if (instance.volunteer) {
      return `Voluntario: ${instance.volunteer.volunteerNumber}`;
    }
    return "Sin ubicación";
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Insumos"
        description="Inventario y gestión de insumos."
        actions={
          <div className="flex gap-2">
            <Button
              as={Link}
              href="/insumos/categorias"
              variant="flat"
              radius="lg"
            >
              Categorías
            </Button>
            <Button as={Link} href="/insumos/items" variant="flat" radius="lg">
              Items
            </Button>
            <Button
              as={Link}
              href="/insumos/pedidos"
              variant="flat"
              radius="lg"
            >
              Pedidos
            </Button>
            <Button
              as={Link}
              href="/insumos/inventario/crear"
              color="primary"
              radius="lg"
              startContent={<FaPlus />}
            >
              Agregar insumo
            </Button>
          </div>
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
            Insumo creado correctamente.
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
              placeholder="Buscar insumo..."
              aria-label="Buscar insumos"
              radius="lg"
            />
            <Select
              label="Estado"
              selectedKeys={new Set([statusFilter])}
              onSelectionChange={(keys) => {
                const selected = Array.from(keys)[0] as string;
                setStatusFilter(selected || "all");
              }}
              radius="lg"
              className="w-full md:w-48"
            >
              <SelectItem key="all">Todos</SelectItem>
              <SelectItem key="available">Disponible</SelectItem>
              <SelectItem key="partially_used">Parcialmente usado</SelectItem>
              <SelectItem key="empty">Vacío</SelectItem>
              <SelectItem key="consumed">Consumido</SelectItem>
              <SelectItem key="expired">Vencido</SelectItem>
              <SelectItem key="discarded">Descartado</SelectItem>
            </Select>
            <Button
              variant={lowStockOnly ? "solid" : "flat"}
              color={lowStockOnly ? "danger" : "default"}
              radius="lg"
              startContent={<FaExclamationTriangle />}
              onPress={() => setLowStockOnly((v) => !v)}
              className="md:w-44"
            >
              Stock bajo
            </Button>
          </div>
        </div>

        <Divider className="my-4" />

        {instances.length === 0 && !isLoading ? (
          <EmptyState
            title="No hay insumos disponibles"
            description="Crea tu primer insumo para comenzar a gestionar el inventario."
            action={{ label: "Agregar insumo", href: "/insumos/inventario/crear" }}
            icon={FaStethoscope}
          />
        ) : (
          <>
            <div className="flex justify-between items-center pb-3">
              <p className="text-sm text-foreground/60">
                Mostrando {pageItems.length} de {instances.length} insumos
              </p>
            </div>

            <Table aria-label="Listado de insumos" removeWrapper>
              <TableHeader>
                <TableColumn>ID</TableColumn>
                <TableColumn>Item</TableColumn>
                <TableColumn>Categoría</TableColumn>
                <TableColumn>Lote</TableColumn>
                <TableColumn>Serie</TableColumn>
                <TableColumn>Stock</TableColumn>
                <TableColumn>Estado</TableColumn>
                <TableColumn>Ubicación</TableColumn>
                <TableColumn>Vencimiento</TableColumn>
                <TableColumn className="text-right">Acciones</TableColumn>
              </TableHeader>
              <TableBody
                emptyContent={
                  isLoading ? "Cargando..." : "No se encontraron insumos"
                }
                isLoading={isLoading}
              >
                {pageItems.map((instance) => (
                  <TableRow key={String(instance.id)}>
                    <TableCell className="font-medium">{instance.id}</TableCell>
                    <TableCell className="text-foreground font-medium">
                      {instance.item?.name || "Sin item"}
                    </TableCell>
                    <TableCell>
                      <Chip size="sm" variant="flat">
                        {instance.item?.itemCategory?.name || "Sin categoría"}
                      </Chip>
                    </TableCell>
                    <TableCell>{instance.lotNumber}</TableCell>
                    <TableCell>{instance.serialNumber}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span>{formatStock(instance)}</span>
                        {isLowStock(instance) && (
                          <Chip
                            color="danger"
                            variant="flat"
                            size="sm"
                            startContent={<FaExclamationTriangle />}
                          >
                            Bajo
                          </Chip>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{getStatusChip(instance.status)}</TableCell>
                    <TableCell className="text-foreground/70 text-sm">
                      {getLocationText(instance)}
                    </TableCell>
                    <TableCell className="text-foreground/70 text-sm">
                      {instance.expirationDate
                        ? new Date(instance.expirationDate).toLocaleDateString(
                            "es-AR",
                          )
                        : "-"}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2 justify-end">
                        <Tooltip content="Ver detalles">
                          <Button
                            size="sm"
                            variant="flat"
                            radius="lg"
                            onPress={() =>
                              router.push(`/insumos/inventario/${instance.id}`)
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
                              router.push(`/insumos/inventario/${instance.id}/editar`)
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
                            onPress={() => openDeleteModal(instance.id)}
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

            <div className="flex justify-center pt-2">
              <Pagination
                total={pages}
                page={page}
                onChange={setPage}
                showControls
                className="justify-center"
              />
            </div>
          </>
        )}
      </SectionCard>

      <ConfirmDialog
        isOpen={isDeleteOpen}
        onOpenChange={(isOpen) => {
          if (!isOpen) setItemToDelete(null);
          setIsDeleteOpen(isOpen);
        }}
        title="Eliminar insumo"
        description="Esta acción es irreversible. ¿Deseas eliminar el insumo seleccionado?"
        confirmColor="danger"
        confirmLabel="Eliminar"
        onConfirm={handleDelete}
      />
    </div>
  );
}
