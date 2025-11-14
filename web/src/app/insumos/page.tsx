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
} from "@heroui/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FaSearch, FaStethoscope, FaPlus } from "react-icons/fa";
import { getInventoryInstances } from "@/services/inventoryInstances";
import { InventoryInstance } from "@/types/inventoryInstance";

export default function InsumosPage() {
  const [instances, setInstances] = React.useState<InventoryInstance[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [query, setQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<string>("all");
  const [page, setPage] = React.useState(1);
  const rowsPerPage = 10;
  const searchParams = useSearchParams();

  const created = searchParams.get("created") === "1";

  const fetchInstances = React.useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await getInventoryInstances();
      setInstances(data);
      setError(null);
    } catch (err) {
      setError(
        "No se pudieron cargar los insumos. Inténtalo de nuevo más tarde."
      );
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchInstances();
  }, [fetchInstances]);

  const filtered = React.useMemo(() => {
    let result = instances || [];

    // Filtrar por búsqueda
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      result = result.filter(
        (instance) =>
          instance.item?.name.toLowerCase().includes(q) ||
          instance.lotNumber.toLowerCase().includes(q) ||
          instance.serialNumber.toLowerCase().includes(q) ||
          instance.item?.itemCategory?.name.toLowerCase().includes(q)
      );
    }

    // Filtrar por estado
    if (statusFilter !== "all") {
      result = result.filter((instance) => instance.status === statusFilter);
    }

    return result;
  }, [query, statusFilter, instances]);

  const pages = Math.max(1, Math.ceil(filtered.length / rowsPerPage));
  const pageItems = filtered.slice(
    (page - 1) * rowsPerPage,
    page * rowsPerPage
  );

  React.useEffect(() => {
    setPage(1);
  }, [query, statusFilter]);

  const getStatusChip = (status: string) => {
    const statusMap: Record<string, { label: string; color: "default" | "primary" | "secondary" | "success" | "warning" | "danger" }> = {
      available: { label: "Disponible", color: "success" },
      in_use: { label: "En uso", color: "primary" },
      maintenance: { label: "En mantenimiento", color: "warning" },
      expired: { label: "Vencido", color: "danger" },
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
            <Button
              as={Link}
              href="/insumos/items"
              variant="flat"
              radius="lg"
            >
              Items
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
              startContent={<span className="text-foreground/60"><FaSearch /></span>}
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
              <SelectItem key="in_use">En uso</SelectItem>
              <SelectItem key="maintenance">En mantenimiento</SelectItem>
              <SelectItem key="expired">Vencido</SelectItem>
              <SelectItem key="damaged">Dañado</SelectItem>
            </Select>
          </div>
        </div>

        <Divider className="my-4" />

        {filtered.length === 0 && !isLoading ? (
          <EmptyState
            title="No hay insumos disponibles"
            description={
              instances.length === 0
                ? "Crea tu primer insumo para comenzar a gestionar el inventario."
                : "No se encontraron insumos con los filtros aplicados."
            }
            action={
              instances.length === 0
                ? { label: "Agregar insumo", href: "/insumos/inventario/crear" }
                : undefined
            }
            icon={FaStethoscope}
          />
        ) : (
          <>
            <div className="flex justify-between items-center pb-3">
              <p className="text-sm text-foreground/60">
                Mostrando {pageItems.length} de {filtered.length} insumos
              </p>
            </div>

            <Table aria-label="Listado de insumos" removeWrapper>
              <TableHeader>
                <TableColumn>ID</TableColumn>
                <TableColumn>Item</TableColumn>
                <TableColumn>Categoría</TableColumn>
                <TableColumn>Lote</TableColumn>
                <TableColumn>Serie</TableColumn>
                <TableColumn>Estado</TableColumn>
                <TableColumn>Ubicación</TableColumn>
                <TableColumn>Vencimiento</TableColumn>
              </TableHeader>
              <TableBody
                emptyContent={
                  isLoading ? "Cargando..." : "No se encontraron insumos"
                }
                isLoading={isLoading}
              >
                {pageItems.map((instance) => (
                  <TableRow key={String(instance.id)}>
                    <TableCell className="font-medium">
                      {instance.id}
                    </TableCell>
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
                    <TableCell>{getStatusChip(instance.status)}</TableCell>
                    <TableCell className="text-foreground/70 text-sm">
                      {getLocationText(instance)}
                    </TableCell>
                    <TableCell className="text-foreground/70 text-sm">
                      {instance.expirationDate
                        ? new Date(instance.expirationDate).toLocaleDateString("es-AR")
                        : "-"}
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
    </div>
  );
}
