"use client";

import React from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import SectionCard from "@/components/SectionCard";
import {
  Button,
  Chip,
  Spinner,
  Card,
  CardBody,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
} from "@heroui/react";
import Link from "next/link";
import { getInventoryInstanceById } from "@/services/inventoryInstances";
import { getConsumptionLogs } from "@/services/consumptionLogs";
import { InventoryInstance } from "@/types/inventoryInstance";
import { ConsumptionLog } from "@/types/consumptionLog";
import {
  formatArgentinaDateTime,
  formatArgentinaDateTimeFull,
} from "@/utils/dateHelpers";
import {
  FaBox,
  FaTag,
  FaBarcode,
  FaCalendarAlt,
  FaWrench,
  FaMapMarkerAlt,
  FaInfoCircle,
  FaCheckCircle,
  FaExclamationTriangle,
  FaTimesCircle,
  FaUser,
  FaHistory,
} from "react-icons/fa";

export default function InventarioDetallePage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = params?.id as string;

  const updated = searchParams.get("updated") === "1";

  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [instance, setInstance] = React.useState<InventoryInstance | null>(null);
  const [consumptionLogs, setConsumptionLogs] = React.useState<ConsumptionLog[]>([]);
  const [logsLoading, setLogsLoading] = React.useState(false);

  React.useEffect(() => {
    const fetchInstance = async () => {
      try {
        const data = await getInventoryInstanceById(parseInt(id));
        setInstance(data);
      } catch (err: unknown) {
        setError("Error al cargar el insumo");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    const fetchLogs = async () => {
      try {
        setLogsLoading(true);
        const data = await getConsumptionLogs({ instance_fk: parseInt(id) });
        setConsumptionLogs(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLogsLoading(false);
      }
    };

    if (id) {
      fetchInstance();
      fetchLogs();
    }
  }, [id]);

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
        icon: React.ReactNode;
      }
    > = {
      available: {
        label: "Disponible",
        color: "success",
        icon: <FaCheckCircle />,
      },
      in_use: { label: "En uso", color: "primary", icon: <FaBox /> },
      maintenance: {
        label: "En mantenimiento",
        color: "warning",
        icon: <FaWrench />,
      },
      expired: {
        label: "Vencido",
        color: "danger",
        icon: <FaExclamationTriangle />,
      },
      damaged: {
        label: "Dañado",
        color: "danger",
        icon: <FaTimesCircle />,
      },
    };

    const statusInfo =
      statusMap[status] || { label: status, color: "default", icon: null };
    return (
      <Chip
        color={statusInfo.color}
        variant="flat"
        size="lg"
        startContent={statusInfo.icon}
      >
        {statusInfo.label}
      </Chip>
    );
  };

  const getLocationText = (instance: InventoryInstance) => {
    if (instance.headquarter) {
      return {
        type: "Sede",
        name: instance.headquarter.name,
        icon: <FaMapMarkerAlt />,
      };
    }
    if (instance.institution) {
      return {
        type: "Institución",
        name: instance.institution.name,
        icon: <FaMapMarkerAlt />,
      };
    }
    if (instance.volunteer) {
      return {
        type: "Voluntario",
        name: `#${instance.volunteer.volunteerNumber}`,
        icon: <FaMapMarkerAlt />,
      };
    }
    return { type: "Sin ubicación", name: "", icon: null };
  };

  if (loading) {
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
          description="No se pudo cargar el insumo"
          breadcrumb={[
            { label: "Insumos", href: "/insumos" },
            { label: "Detalle" },
          ]}
        />
        <div className="text-center text-danger">{error}</div>
      </div>
    );
  }

  if (!instance) {
    return null;
  }

  const location = getLocationText(instance);

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Insumo #${instance.id}`}
        description={`Detalles completos del insumo`}
        breadcrumb={[
          { label: "Insumos", href: "/insumos" },
          { label: "Detalle" },
        ]}
        actions={
          <div className="flex gap-2 items-center">
            {getStatusChip(instance.status)}
            <Button
              color="primary"
              radius="lg"
              onPress={() =>
                router.push(`/insumos/inventario/${instance.id}/editar`)
              }
            >
              Editar
            </Button>
          </div>
        }
      />

      {updated && (
        <Card className="bg-success-50 border border-success-200">
          <CardBody className="text-success-700">
            Insumo actualizado correctamente.
          </CardBody>
        </Card>
      )}

      <SectionCard title="Información del Item">
        <div className="flex items-center gap-2 mb-4 text-foreground/80">
          <FaBox />
          <span className="text-sm font-medium">Datos del item</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-1">
            <p className="text-sm text-foreground/60">Nombre</p>
            <p className="text-lg font-semibold">
              {instance.item?.name || "Sin item"}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-foreground/60">Categoría</p>
            <p className="text-lg font-semibold">
              {instance.item?.itemCategory?.name || "Sin categoría"}
            </p>
          </div>
          {instance.item?.description && (
            <div className="space-y-1 md:col-span-3">
              <p className="text-sm text-foreground/60">Descripción</p>
              <p className="text-lg">{instance.item.description}</p>
            </div>
          )}
        </div>
      </SectionCard>

      <SectionCard title="Identificación">
        <div className="flex items-center gap-2 mb-4 text-foreground/80">
          <FaBarcode />
          <span className="text-sm font-medium">Números de identificación</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm text-foreground/60">
              <FaTag size={14} />
              <p>Número de lote</p>
            </div>
            <p className="text-lg font-semibold">{instance.lotNumber}</p>
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm text-foreground/60">
              <FaBarcode size={14} />
              <p>Número de serie</p>
            </div>
            <p className="text-lg font-semibold">{instance.serialNumber}</p>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Stock">
        <div className="flex items-center gap-2 mb-4 text-foreground/80">
          <FaBox />
          <span className="text-sm font-medium">Cantidad y unidad</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-1">
            <p className="text-sm text-foreground/60">Restante</p>
            <p className="text-lg font-semibold">
              {instance.remainingQuantity != null
                ? `${instance.remainingQuantity} ${instance.item?.unitOfMeasure ?? ""}`
                : "—"}
              {instance.item?.packSize
                ? ` / ${instance.item.packSize} ${instance.item.unitOfMeasure}`
                : ""}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-foreground/60">Modo</p>
            <p className="text-lg font-semibold">
              {instance.item?.trackingMode ?? "—"}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-foreground/60">Umbral mínimo</p>
            <p className="text-lg font-semibold">
              {instance.item?.lowStockThreshold != null
                ? `${instance.item.lowStockThreshold} ${instance.item.unitOfMeasure}`
                : "Sin alerta"}
            </p>
          </div>
        </div>
        {instance.item?.lowStockThreshold != null &&
          instance.remainingQuantity != null &&
          instance.remainingQuantity <= instance.item.lowStockThreshold && (
            <Chip
              color="danger"
              variant="flat"
              size="sm"
              className="mt-3"
              startContent={<FaExclamationTriangle />}
            >
              Stock bajo
            </Chip>
          )}
      </SectionCard>

      {(instance.lastMaintenance || instance.nextMaintenance) && (
        <SectionCard title="Estado y Mantenimiento">
          <div className="flex items-center gap-2 mb-4 text-foreground/80">
            <FaWrench />
            <span className="text-sm font-medium">Estado y mantenimiento</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-1">
              <p className="text-sm text-foreground/60">Estado</p>
              <div className="mt-1">{getStatusChip(instance.status)}</div>
            </div>
            {instance.lastMaintenance && (
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm text-foreground/60">
                  <FaWrench size={14} />
                  <p>Último mantenimiento</p>
                </div>
                <p className="text-lg font-semibold">
                  {formatArgentinaDateTime(instance.lastMaintenance)}
                </p>
              </div>
            )}
            {instance.nextMaintenance && (
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm text-foreground/60">
                  <FaCalendarAlt size={14} />
                  <p>Próximo mantenimiento</p>
                </div>
                <p className="text-lg font-semibold">
                  {formatArgentinaDateTime(instance.nextMaintenance)}
                </p>
              </div>
            )}
          </div>
        </SectionCard>
      )}

      {instance.volunteer ? (
        <SectionCard title="Posesión">
          <div className="flex items-center gap-2 mb-4 text-foreground/80">
            <FaUser />
            <span className="text-sm font-medium">En posesión de</span>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-foreground/60">Voluntario</p>
            <p className="text-lg font-semibold flex items-center gap-2">
              {instance.volunteer.user
                ? `${instance.volunteer.user.lastName}, ${instance.volunteer.user.name}`
                : ""}
            </p>
            <p className="text-sm text-foreground/60">
              Número: #{instance.volunteer.volunteerNumber}
            </p>
          </div>
        </SectionCard>
      ) : (
        <SectionCard title="Ubicación">
          <div className="flex items-center gap-2 mb-4 text-foreground/80">
            <FaMapMarkerAlt />
            <span className="text-sm font-medium">Ubicación</span>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-foreground/60">{location.type}</p>
            {location.name ? (
              <p className="text-lg font-semibold flex items-center gap-2">
                {location.icon}
                {location.name}
              </p>
            ) : (
              <p className="text-lg text-foreground/60">Sin ubicación asignada</p>
            )}
          </div>
        </SectionCard>
      )}

      {instance.expirationDate && (
        <SectionCard title="Fecha de Vencimiento">
          <div className="flex items-center gap-2 mb-4 text-foreground/80">
            <FaCalendarAlt />
            <span className="text-sm font-medium">Información de vencimiento</span>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-foreground/60">Fecha de vencimiento</p>
            <p className="text-lg font-semibold">
              {formatArgentinaDateTime(instance.expirationDate)}
            </p>
            {new Date(instance.expirationDate) < new Date() && (
              <Chip color="danger" variant="flat" size="sm" className="mt-2">
                Vencido
              </Chip>
            )}
            {new Date(instance.expirationDate) >= new Date() &&
              new Date(instance.expirationDate) <=
                new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) && (
                <Chip color="warning" variant="flat" size="sm" className="mt-2">
                  Vence pronto (menos de 30 días)
                </Chip>
              )}
          </div>
        </SectionCard>
      )}

      <SectionCard title="Historial de Uso">
        <div className="flex items-center gap-2 mb-4 text-foreground/80">
          <FaHistory />
          <span className="text-sm font-medium">Registros de uso en emergencias</span>
        </div>
        {logsLoading ? (
          <div className="flex justify-center py-4">
            <Spinner size="sm" />
          </div>
        ) : consumptionLogs.length === 0 ? (
          <p className="text-sm text-foreground/50">Sin registros de uso.</p>
        ) : (
          <Table aria-label="Historial de uso" removeWrapper>
            <TableHeader>
              <TableColumn>FECHA</TableColumn>
              <TableColumn>VOLUNTARIO</TableColumn>
              <TableColumn>REPORTE</TableColumn>
              <TableColumn>CANTIDAD</TableColumn>
            </TableHeader>
            <TableBody>
              {consumptionLogs.map((log) => {
                const user = log.volunteer?.user;
                const volunteerName = user
                  ? `${user.lastName}, ${user.name}`
                  : `#${log.volunteerFK}`;
                return (
                  <TableRow key={log.id}>
                    <TableCell className="whitespace-nowrap">
                      {formatArgentinaDateTimeFull(log.consumptionDate)}
                    </TableCell>
                    <TableCell>{volunteerName}</TableCell>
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
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </SectionCard>

      <SectionCard title="Información del Sistema">
        <div className="flex items-center gap-2 mb-4 text-foreground/80">
          <FaInfoCircle />
          <span className="text-sm font-medium">Metadatos</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-1">
            <p className="text-sm text-foreground/60">Creado el</p>
            <p className="text-lg font-medium">
              {formatArgentinaDateTimeFull(instance.createdAt)}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-foreground/60">Última actualización</p>
            <p className="text-lg font-medium">
              {formatArgentinaDateTimeFull(instance.updatedAt)}
            </p>
          </div>
        </div>
      </SectionCard>

      <div className="flex justify-between items-center">
        <Button
          variant="light"
          radius="lg"
          onPress={() => router.push("/insumos")}
        >
          Volver a insumos
        </Button>
      </div>
    </div>
  );
}

