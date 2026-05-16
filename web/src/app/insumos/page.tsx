"use client";

import React from "react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import SectionCard from "@/components/SectionCard";
import {
  Autocomplete,
  AutocompleteItem,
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
import {
  getInventoryInstances,
  getMyInventoryInstances,
  deleteInventoryInstance,
} from "@/services/inventoryInstances";
import { getHeadquarters } from "@/services/headquarters";
import { getInstitutions } from "@/services/institutions";
import { getVolunteers } from "@/services/volunteers";
import { InventoryInstance } from "@/types/inventoryInstance";
import { Headquarters } from "@/types/headquarters";
import { Institution } from "@/types/institution";
import { Volunteer } from "@/types/volunteer";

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
import { useAuthStore } from "@/stores/authStore";

type LocationType = "all" | "sede" | "institucion" | "voluntario";

function buildURL(
  query: string,
  statusFilter: string,
  locationType: LocationType,
  locationId: string,
): string {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (statusFilter !== "all") params.set("status", statusFilter);
  if (locationType !== "all") params.set("location_type", locationType);
  if (locationId) params.set("location_id", locationId);
  const str = params.toString();
  return str ? `/insumos?${str}` : "/insumos";
}

export default function InsumosPage() {
  const [lowStockOnly, setLowStockOnly] = React.useState(false);
  const searchParams = useSearchParams();
  const router = useRouter();
  const { hasRole } = useAuthStore();

  const isAdmin = hasRole("admin") || hasRole("inventory_admin");

  const [instances, setInstances] = React.useState<InventoryInstance[]>([]);
  // For non-admins: full scope loaded once for deriving filter options + client-side filtering
  const [allMyInstances, setAllMyInstances] = React.useState<InventoryInstance[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [page, setPage] = React.useState(1);
  const rowsPerPage = 10;

  const [isDeleteOpen, setIsDeleteOpen] = React.useState(false);
  const [itemToDelete, setItemToDelete] = React.useState<number | null>(null);

  // Filter state — initialized from URL
  const [query, setQuery] = React.useState(searchParams.get("q") ?? "");
  const [statusFilter, setStatusFilter] = React.useState(searchParams.get("status") ?? "all");
  const [locationType, setLocationType] = React.useState<LocationType>(
    (searchParams.get("location_type") as LocationType) ?? "all",
  );
  const [locationId, setLocationId] = React.useState(searchParams.get("location_id") ?? "");

  // Options for admin autocomplete (loaded from API)
  const [headquarters, setHeadquarters] = React.useState<Headquarters[]>([]);
  const [institutions, setInstitutions] = React.useState<Institution[]>([]);
  const [volunteers, setVolunteers] = React.useState<Volunteer[]>([]);

  const created = searchParams.get("created") === "1";

  // Admin: load all dropdown options from API
  React.useEffect(() => {
    if (!isAdmin) return;
    getHeadquarters().then(setHeadquarters).catch(console.error);
    getInstitutions().then(setInstitutions).catch(console.error);
    getVolunteers().then(setVolunteers).catch(console.error);
  }, [isAdmin]);

  // Non-admin: load full scope once to derive filter options
  React.useEffect(() => {
    if (isAdmin) return;
    getMyInventoryInstances()
      .then(setAllMyInstances)
      .catch(console.error);
  }, [isAdmin]);

  // Sync filters → URL
  React.useEffect(() => {
    const url = buildURL(query, statusFilter, locationType, locationId);
    router.replace(url, { scroll: false });
  }, [query, statusFilter, locationType, locationId]);

  // Admin: parse location FK params for API call
  const locationParams = React.useMemo(() => {
    const id = locationId ? parseInt(locationId, 10) : undefined;
    if (!id || isNaN(id)) return {};
    if (locationType === "sede") return { headquarterFK: id };
    if (locationType === "institucion") return { institutionFK: id };
    if (locationType === "voluntario") return { volunteerFK: id };
    return {};
  }, [locationType, locationId]);

  // Admin: fetch from server with all filters
  const fetchInstancesAdmin = React.useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await getInventoryInstances(
        query.trim() || undefined,
        statusFilter !== "all" ? statusFilter : undefined,
        (locationParams as { headquarterFK?: number }).headquarterFK,
        (locationParams as { institutionFK?: number }).institutionFK,
        (locationParams as { volunteerFK?: number }).volunteerFK,
      );
      setInstances(data);
      setError(null);
    } catch (err) {
      setError("No se pudieron cargar los insumos. Inténtalo de nuevo más tarde.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [query, statusFilter, locationParams]);

  // Non-admin: filter client-side from allMyInstances
  const filterInstancesUser = React.useCallback(() => {
    setIsLoading(true);
    let filtered = allMyInstances;

    if (query.trim()) {
      const q = query.trim().toLowerCase();
      filtered = filtered.filter(
        (i) =>
          i.item?.name?.toLowerCase().includes(q) ||
          i.lotNumber?.toLowerCase().includes(q) ||
          i.serialNumber?.toLowerCase().includes(q) ||
          i.item?.itemCategory?.name?.toLowerCase().includes(q),
      );
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((i) => i.status === statusFilter);
    }

    if (locationType !== "all" && locationId) {
      const id = parseInt(locationId, 10);
      if (!isNaN(id)) {
        if (locationType === "sede") filtered = filtered.filter((i) => i.headquarter?.id === id);
        if (locationType === "institucion") filtered = filtered.filter((i) => i.institution?.id === id);
        if (locationType === "voluntario") filtered = filtered.filter((i) => i.volunteer?.id === id);
      }
    }

    setInstances(filtered);
    setIsLoading(false);
  }, [allMyInstances, query, statusFilter, locationType, locationId]);

  React.useEffect(() => {
    if (!isAdmin) {
      filterInstancesUser();
      return;
    }
    const id = setTimeout(fetchInstancesAdmin, 300);
    return () => clearTimeout(id);
  }, [isAdmin, fetchInstancesAdmin, filterInstancesUser]);

  React.useEffect(() => {
    setPage(1);
  }, [query, statusFilter, locationType, locationId, lowStockOnly]);

  const filteredInstances = React.useMemo(() => {
    if (!lowStockOnly) return instances;
    return instances.filter(isLowStock);
  }, [instances, lowStockOnly]);

  const pages = Math.max(1, Math.ceil(filteredInstances.length / rowsPerPage));
  const pageItems = filteredInstances.slice((page - 1) * rowsPerPage, page * rowsPerPage);

  const handleDelete = async () => {
    if (itemToDelete === null) return;
    try {
      await deleteInventoryInstance(itemToDelete);
      await fetchInstancesAdmin();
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

  const handleLocationTypeChange = (keys: Iterable<React.Key>) => {
    const selected = Array.from(keys)[0] as LocationType;
    setLocationType(selected || "all");
    setLocationId("");
  };

  // For non-admins: derive unique locations from their full scope
  const myHQOptions = React.useMemo(() => {
    if (isAdmin) return [];
    const map = new Map<number, Headquarters>();
    allMyInstances.forEach((i) => {
      if (i.headquarter) map.set(i.headquarter.id, i.headquarter);
    });
    return Array.from(map.values());
  }, [isAdmin, allMyInstances]);

  const myInstOptions = React.useMemo(() => {
    if (isAdmin) return [];
    const map = new Map<number, Institution>();
    allMyInstances.forEach((i) => {
      if (i.institution) map.set(i.institution.id, i.institution);
    });
    return Array.from(map.values());
  }, [isAdmin, allMyInstances]);

  const myVolOptions = React.useMemo(() => {
    if (isAdmin) return [];
    const map = new Map<number, Volunteer>();
    allMyInstances.forEach((i) => {
      if (i.volunteer) map.set(i.volunteer.id, i.volunteer);
    });
    return Array.from(map.values());
  }, [isAdmin, allMyInstances]);

  const getStatusChip = (status: string) => {
    const statusMap: Record<
      string,
      { label: string; color: "default" | "primary" | "secondary" | "success" | "warning" | "danger" }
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
    if (instance.headquarter) return `Sede: ${instance.headquarter.name}`;
    if (instance.institution) return `Institución: ${instance.institution.name}`;
    if (instance.volunteer) return `Voluntario: ${instance.volunteer.volunteerNumber}`;
    return "Sin ubicación";
  };

  // Autocomplete options depending on admin vs non-admin
  const autocompleteItems = React.useMemo(() => {
    if (locationType === "sede") {
      const source = isAdmin ? headquarters : myHQOptions;
      return source.map((h) => ({ id: String(h.id), label: h.name }));
    }
    if (locationType === "institucion") {
      const source = isAdmin ? institutions : myInstOptions;
      return source.map((i) => ({ id: String(i.id), label: i.name }));
    }
    if (locationType === "voluntario") {
      const source = isAdmin ? volunteers : myVolOptions;
      return source.map((v) => ({
        id: String(v.id),
        label: v.user
          ? `${v.user.lastName}, ${v.user.name} (#${v.volunteerNumber})`
          : `#${v.volunteerNumber}`,
      }));
    }
    return [];
  }, [locationType, isAdmin, headquarters, institutions, volunteers, myHQOptions, myInstOptions, myVolOptions]);

  // For non-admins: only show location types that have instances
  const availableLocationTypes = React.useMemo(() => {
    if (isAdmin) return null; // show all
    const types: Array<{ key: LocationType; label: string }> = [{ key: "all", label: "Todos" }];
    if (myHQOptions.length > 0) types.push({ key: "sede", label: "Sede" });
    if (myInstOptions.length > 0) types.push({ key: "institucion", label: "Institución" });
    if (myVolOptions.length > 0) types.push({ key: "voluntario", label: "Voluntario" });
    return types;
  }, [isAdmin, myHQOptions, myInstOptions, myVolOptions]);

  const autocompleteLabel: Record<LocationType, string> = {
    all: "",
    sede: "Sede",
    institucion: "Institución",
    voluntario: "Voluntario",
  };

  const showLocationFilter =
    isAdmin || (availableLocationTypes !== null && availableLocationTypes.length > 1);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Insumos"
        description="Inventario y gestión de insumos."
        actions={
          <div className="flex gap-2">
            {isAdmin && (
              <>
                <Button as={Link} href="/insumos/categorias" variant="flat" radius="lg">
                  Categorías
                </Button>
                <Button as={Link} href="/insumos/items" variant="flat" radius="lg">
                  Items
                </Button>
                <Button as={Link} href="/insumos/pedidos" variant="flat" radius="lg">
                  Pedidos
                </Button>
              </>
            )}
            <Button as={Link} href="/insumos/trazabilidad" variant="flat" radius="lg">
              Trazabilidad
            </Button>
            {isAdmin && (
              <Button
                as={Link}
                href="/insumos/inventario/crear"
                color="primary"
                radius="lg"
                startContent={<FaPlus />}
              >
                Agregar insumo
              </Button>
            )}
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
          <CardBody className="text-success-700">Insumo creado correctamente.</CardBody>
        </Card>
      )}

      <SectionCard>
        <div className="flex flex-col gap-3">
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center">
            <Input
              value={query}
              onValueChange={setQuery}
              startContent={<span className="text-foreground/60"><FaSearch /></span>}
              placeholder="Buscar insumo..."
              aria-label="Buscar insumos"
              radius="lg"
              className="flex-1"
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

          {showLocationFilter && (
            <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center">
              <Select
                label="Filtrar por"
                selectedKeys={new Set([locationType])}
                onSelectionChange={handleLocationTypeChange}
                radius="lg"
                className="w-full md:w-52"
              >
                {(availableLocationTypes ?? [
                  { key: "all", label: "Todos" },
                  { key: "sede", label: "Sede" },
                  { key: "institucion", label: "Institución" },
                  { key: "voluntario", label: "Voluntario" },
                ]).map((opt) => (
                  <SelectItem key={opt.key}>{opt.label}</SelectItem>
                ))}
              </Select>

              {locationType !== "all" && (
                <Autocomplete
                  label={autocompleteLabel[locationType]}
                  placeholder={`Buscar ${autocompleteLabel[locationType].toLowerCase()}...`}
                  selectedKey={locationId || null}
                  onSelectionChange={(key) => setLocationId(key ? String(key) : "")}
                  radius="lg"
                  className="flex-1"
                  isClearable
                >
                  {autocompleteItems.map((item) => (
                    <AutocompleteItem key={item.id}>{item.label}</AutocompleteItem>
                  ))}
                </Autocomplete>
              )}
            </div>
          )}
        </div>

        <Divider className="my-4" />

        {instances.length === 0 && !isLoading ? (
          <EmptyState
            title="No hay insumos disponibles"
            description={
              isAdmin
                ? "Crea tu primer insumo para comenzar a gestionar el inventario."
                : "No tenés insumos asignados ni ubicaciones bajo tu responsabilidad."
            }
            action={
              isAdmin
                ? { label: "Agregar insumo", href: "/insumos/inventario/crear" }
                : undefined
            }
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
                emptyContent={isLoading ? "Cargando..." : "No se encontraron insumos"}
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
                        ? new Date(instance.expirationDate).toLocaleDateString("es-AR")
                        : "-"}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2 justify-end">
                        <Tooltip content="Ver detalles">
                          <Button
                            size="sm"
                            variant="flat"
                            radius="lg"
                            onPress={() => router.push(`/insumos/inventario/${instance.id}`)}
                            isIconOnly
                          >
                            <FaEye />
                          </Button>
                        </Tooltip>
                        {isAdmin && (
                          <>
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
                          </>
                        )}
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

      {isAdmin && (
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
      )}
    </div>
  );
}
