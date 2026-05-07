"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Button,
  Card,
  CardBody,
  Divider,
  Input,
  Select,
  SelectItem,
  RadioGroup,
  Radio,
  Spinner,
} from "@heroui/react";
import PageHeader from "@/components/PageHeader";
import {
  getInventoryInstanceById,
  updateInventoryInstance,
} from "@/services/inventoryInstances";
import { getItems } from "@/services/items";
import { getHeadquarters } from "@/services/headquarters";
import { getInstitutions } from "@/services/institutions";
import { getVolunteers } from "@/services/volunteers";
import { InventoryInstance, CreateInventoryInstanceRequest } from "@/types/inventoryInstance";
import { Item } from "@/types/item";
import { Headquarters } from "@/types/headquarters";
import { Institution } from "@/types/institution";
import { Volunteer } from "@/types/volunteer";

export default function EditarInventarioPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [loading, setLoading] = React.useState(true);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [instance, setInstance] = React.useState<InventoryInstance | null>(
    null,
  );
  const [mounted, setMounted] = React.useState(false);

  const [itemFK, setItemFK] = React.useState<string>("");
  const [remainingQuantity, setRemainingQuantity] = React.useState<string>("");
  const [lotNumber, setLotNumber] = React.useState("");
  const [serialNumber, setSerialNumber] = React.useState("");
  const [expirationDate, setExpirationDate] = React.useState("");
  const [lastMaintenance, setLastMaintenance] = React.useState("");
  const [nextMaintenance, setNextMaintenance] = React.useState("");
  const [locationType, setLocationType] = React.useState<string>("");
  const [headquarterFK, setHeadquarterFK] = React.useState<string>("");
  const [institutionFK, setInstitutionFK] = React.useState<string>("");
  const [volunteerFK, setVolunteerFK] = React.useState<string>("");
  const [status, setStatus] = React.useState("available");

  const [items, setItems] = React.useState<Item[]>([]);
  const [headquarters, setHeadquarters] = React.useState<Headquarters[]>([]);
  const [institutions, setInstitutions] = React.useState<Institution[]>([]);
  const [volunteers, setVolunteers] = React.useState<Volunteer[]>([]);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    if (!mounted || !id) return;

    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Cargar la instancia y los datos necesarios
        const [instanceData, itemsData, headquartersData, institutionsData, volunteersData] =
          await Promise.all([
            getInventoryInstanceById(parseInt(id)),
            getItems().catch(() => []),
            getHeadquarters().catch(() => []),
            getInstitutions().catch(() => []),
            getVolunteers().catch(() => []),
          ]);

        setInstance(instanceData);
        setItems(itemsData || []);
        setHeadquarters(headquartersData || []);
        setInstitutions(institutionsData || []);
        setVolunteers(volunteersData || []);

        // Pre-llenar los campos con los datos existentes
        setItemFK(String(instanceData.itemFK));
        setLotNumber(instanceData.lotNumber);
        setSerialNumber(instanceData.serialNumber);
        setStatus(instanceData.status);
        if (instanceData.remainingQuantity != null) {
          setRemainingQuantity(String(instanceData.remainingQuantity));
        }

        // Formatear fechas para inputs de tipo date (YYYY-MM-DD)
        if (instanceData.expirationDate) {
          const expDate = new Date(instanceData.expirationDate);
          setExpirationDate(expDate.toISOString().split("T")[0]);
        }
        if (instanceData.lastMaintenance) {
          const lastMaint = new Date(instanceData.lastMaintenance);
          setLastMaintenance(lastMaint.toISOString().split("T")[0]);
        }
        if (instanceData.nextMaintenance) {
          const nextMaint = new Date(instanceData.nextMaintenance);
          setNextMaintenance(nextMaint.toISOString().split("T")[0]);
        }

        // Determinar el tipo de ubicación y establecer los valores
        if (instanceData.headquarterFK) {
          setLocationType("headquarter");
          setHeadquarterFK(String(instanceData.headquarterFK));
        } else if (instanceData.institutionFK) {
          setLocationType("institution");
          setInstitutionFK(String(instanceData.institutionFK));
        } else if (instanceData.volunteerFK) {
          setLocationType("volunteer");
          setVolunteerFK(String(instanceData.volunteerFK));
        }
      } catch (err: unknown) {
        const apiError = err as { response?: { data?: { error?: string } } };
        setError(
          apiError.response?.data?.error ||
            "Error al cargar la instancia de inventario. Inténtalo de nuevo."
        );
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [mounted, id]);

  const getSelectedLocationId = (): number | undefined => {
    if (locationType === "headquarter" && headquarterFK) {
      return parseInt(headquarterFK);
    }
    if (locationType === "institution" && institutionFK) {
      return parseInt(institutionFK);
    }
    if (locationType === "volunteer" && volunteerFK) {
      return parseInt(volunteerFK);
    }
    return undefined;
  };

  const isValid =
    itemFK !== "" &&
    lotNumber.trim().length > 0 &&
    serialNumber.trim().length > 0 &&
    locationType !== "" &&
    getSelectedLocationId() !== undefined;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isValid || !instance) return;

    setSubmitting(true);
    setError(null);

    try {
      const locationId = getSelectedLocationId();
      if (!locationId) {
        setError("Debes seleccionar una ubicación válida.");
        setSubmitting(false);
        return;
      }

      const data: CreateInventoryInstanceRequest = {
        itemFK: parseInt(itemFK),
        lotNumber: lotNumber.trim(),
        serialNumber: serialNumber.trim(),
        status,
      };

      // Formatear fechas correctamente (formato ISO completo)
      if (expirationDate) {
        const expDate = new Date(expirationDate + "T00:00:00Z");
        data.expirationDate = expDate.toISOString();
      }
      if (lastMaintenance) {
        const lastMaint = new Date(lastMaintenance + "T00:00:00Z");
        data.lastMaintenance = lastMaint.toISOString();
      }
      if (nextMaintenance) {
        const nextMaint = new Date(nextMaintenance + "T00:00:00Z");
        data.nextMaintenance = nextMaint.toISOString();
      }

      // Establecer la ubicación correspondiente (solo incluir el que corresponde)
      if (locationType === "headquarter") {
        data.headquarterFK = locationId;
        // No incluir institutionFK ni volunteerFK
      } else if (locationType === "institution") {
        data.institutionFK = locationId;
        // No incluir headquarterFK ni volunteerFK
      } else if (locationType === "volunteer") {
        data.volunteerFK = locationId;
        // No incluir headquarterFK ni institutionFK
      }

      // Limpiar el objeto para no enviar campos undefined
      const selectedItem = items.find((i) => String(i.id) === itemFK);
      const cleanData: CreateInventoryInstanceRequest = {
        itemFK: data.itemFK,
        lotNumber: data.lotNumber,
        serialNumber: data.serialNumber,
        status: data.status,
      };

      if (selectedItem?.trackingMode === "serialized_single") {
        cleanData.remainingQuantity = 1;
      } else if (remainingQuantity !== "") {
        const parsed = parseFloat(remainingQuantity);
        if (!isNaN(parsed)) cleanData.remainingQuantity = parsed;
      }

      if (data.expirationDate) cleanData.expirationDate = data.expirationDate;
      if (data.lastMaintenance) cleanData.lastMaintenance = data.lastMaintenance;
      if (data.nextMaintenance) cleanData.nextMaintenance = data.nextMaintenance;
      if (data.headquarterFK) cleanData.headquarterFK = data.headquarterFK;
      if (data.institutionFK) cleanData.institutionFK = data.institutionFK;
      if (data.volunteerFK) cleanData.volunteerFK = data.volunteerFK;

      await updateInventoryInstance(instance.id, cleanData);
      router.push(`/insumos/inventario/${instance.id}?updated=1`);
    } catch (err: unknown) {
      console.error("Error completo:", err);
      const apiError = err as { response?: { data?: { error?: string } }; message?: string };
      const errorMessage =
        apiError.response?.data?.error ||
        apiError.message ||
        "Error al actualizar la instancia de inventario. Inténtalo de nuevo.";
      setError(errorMessage);
      setSubmitting(false);
    }
  }

  if (!mounted || loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error && !instance) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Error"
          description="No se pudo cargar la instancia de inventario"
          breadcrumb={[
            { label: "Insumos", href: "/insumos" },
            { label: "Editar" },
          ]}
        />
        <div className="text-center text-danger">{error}</div>
      </div>
    );
  }

  if (!instance) {
    return null;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Editar Insumo #${instance.id}`}
        description="Modificar los detalles del insumo"
        breadcrumb={[
          { label: "Insumos", href: "/insumos" },
          {
            label: `Insumo #${instance.id}`,
            href: `/insumos/inventario/${instance.id}`,
          },
          { label: "Editar" },
        ]}
      />

      {error && (
        <Card className="bg-danger-50 border border-danger-200">
          <CardBody className="text-danger-700">{error}</CardBody>
        </Card>
      )}

      <form onSubmit={onSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="md:col-span-2 border border-foreground/10">
          <CardBody className="space-y-6">
            {/* Información General */}
            <div className="space-y-4">
              <h3 className="text-md font-semibold text-foreground">
                Información General
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Select
                  label="Item"
                  placeholder="Selecciona un item"
                  selectedKeys={itemFK ? new Set([itemFK]) : new Set()}
                  onSelectionChange={(keys) => {
                    const selected = Array.from(keys)[0] as string;
                    setItemFK(selected || "");
                  }}
                  isRequired
                  radius="lg"
                  className="md:col-span-2"
                >
                  {items.map((item) => (
                    <SelectItem key={String(item.id)}>
                      {item.name}
                    </SelectItem>
                  ))}
                </Select>
                <Input
                  label="Número de lote"
                  placeholder="Ej: LOT-2024-001"
                  value={lotNumber}
                  onValueChange={setLotNumber}
                  isRequired
                  radius="lg"
                />
                <Input
                  label="Número de serie"
                  placeholder="Ej: SN-123456"
                  value={serialNumber}
                  onValueChange={setSerialNumber}
                  isRequired
                  radius="lg"
                />
                {(() => {
                  const item = items.find((i) => String(i.id) === itemFK);
                  if (!item) return null;
                  const unit = item.unitOfMeasure || "unidad";
                  if (item.trackingMode === "serialized_single") {
                    return (
                      <div className="flex items-center gap-2 px-1 py-2 rounded-lg bg-default-100 text-sm text-foreground/70 md:col-span-2">
                        <span className="font-medium text-foreground">Cantidad:</span>
                        <span>1 {unit} (unidad individual — no editable)</span>
                      </div>
                    );
                  }
                  return (
                    <Input
                      type="number"
                      label={`Cantidad restante (${unit})`}
                      placeholder="Ej: 20"
                      value={remainingQuantity}
                      onValueChange={setRemainingQuantity}
                      min={0}
                      radius="lg"
                      description={
                        item.trackingMode === "serialized_pack"
                          ? `Dosis restantes (capacidad del pack: ${item.packSize ?? "—"} ${unit})`
                          : item.trackingMode === "serialized_volumetric"
                          ? `Volumen restante (capacidad del envase: ${item.packSize ?? "—"} ${unit})`
                          : `Unidades restantes en stock`
                      }
                      className="md:col-span-2"
                    />
                  );
                })()}
              </div>
            </div>

            <Divider />

            {/* Información para Medicamentos y Remedios */}
            <div className="space-y-4">
              <h3 className="text-md font-semibold text-foreground">
                Medicamentos y Remedios
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  type="date"
                  label="Fecha de vencimiento"
                  placeholder="Seleccionar fecha"
                  value={expirationDate}
                  onValueChange={setExpirationDate}
                  radius="lg"
                  description="Aplicable para medicamentos y remedios"
                />
              </div>
            </div>

            <Divider />

            {/* Información para Equipos */}
            <div className="space-y-4">
              <h3 className="text-md font-semibold text-foreground">Equipos</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  type="date"
                  label="Último mantenimiento"
                  placeholder="Seleccionar fecha"
                  value={lastMaintenance}
                  onValueChange={setLastMaintenance}
                  radius="lg"
                  description="Aplicable para equipos"
                />
                <Input
                  type="date"
                  label="Próximo mantenimiento"
                  placeholder="Seleccionar fecha"
                  value={nextMaintenance}
                  onValueChange={setNextMaintenance}
                  radius="lg"
                  description="Aplicable para equipos"
                />
                <Select
                  label="Estado"
                  selectedKeys={new Set([status])}
                  onSelectionChange={(keys) => {
                    const selected = Array.from(keys)[0] as string;
                    setStatus(selected || "available");
                  }}
                  radius="lg"
                  description="Aplicable para equipos"
                  className="md:col-span-2"
                >
                  <SelectItem key="available">Disponible</SelectItem>
                  <SelectItem key="in_use">En uso</SelectItem>
                  <SelectItem key="maintenance">En mantenimiento</SelectItem>
                  <SelectItem key="expired">Vencido</SelectItem>
                  <SelectItem key="damaged">Dañado</SelectItem>
                </Select>
              </div>
            </div>

            <Divider />

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Ubicación <span className="text-danger">*</span>
                </label>
                <RadioGroup
                  value={locationType}
                  onValueChange={(value) => {
                    setLocationType(value);
                    // Limpiar selecciones anteriores cuando cambia el tipo
                    setHeadquarterFK("");
                    setInstitutionFK("");
                    setVolunteerFK("");
                  }}
                  orientation="horizontal"
                >
                  <Radio
                    value="headquarter"
                    isDisabled={headquarters.length === 0}
                  >
                    Sede {headquarters.length === 0 && "(No disponible)"}
                  </Radio>
                  <Radio
                    value="institution"
                    isDisabled={institutions.length === 0}
                  >
                    Institución {institutions.length === 0 && "(No disponible)"}
                  </Radio>
                  <Radio value="volunteer" isDisabled={volunteers.length === 0}>
                    Voluntario {volunteers.length === 0 && "(No disponible)"}
                  </Radio>
                </RadioGroup>
              </div>

              {locationType === "headquarter" && (
                <Select
                  label="Sede"
                  placeholder={
                    headquarters.length === 0
                      ? "No hay sedes disponibles"
                      : "Selecciona una sede"
                  }
                  selectedKeys={
                    headquarterFK ? new Set([headquarterFK]) : new Set()
                  }
                  onSelectionChange={(keys) => {
                    const selected = Array.from(keys)[0] as string;
                    setHeadquarterFK(selected || "");
                  }}
                  isRequired
                  isDisabled={headquarters.length === 0}
                  radius="lg"
                  description={
                    headquarters.length === 0
                      ? "Debes crear al menos una sede primero"
                      : `${headquarters.length} sede(s) disponible(s)`
                  }
                >
                  {headquarters.map((hq) => (
                    <SelectItem key={String(hq.id)}>{hq.name}</SelectItem>
                  ))}
                </Select>
              )}

              {locationType === "institution" && (
                <Select
                  label="Institución"
                  placeholder={
                    institutions.length === 0
                      ? "No hay instituciones disponibles"
                      : "Selecciona una institución"
                  }
                  selectedKeys={
                    institutionFK ? new Set([institutionFK]) : new Set()
                  }
                  onSelectionChange={(keys) => {
                    const selected = Array.from(keys)[0] as string;
                    setInstitutionFK(selected || "");
                  }}
                  isRequired
                  isDisabled={institutions.length === 0}
                  radius="lg"
                  description={
                    institutions.length === 0
                      ? "Debes crear al menos una institución primero"
                      : `${institutions.length} institución(es) disponible(s)`
                  }
                >
                  {institutions.map((inst) => (
                    <SelectItem key={String(inst.id)}>{inst.name}</SelectItem>
                  ))}
                </Select>
              )}

              {locationType === "volunteer" && (
                <Select
                  label="Voluntario"
                  placeholder={
                    volunteers.length === 0
                      ? "No hay voluntarios disponibles"
                      : volunteerFK
                      ? undefined
                      : "Selecciona un voluntario"
                  }
                  selectedKeys={
                    volunteerFK ? new Set([String(volunteerFK)]) : new Set()
                  }
                  onSelectionChange={(keys) => {
                    const selected = Array.from(keys)[0] as string;
                    setVolunteerFK(selected || "");
                  }}
                  isRequired
                  isDisabled={volunteers.length === 0}
                  radius="lg"
                  description={
                    volunteers.length === 0
                      ? "Debes crear al menos un voluntario primero"
                      : volunteerFK
                      ? (() => {
                          const selectedVol = volunteers.find(
                            (v) => String(v.id) === String(volunteerFK)
                          );
                          return selectedVol
                            ? `Seleccionado: ${selectedVol.volunteerNumber} - ${selectedVol.user?.name || ""} ${selectedVol.user?.lastName || ""}`
                            : `${volunteers.length} voluntario(s) disponible(s)`;
                        })()
                      : `${volunteers.length} voluntario(s) disponible(s)`
                  }
                >
                  {volunteers.map((vol) => {
                    const displayText = `${vol.volunteerNumber} - ${vol.user?.name || ""} ${vol.user?.lastName || ""}`.trim();
                    return (
                      <SelectItem key={String(vol.id)} textValue={displayText}>
                        {displayText}
                      </SelectItem>
                    );
                  })}
                </Select>
              )}
            </div>

            <Divider />

            <div className="flex items-center justify-between">
              <Button
                variant="light"
                radius="lg"
                onPress={() => router.push(`/insumos/inventario/${instance.id}`)}
              >
                Cancelar
              </Button>
              <Button
                color="primary"
                type="submit"
                isDisabled={!isValid}
                isLoading={submitting}
                radius="lg"
              >
                Guardar cambios
              </Button>
            </div>
          </CardBody>
        </Card>
      </form>
    </div>
  );
}

