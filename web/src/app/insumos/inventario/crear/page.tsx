"use client";

import React from "react";
import { useRouter } from "next/navigation";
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
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  useDisclosure,
} from "@heroui/react";
import { FaPlus } from "react-icons/fa";
import PageHeader from "@/components/PageHeader";
import ItemForm from "@/components/ItemForm";
import { createInventoryInstance } from "@/services/inventoryInstances";
import { getItems } from "@/services/items";
import { getHeadquarters } from "@/services/headquarters";
import { getInstitutions } from "@/services/institutions";
import { getVolunteers } from "@/services/volunteers";
import { Item } from "@/types/item";
import { Headquarters } from "@/types/headquarters";
import { Institution } from "@/types/institution";
import { Volunteer } from "@/types/volunteer";
import { CreateInventoryInstanceRequest } from "@/types/inventoryInstance";

export default function CrearInventarioPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(true);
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

  // Modal de creación de item inline (crear el "padre" sin abandonar el form).
  const {
    isOpen: isItemModalOpen,
    onOpen: openItemModal,
    onClose: closeItemModal,
  } = useDisclosure();

  const applyItemSelection = (item: Item) => {
    setItemFK(String(item.id));
    const mode = item.trackingMode;
    if (mode === "serialized_single") {
      setRemainingQuantity("1");
    } else if (
      (mode === "serialized_pack" || mode === "serialized_volumetric") &&
      item.packSize != null
    ) {
      setRemainingQuantity(String(item.packSize));
    } else {
      setRemainingQuantity("");
    }
  };

  const handleItemCreated = (item: Item) => {
    setItems((prev) => [...prev, item]);
    applyItemSelection(item);
    closeItemModal();
  };

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    if (!mounted) return;

    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Cargar cada dato de forma independiente para que si uno falla, los otros sigan
        let itemsData: Item[] = [];
        let headquartersData: Headquarters[] = [];
        let institutionsData: Institution[] = [];
        let volunteersData: Volunteer[] = [];

        try {
          itemsData = await getItems();
        } catch (err) {
          console.error("Error al cargar items:", err);
        }

        try {
          headquartersData = await getHeadquarters();
          console.log("Headquarters cargadas:", headquartersData);
        } catch (err) {
          console.error("Error al cargar sedes:", err);
          // Mostrar error específico si falla
          if (err instanceof Error) {
            console.error("Error message:", err.message);
          }
        }

        try {
          institutionsData = await getInstitutions();
        } catch (err) {
          console.error("Error al cargar instituciones:", err);
        }

        try {
          volunteersData = await getVolunteers();
        } catch (err) {
          console.error("Error al cargar voluntarios:", err);
        }

        setItems(itemsData || []);
        setHeadquarters(headquartersData || []);
        setInstitutions(institutionsData || []);
        setVolunteers(volunteersData || []);

        // Logs para debugging
        console.log("Items cargados:", itemsData);
        console.log("Headquarters cargadas:", headquartersData);
        console.log("Institutions cargadas:", institutionsData);
        console.log("Volunteers cargados:", volunteersData);

        // Validar que haya al menos una opción de ubicación disponible.
        // (Los items ya no bloquean: se pueden crear inline desde este formulario.)
        if (headquartersData.length === 0 && institutionsData.length === 0 && volunteersData.length === 0) {
          setError("No hay sedes, instituciones ni voluntarios disponibles. Debes crear al menos uno antes de crear una instancia de inventario.");
        }
      } catch (err) {
        console.error("Error inesperado al cargar datos:", err);
        setError(
          "Error inesperado al cargar los datos. Por favor, recarga la página."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [mounted]);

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
    if (!isValid) return;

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
        // No incluir institutionFK ni volunteerFK en el objeto
      } else if (locationType === "institution") {
        data.institutionFK = locationId;
        // No incluir headquarterFK ni volunteerFK en el objeto
      } else if (locationType === "volunteer") {
        data.volunteerFK = locationId;
        // No incluir headquarterFK ni institutionFK en el objeto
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

      console.log("Enviando datos:", JSON.stringify(cleanData, null, 2));
      await createInventoryInstance(cleanData);
      router.push("/insumos?created=1");
    } catch (err) {
      console.error("Error completo:", err);
      const errorObj = err as { response?: { data?: { error?: string } }; message?: string };
      const errorMessage = errorObj.response?.data?.error || 
                          errorObj.message || 
                          "Error al crear la instancia de inventario. Inténtalo de nuevo.";
      setError(errorMessage);
      setSubmitting(false);
    }
  }

  if (!mounted || loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-foreground/60">Cargando...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Crear Instancia de Inventario"
        description="Agrega una nueva instancia de inventario."
        breadcrumb={[
          { label: "Insumos", href: "/insumos" },
          { label: "Nueva Instancia" },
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
              <h3 className="text-md font-semibold text-foreground">Información General</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2 flex items-end gap-2">
                  <Select
                    label="Item"
                    placeholder="Selecciona un item"
                    selectedKeys={itemFK ? new Set([itemFK]) : new Set()}
                    onSelectionChange={(keys) => {
                      const selected = Array.from(keys)[0] as string;
                      const item = items.find((i) => String(i.id) === selected);
                      if (item) {
                        applyItemSelection(item);
                      } else {
                        setItemFK("");
                        setRemainingQuantity("");
                      }
                    }}
                    isRequired
                    radius="lg"
                    className="flex-1"
                  >
                    {items.map((item) => {
                      const label = item.itemCategory
                        ? `${item.name} · ${item.itemCategory.name}`
                        : item.name;
                      return (
                        <SelectItem key={String(item.id)} textValue={label}>
                          {label}
                        </SelectItem>
                      );
                    })}
                  </Select>
                  <Button
                    type="button"
                    variant="flat"
                    radius="lg"
                    startContent={<FaPlus />}
                    onPress={openItemModal}
                  >
                    Nuevo item
                  </Button>
                </div>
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
                        <span className="font-medium text-foreground">Cantidad inicial:</span>
                        <span>1 {unit} (unidad individual)</span>
                      </div>
                    );
                  }
                  return (
                    <Input
                      type="number"
                      label={`Cantidad inicial (${unit})`}
                      placeholder={
                        item.trackingMode === "bulk"
                          ? "Ej: 100"
                          : item.packSize != null
                          ? String(item.packSize)
                          : "Ej: 1"
                      }
                      value={remainingQuantity}
                      onValueChange={setRemainingQuantity}
                      min={0}
                      radius="lg"
                      description={
                        item.trackingMode === "serialized_pack"
                          ? `Dosis disponibles en este blíster / pack (capacidad: ${item.packSize ?? "—"} ${unit})`
                          : item.trackingMode === "serialized_volumetric"
                          ? `Volumen restante en este envase (capacidad: ${item.packSize ?? "—"} ${unit})`
                          : `Unidades de este lote disponibles en stock`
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
              <h3 className="text-md font-semibold text-foreground">Medicamentos y Remedios</h3>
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
                  <Radio 
                    value="volunteer"
                    isDisabled={volunteers.length === 0}
                  >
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
                  selectedKeys={headquarterFK ? new Set([headquarterFK]) : new Set()}
                  onSelectionChange={(keys) => {
                    const selected = Array.from(keys)[0] as string;
                    console.log("Sede seleccionada:", selected);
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
                    <SelectItem key={String(hq.id)}>
                      {hq.name}
                    </SelectItem>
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
                  selectedKeys={institutionFK ? new Set([institutionFK]) : new Set()}
                  onSelectionChange={(keys) => {
                    const selected = Array.from(keys)[0] as string;
                    console.log("Institución seleccionada:", selected);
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
                    <SelectItem key={String(inst.id)}>
                      {inst.name}
                    </SelectItem>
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
                  selectedKeys={volunteerFK ? new Set([String(volunteerFK)]) : new Set()}
                  onSelectionChange={(keys) => {
                    const selected = Array.from(keys)[0] as string;
                    console.log("Voluntario seleccionado:", selected);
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
                          const selectedVol = volunteers.find((v) => String(v.id) === String(volunteerFK));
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
              <Button variant="light" radius="lg" onPress={() => router.back()}>
                Cancelar
              </Button>
              <Button
                color="primary"
                type="submit"
                isDisabled={!isValid}
                isLoading={submitting}
                radius="lg"
              >
                Crear instancia
              </Button>
            </div>
          </CardBody>
        </Card>
      </form>

      <Modal
        isOpen={isItemModalOpen}
        onClose={closeItemModal}
        size="3xl"
        scrollBehavior="inside"
        placement="center"
      >
        <ModalContent>
          <ModalHeader className="flex flex-col gap-1">
            Nuevo item
            <span className="text-sm font-normal text-foreground/60">
              El item define qué es este insumo y a qué categoría pertenece. Se
              seleccionará automáticamente al crearlo.
            </span>
          </ModalHeader>
          <ModalBody className="pb-6">
            <ItemForm
              showCard={false}
              submitLabel="Crear item y seleccionar"
              onCreated={handleItemCreated}
              onCancel={closeItemModal}
            />
          </ModalBody>
        </ModalContent>
      </Modal>
    </div>
  );
}

