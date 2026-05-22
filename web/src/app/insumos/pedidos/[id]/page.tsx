"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Button,
  Card,
  CardBody,
  Chip,
  Divider,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  Spinner,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
  Textarea,
  Input,
  Checkbox,
} from "@heroui/react";
import { FaArrowLeft, FaCheck, FaTimes, FaTruckLoading, FaBoxOpen } from "react-icons/fa";
import PageHeader from "@/components/PageHeader";
import SectionCard from "@/components/SectionCard";
import {
  approveOrder,
  deliverOrder,
  fulfillOrder,
  getAvailability,
  getOrderById,
  rejectOrder,
} from "@/api/orders";
import {
  AvailabilitySummary,
  FulfillmentAllocation,
  Order,
  ORDER_STATUS_COLOR,
  ORDER_STATUS_LABELS,
  OrderLine,
} from "@/types/order";

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = parseInt((params?.id as string) ?? "0", 10);

  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [order, setOrder] = React.useState<Order | null>(null);
  const [busy, setBusy] = React.useState(false);

  // Reject modal
  const [isRejectOpen, setIsRejectOpen] = React.useState(false);
  const [rejectReason, setRejectReason] = React.useState("");

  // Fulfillment modal
  const [isFulfillOpen, setIsFulfillOpen] = React.useState(false);

  const reload = React.useCallback(async () => {
    setLoading(true);
    try {
      const data = await getOrderById(id);
      setOrder(data);
      setError(null);
    } catch (err) {
      console.error(err);
      setError("No se pudo cargar el pedido.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  React.useEffect(() => {
    if (id) reload();
  }, [id, reload]);

  const onApprove = async () => {
    if (!order) return;
    setBusy(true);
    try {
      await approveOrder(order.id);
      await reload();
    } catch (err) {
      console.error(err);
      const e = err as { response?: { data?: { error?: string } } };
      setError(e.response?.data?.error ?? "No se pudo aprobar el pedido.");
    } finally {
      setBusy(false);
    }
  };

  const onReject = async () => {
    if (!order) return;
    setBusy(true);
    try {
      await rejectOrder(order.id, rejectReason.trim());
      setIsRejectOpen(false);
      setRejectReason("");
      await reload();
    } catch (err) {
      console.error(err);
      const e = err as { response?: { data?: { error?: string } } };
      setError(e.response?.data?.error ?? "No se pudo rechazar el pedido.");
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error && !order) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Error"
          description="No se pudo cargar el pedido"
          breadcrumb={[
            { label: "Insumos", href: "/insumos" },
            { label: "Pedidos", href: "/insumos/pedidos" },
            { label: "Detalle" },
          ]}
        />
        <div className="text-center text-danger">{error}</div>
      </div>
    );
  }

  if (!order) return null;

  const isRefillOrder =
    order.destinationInstitutionFK != null ||
    order.destinationHeadquarterFK != null;
  const canApprove = order.status === "pending";
  const canReject = order.status === "pending" || order.status === "approved";
  const canFulfill = order.status === "approved";
  const canDeliver = order.status === "fulfilled" && isRefillOrder;

  const onDeliver = async () => {
    if (!order) return;
    setBusy(true);
    try {
      const updated = await deliverOrder(order.id);
      setOrder(updated);
      setError(null);
    } catch (err) {
      console.error(err);
      const e = err as { response?: { data?: { error?: string } } };
      setError(e.response?.data?.error ?? "No se pudo confirmar la entrega.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Pedido #${order.id}`}
        description={
          order.requesterVolunteer?.user
            ? `Solicitado por ${order.requesterVolunteer.user.lastName}, ${order.requesterVolunteer.user.name}`
            : `Voluntario #${order.requesterVolunteerFK}`
        }
        breadcrumb={[
          { label: "Insumos", href: "/insumos" },
          { label: "Pedidos", href: "/insumos/pedidos" },
          { label: `#${order.id}` },
        ]}
        actions={
          <div className="flex gap-2 items-center">
            <Chip
              color={ORDER_STATUS_COLOR[order.status]}
              variant="flat"
              size="lg"
            >
              {ORDER_STATUS_LABELS[order.status]}
            </Chip>
            <Button
              variant="light"
              radius="lg"
              startContent={<FaArrowLeft />}
              onPress={() => router.push("/insumos/pedidos")}
            >
              Volver
            </Button>
          </div>
        }
      />

      {error && (
        <Card className="bg-danger-50 border border-danger-200">
          <CardBody className="text-danger-700">{error}</CardBody>
        </Card>
      )}

      <SectionCard title="Información">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Field
            label="Sede de origen"
            value={
              order.sourceHeadquarter?.name ??
              `Sede #${order.sourceHeadquarterFK}`
            }
          />
          {order.destinationVolunteerFK != null && (
            <Field
              label="Voluntario destino"
              value={
                order.destinationVolunteer?.user
                  ? `${order.destinationVolunteer.user.lastName}, ${order.destinationVolunteer.user.name}`
                  : `Voluntario #${order.destinationVolunteerFK}`
              }
            />
          )}
          {order.destinationInstitutionFK != null && (
            <Field
              label="Institución destino"
              value={
                order.destinationInstitution?.name ??
                `Institución #${order.destinationInstitutionFK}`
              }
            />
          )}
          {order.destinationHeadquarterFK != null && (
            <Field
              label="Sede destino"
              value={
                order.destinationHeadquarter?.name ??
                `Sede #${order.destinationHeadquarterFK}`
              }
            />
          )}
          {order.deliveredAt && (
            <Field
              label="Entregado el"
              value={new Date(order.deliveredAt).toLocaleString("es-AR")}
            />
          )}
          <Field
            label="Solicitado el"
            value={new Date(order.requestedAt).toLocaleString("es-AR")}
          />
          {order.notes && (
            <div className="md:col-span-3">
              <Field label="Notas" value={order.notes} />
            </div>
          )}
          {order.decisionReason && (
            <div className="md:col-span-3">
              <Field label="Motivo de decisión" value={order.decisionReason} />
            </div>
          )}
        </div>
      </SectionCard>

      <SectionCard title="Líneas del pedido">
        <Table removeWrapper aria-label="Líneas del pedido">
          <TableHeader>
            <TableColumn>Item</TableColumn>
            <TableColumn>Solicitado</TableColumn>
            <TableColumn>Cumplido</TableColumn>
          </TableHeader>
          <TableBody emptyContent="Sin líneas">
            {(order.lines ?? []).map((line) => {
              const fulfilledQty = (line.fulfillments ?? []).reduce(
                (s, f) => s + Number(f.quantityTransferred ?? 0),
                0,
              );
              return (
                <TableRow key={line.id}>
                  <TableCell className="font-medium">
                    {line.item?.name ?? `#${line.itemFK}`}
                  </TableCell>
                  <TableCell>
                    {line.requestedQuantity} {line.unitOfMeasureSnapshot}
                  </TableCell>
                  <TableCell>
                    <span
                      className={
                        fulfilledQty >= line.requestedQuantity
                          ? "text-success-600"
                          : "text-foreground/60"
                      }
                    >
                      {fulfilledQty.toFixed(2)} {line.unitOfMeasureSnapshot}
                    </span>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>

        <Divider className="my-4" />

        <div className="flex flex-wrap gap-3 justify-end">
          {canApprove && (
            <Button
              color="primary"
              radius="lg"
              startContent={<FaCheck />}
              isLoading={busy}
              onPress={onApprove}
            >
              Aprobar
            </Button>
          )}
          {canReject && (
            <Button
              color="danger"
              variant="flat"
              radius="lg"
              startContent={<FaTimes />}
              onPress={() => setIsRejectOpen(true)}
            >
              Rechazar
            </Button>
          )}
          {canFulfill && (
            <Button
              color="success"
              radius="lg"
              startContent={<FaTruckLoading />}
              onPress={() => setIsFulfillOpen(true)}
            >
              Cumplir pedido
            </Button>
          )}
          {canDeliver && (
            <Button
              color="success"
              radius="lg"
              startContent={<FaBoxOpen />}
              isLoading={busy}
              onPress={onDeliver}
            >
              Confirmar entrega
            </Button>
          )}
        </div>
      </SectionCard>

      <Modal
        isOpen={isRejectOpen}
        onOpenChange={setIsRejectOpen}
        radius="lg"
      >
        <ModalContent>
          <ModalHeader>Rechazar pedido</ModalHeader>
          <ModalBody>
            <Textarea
              label="Motivo (opcional)"
              value={rejectReason}
              onValueChange={setRejectReason}
              placeholder="Explicá brevemente por qué no se puede cumplir este pedido"
              radius="lg"
            />
          </ModalBody>
          <ModalFooter>
            <Button variant="light" onPress={() => setIsRejectOpen(false)}>
              Cancelar
            </Button>
            <Button color="danger" onPress={onReject} isLoading={busy}>
              Rechazar
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {isFulfillOpen && (
        <FulfillModal
          order={order}
          onClose={() => setIsFulfillOpen(false)}
          onFulfilled={async () => {
            setIsFulfillOpen(false);
            await reload();
          }}
        />
      )}
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-1">
      <p className="text-sm text-foreground/60">{label}</p>
      <p className="text-base font-medium">{value}</p>
    </div>
  );
}

type LineSelection = {
  // Map of instanceFK → allocated quantity (numeric, may be 0)
  picks: Record<number, number>;
};

function FulfillModal({
  order,
  onClose,
  onFulfilled,
}: {
  order: Order;
  onClose: () => void;
  onFulfilled: () => void;
}) {
  const [availability, setAvailability] = React.useState<
    Record<number, AvailabilitySummary>
  >({});
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [selections, setSelections] = React.useState<
    Record<number, LineSelection>
  >({});

  React.useEffect(() => {
    let cancelled = false;
    const loadAll = async () => {
      try {
        setLoading(true);
        const map: Record<number, AvailabilitySummary> = {};
        const initialSelections: Record<number, LineSelection> = {};
        for (const line of order.lines ?? []) {
          const a = await getAvailability(
            order.sourceHeadquarterFK,
            line.itemFK,
          );
          map[line.id] = a;
          initialSelections[line.id] = { picks: {} };
        }
        if (!cancelled) {
          setAvailability(map);
          setSelections(initialSelections);
        }
      } catch (err) {
        console.error(err);
        if (!cancelled)
          setError("No se pudo cargar la disponibilidad de los items.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    loadAll();
    return () => {
      cancelled = true;
    };
  }, [order]);

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      const allocations: FulfillmentAllocation[] = [];
      for (const line of order.lines ?? []) {
        const sel = selections[line.id]?.picks ?? {};
        for (const [instanceIDStr, qty] of Object.entries(sel)) {
          if (qty > 0) {
            allocations.push({
              orderLineFK: line.id,
              inventoryInstanceFK: parseInt(instanceIDStr, 10),
              quantity: qty,
            });
          }
        }
      }
      if (allocations.length === 0) {
        setError("Seleccioná al menos un instance para cumplir.");
        setBusy(false);
        return;
      }
      await fulfillOrder(order.id, allocations);
      onFulfilled();
    } catch (err) {
      console.error(err);
      const e = err as { response?: { data?: { error?: string } } };
      setError(e.response?.data?.error ?? "No se pudo cumplir el pedido.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      isOpen
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      size="3xl"
      radius="lg"
    >
      <ModalContent>
        <ModalHeader>Cumplir pedido #{order.id}</ModalHeader>
        <ModalBody className="space-y-4">
          {error && (
            <Card className="bg-danger-50 border border-danger-200">
              <CardBody className="text-danger-700">{error}</CardBody>
            </Card>
          )}
          {loading ? (
            <Spinner />
          ) : (
            (order.lines ?? []).map((line) => (
              <FulfillLineRow
                key={line.id}
                line={line}
                availability={availability[line.id]}
                selection={selections[line.id]}
                onChange={(sel) =>
                  setSelections((prev) => ({ ...prev, [line.id]: sel }))
                }
              />
            ))
          )}
        </ModalBody>
        <ModalFooter>
          <Button variant="light" onPress={onClose}>
            Cancelar
          </Button>
          <Button
            color="success"
            onPress={submit}
            isLoading={busy}
            isDisabled={loading}
          >
            Confirmar cumplimiento
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

function FulfillLineRow({
  line,
  availability,
  selection,
  onChange,
}: {
  line: OrderLine;
  availability?: AvailabilitySummary;
  selection?: LineSelection;
  onChange: (s: LineSelection) => void;
}) {
  const picks = selection?.picks ?? {};
  const isSerialized = line.item?.trackingMode !== "bulk" && line.item?.trackingMode != null;
  const totalPicked = isSerialized
    ? Object.values(picks).filter((v) => v > 0).length
    : Object.values(picks).reduce((s, v) => s + (Number.isFinite(v) ? v : 0), 0);
  const requested = line.requestedQuantity;
  const insufficient = !!availability && (
    isSerialized
      ? availability.candidates.length < requested
      : availability.totalRemaining < requested
  );
  const undercommitted = totalPicked + 1e-9 < requested;

  return (
    <Card className="border border-foreground/10">
      <CardBody className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-semibold">
              {line.item?.name ?? `Item #${line.itemFK}`}
            </p>
            <p className="text-sm text-foreground/70">
              Solicitado: {requested} {line.unitOfMeasureSnapshot}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-foreground/60">Disponible en sede</p>
            <p
              className={`font-semibold ${insufficient ? "text-danger-600" : "text-success-600"}`}
            >
              {isSerialized
                ? `${availability?.candidates.length ?? 0} ${line.unitOfMeasureSnapshot}`
                : `${availability?.totalRemaining ?? 0} ${availability?.unitOfMeasure ?? line.unitOfMeasureSnapshot}`}
            </p>
          </div>
        </div>

        {insufficient && (
          <Chip color="danger" variant="flat" size="sm">
            Stock insuficiente
          </Chip>
        )}

        {availability && availability.candidates.length > 0 ? (
          <Table removeWrapper aria-label="Instancias disponibles">
            <TableHeader>
              <TableColumn>Sel.</TableColumn>
              <TableColumn>Serie</TableColumn>
              <TableColumn>Lote</TableColumn>
              <TableColumn>Vence</TableColumn>
              <TableColumn>Restante</TableColumn>
              {!isSerialized ? <TableColumn>Cantidad a transferir</TableColumn> : <TableColumn> </TableColumn>}
            </TableHeader>
            <TableBody>
              {availability.candidates.map((row) => {
                const remaining = row.remainingQuantity ?? 0;
                const current = picks[row.instanceFK] ?? 0;
                const checked = current > 0;
                return (
                  <TableRow key={row.instanceFK}>
                    <TableCell>
                      <Checkbox
                        isSelected={checked}
                        onValueChange={(v) => {
                          const next = { ...picks };
                          if (v) {
                            next[row.instanceFK] = remaining;
                          } else {
                            delete next[row.instanceFK];
                          }
                          onChange({ picks: next });
                        }}
                      />
                    </TableCell>
                    <TableCell>{row.serialNumber}</TableCell>
                    <TableCell>{row.lotNumber}</TableCell>
                    <TableCell className="text-sm text-foreground/70">
                      {row.expirationDate ?? "—"}
                    </TableCell>
                    <TableCell>
                      {remaining} {availability.unitOfMeasure}
                    </TableCell>
                    <TableCell>
                      {!isSerialized && (
                        <Input
                          type="number"
                          size="sm"
                          radius="lg"
                          min={0}
                          max={remaining}
                          step="0.01"
                          isDisabled={!checked}
                          value={String(current)}
                          onValueChange={(v) => {
                            const num = parseFloat(v);
                            const next = { ...picks };
                            if (Number.isFinite(num) && num > 0) {
                              next[row.instanceFK] = Math.min(num, remaining);
                            } else if (checked) {
                              next[row.instanceFK] = 0;
                            }
                            onChange({ picks: next });
                          }}
                        />
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        ) : (
          <p className="text-sm text-foreground/60">
            No hay instancias disponibles en esta sede.
          </p>
        )}

        <div className="flex justify-end text-sm">
          <span
            className={
              undercommitted ? "text-danger-600" : "text-success-600"
            }
          >
            Asignado: {isSerialized ? totalPicked : (totalPicked as number).toFixed(2)} / {requested}{" "}
            {line.unitOfMeasureSnapshot}
          </span>
        </div>
      </CardBody>
    </Card>
  );
}
