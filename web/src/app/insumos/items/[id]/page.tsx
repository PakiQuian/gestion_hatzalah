"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Button,
  Card,
  CardBody,
  Input,
  Select,
  SelectItem,
  Switch,
  Divider,
  Spinner,
} from "@heroui/react";
import PageHeader from "@/components/PageHeader";
import SectionCard from "@/components/SectionCard";
import { getItemById, updateItem } from "@/services/items";
import { getItemCategories } from "@/services/itemCategories";
import { Item, TrackingMode, TRACKING_MODE_LABELS } from "@/types/item";
import { ItemCategory } from "@/types/itemCategory";

const TRACKING_MODE_OPTIONS: TrackingMode[] = [
  "serialized_single",
  "serialized_pack",
  "serialized_volumetric",
  "bulk",
];

export default function ItemDetallePage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [loading, setLoading] = React.useState(true);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [item, setItem] = React.useState<Item | null>(null);
  const [categories, setCategories] = React.useState<ItemCategory[]>([]);

  const [name, setName] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [itemCategoryFK, setItemCategoryFK] = React.useState<string>("");
  const [isTraceable, setIsTraceable] = React.useState(false);
  const [requiresMaintenance, setRequiresMaintenance] = React.useState(false);
  const [maintenanceIntervalDays, setMaintenanceIntervalDays] = React.useState("");

  const [trackingMode, setTrackingMode] =
    React.useState<TrackingMode>("serialized_single");
  const [unitOfMeasure, setUnitOfMeasure] = React.useState("unit");
  const [packSize, setPackSize] = React.useState("");
  const [containerUnit, setContainerUnit] = React.useState("");
  const [lowStockThreshold, setLowStockThreshold] = React.useState("");

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [itemData, categoriesData] = await Promise.all([
          getItemById(parseInt(id)),
          getItemCategories(),
        ]);
        setItem(itemData);
        setCategories(categoriesData);
        
        setName(itemData.name);
        setDescription(itemData.description);
        setItemCategoryFK(String(itemData.itemCategoryFK));
        setIsTraceable(itemData.isTraceable);
        setRequiresMaintenance(itemData.requiresMaintenance);
        setMaintenanceIntervalDays(
          itemData.requiresMaintenance
            ? String(itemData.maintenanceIntervalDays)
            : ""
        );
        setTrackingMode(itemData.trackingMode ?? "serialized_single");
        setUnitOfMeasure(itemData.unitOfMeasure ?? "unit");
        setPackSize(
          itemData.packSize != null ? String(itemData.packSize) : ""
        );
        setContainerUnit(itemData.containerUnit ?? "");
        setLowStockThreshold(
          itemData.lowStockThreshold != null
            ? String(itemData.lowStockThreshold)
            : ""
        );
      } catch (err: unknown) {
        setError("Error al cargar el item");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const showsPackSize =
    trackingMode === "serialized_pack" || trackingMode === "serialized_volumetric";
  const showsContainerUnit =
    trackingMode === "serialized_pack" || trackingMode === "serialized_volumetric";

  const isValid =
    name.trim().length > 0 &&
    description.trim().length > 0 &&
    itemCategoryFK !== "" &&
    unitOfMeasure.trim().length > 0 &&
    (!showsPackSize || (packSize !== "" && parseFloat(packSize) > 0)) &&
    (!requiresMaintenance ||
      (maintenanceIntervalDays !== "" && parseInt(maintenanceIntervalDays) > 0));

  const onSave = async () => {
    if (!isValid) return;

    setSubmitting(true);
    setError(null);

    try {
      await updateItem(parseInt(id), {
        name: name.trim(),
        description: description.trim(),
        itemCategoryFK: parseInt(itemCategoryFK),
        isTraceable,
        requiresMaintenance,
        maintenanceIntervalDays: requiresMaintenance
          ? parseInt(maintenanceIntervalDays)
          : 0,
        trackingMode,
        unitOfMeasure: unitOfMeasure.trim(),
        packSize: showsPackSize ? parseFloat(packSize) : null,
        containerUnit: showsContainerUnit && containerUnit.trim() !== "" ? containerUnit.trim() : null,
        lowStockThreshold:
          lowStockThreshold === "" ? null : parseFloat(lowStockThreshold),
      });
      router.push("/insumos/items?updated=1");
    } catch (err: unknown) {
      const apiError = err as { response?: { data?: { error?: string } } };
      setError(
        apiError.response?.data?.error ||
          "Error al actualizar el item. Inténtalo de nuevo."
      );
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error && !item) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Error"
          description="No se pudo cargar el item"
          breadcrumb={[
            { label: "Insumos", href: "/insumos" },
            { label: "Items", href: "/insumos/items" },
            { label: "Detalle" },
          ]}
        />
        <div className="text-center text-danger">{error}</div>
      </div>
    );
  }

  if (!item) {
    return null;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={item.name}
        description={`Item #${item.id}`}
        breadcrumb={[
          { label: "Insumos", href: "/insumos" },
          { label: "Items", href: "/insumos/items" },
          { label: "Detalle" },
        ]}
      />

      {error && (
        <Card className="bg-danger-50 border border-danger-200">
          <CardBody className="text-danger-700">{error}</CardBody>
        </Card>
      )}

      <SectionCard title="Información del item">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Nombre del item"
            placeholder="Ej: Paracetamol 500mg"
            value={name}
            onValueChange={setName}
            isRequired
            radius="lg"
            className="md:col-span-2"
          />
          <div className="md:col-span-2">
            <Input
              label="Descripción"
              placeholder="Descripción detallada del item"
              value={description}
              onValueChange={setDescription}
              isRequired
              radius="lg"
            />
          </div>
          <Select
            label="Categoría"
            placeholder="Selecciona una categoría"
            selectedKeys={itemCategoryFK ? [itemCategoryFK] : []}
            onSelectionChange={(keys) => {
              const selected = Array.from(keys)[0] as string;
              setItemCategoryFK(selected || "");
            }}
            isRequired
            radius="lg"
          >
            {categories.map((category) => (
              <SelectItem key={String(category.id)}>
                {category.name}
              </SelectItem>
            ))}
          </Select>
          <div className="md:col-span-2 flex gap-4">
            <Switch
              isSelected={isTraceable}
              onValueChange={setIsTraceable}
            >
              Rastreable
            </Switch>
            <Switch
              isSelected={requiresMaintenance}
              onValueChange={setRequiresMaintenance}
            >
              Requiere mantenimiento
            </Switch>
          </div>
          {requiresMaintenance && (
            <Input
              type="number"
              label="Intervalo de mantenimiento (días)"
              placeholder="Ej: 30"
              value={maintenanceIntervalDays}
              onValueChange={setMaintenanceIntervalDays}
              isRequired={requiresMaintenance}
              min={1}
              radius="lg"
              description="Número de días entre mantenimientos"
            />
          )}
        </div>

        <Divider className="my-4" />

        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Modo de medición y stock</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select
              label="Modo de medición"
              selectedKeys={[trackingMode]}
              onSelectionChange={(keys) => {
                const selected = Array.from(keys)[0] as TrackingMode;
                if (selected) setTrackingMode(selected);
              }}
              isRequired
              radius="lg"
            >
              {TRACKING_MODE_OPTIONS.map((mode) => (
                <SelectItem key={mode}>
                  {TRACKING_MODE_LABELS[mode]}
                </SelectItem>
              ))}
            </Select>
            <Input
              label="Unidad de medida"
              placeholder="Ej: pastilla, ml, unidad, venda"
              value={unitOfMeasure}
              onValueChange={setUnitOfMeasure}
              isRequired
              radius="lg"
              description="Cómo se cuenta este item al consumirlo."
            />
            {showsPackSize && (
              <Input
                type="number"
                label={
                  trackingMode === "serialized_pack"
                    ? "Dosis por pack"
                    : "Capacidad por instancia"
                }
                placeholder={
                  trackingMode === "serialized_pack" ? "Ej: 30" : "Ej: 250"
                }
                value={packSize}
                onValueChange={setPackSize}
                isRequired={showsPackSize}
                min={0}
                step="0.01"
                radius="lg"
                description={
                  trackingMode === "serialized_pack"
                    ? "Cantidad de dosis dentro de cada pack al recibirlo."
                    : "Volumen total al recibirlo (en la unidad elegida)."
                }
              />
            )}
            {showsContainerUnit && (
              <Input
                label="Unidad de envase"
                placeholder={
                  trackingMode === "serialized_pack" ? "Ej: blíster, caja" : "Ej: vial, ampolla, frasco"
                }
                value={containerUnit}
                onValueChange={setContainerUnit}
                radius="lg"
                description="Cómo se piden y transfieren los envases completos (ej. blíster, vial)."
              />
            )}
            <Input
              type="number"
              label="Umbral de stock bajo"
              placeholder="Opcional"
              value={lowStockThreshold}
              onValueChange={setLowStockThreshold}
              min={0}
              step="0.01"
              radius="lg"
              description="Cuando el stock cae a/por debajo de este valor se emite una alerta."
            />
          </div>
        </div>

        <Divider className="my-4" />

        <div className="flex justify-end">
          <Button
            color="primary"
            radius="lg"
            onPress={onSave}
            isLoading={submitting}
            isDisabled={!isValid}
          >
            Guardar cambios
          </Button>
        </div>
      </SectionCard>
    </div>
  );
}

