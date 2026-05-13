"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import SectionCard from "@/components/SectionCard";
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
} from "@heroui/react";
import { FaEye, FaBoxOpen } from "react-icons/fa";
import { getOrders } from "@/api/orders";
import {
  Order,
  OrderStatus,
  ORDER_STATUS_COLOR,
  ORDER_STATUS_LABELS,
} from "@/types/order";

type StatusFilter = OrderStatus | "all";

export default function PedidosPage() {
  const router = useRouter();
  const [orders, setOrders] = React.useState<Order[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>("all");
  const [page, setPage] = React.useState(1);
  const rowsPerPage = 10;

  const fetchOrders = React.useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await getOrders({ status: statusFilter });
      setOrders(data);
      setError(null);
    } catch (err) {
      setError("No se pudieron cargar los pedidos. Intentá de nuevo más tarde.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter]);

  React.useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  React.useEffect(() => {
    setPage(1);
  }, [statusFilter]);

  const pages = Math.max(1, Math.ceil(orders.length / rowsPerPage));
  const pageItems = orders.slice((page - 1) * rowsPerPage, page * rowsPerPage);

  const counts = React.useMemo(() => {
    const c: Record<OrderStatus, number> = {
      pending: 0,
      approved: 0,
      rejected: 0,
      fulfilled: 0,
      delivered: 0,
      cancelled: 0,
    };
    for (const o of orders) c[o.status] = (c[o.status] ?? 0) + 1;
    return c;
  }, [orders]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pedidos de reposición"
        description="Pedidos multi-línea enviados por los voluntarios."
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

      <div className="flex flex-wrap gap-3">
        {(Object.keys(ORDER_STATUS_LABELS) as OrderStatus[]).map((s) => (
          <Chip
            key={s}
            color={ORDER_STATUS_COLOR[s]}
            variant="flat"
            size="lg"
            startContent={s === "pending" ? <FaBoxOpen size={14} /> : undefined}
          >
            {counts[s]} {ORDER_STATUS_LABELS[s].toLowerCase()}
          </Chip>
        ))}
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
            <SelectItem key="approved">Aprobados</SelectItem>
            <SelectItem key="rejected">Rechazados</SelectItem>
            <SelectItem key="fulfilled">Cumplidos</SelectItem>
            <SelectItem key="delivered">Entregados</SelectItem>
            <SelectItem key="cancelled">Cancelados</SelectItem>
          </Select>
        </div>

        <Divider className="my-4" />

        <div className="flex justify-between items-center pb-3">
          <p className="text-sm text-foreground/60">
            Mostrando {pageItems.length} de {orders.length} pedidos
          </p>
        </div>

        <Table aria-label="Listado de pedidos" removeWrapper>
          <TableHeader>
            <TableColumn>ID</TableColumn>
            <TableColumn>Voluntario</TableColumn>
            <TableColumn>Sede</TableColumn>
            <TableColumn>Líneas</TableColumn>
            <TableColumn>Fecha</TableColumn>
            <TableColumn>Estado</TableColumn>
            <TableColumn className="text-right">Acciones</TableColumn>
          </TableHeader>
          <TableBody
            emptyContent={isLoading ? "Cargando..." : "No hay pedidos"}
            isLoading={isLoading}
          >
            {pageItems.map((order) => (
              <TableRow key={String(order.id)}>
                <TableCell className="font-medium">{order.id}</TableCell>
                <TableCell className="text-foreground/80">
                  {order.requesterVolunteer?.user
                    ? `${order.requesterVolunteer.user.lastName}, ${order.requesterVolunteer.user.name}`
                    : `Voluntario #${order.requesterVolunteerFK}`}
                </TableCell>
                <TableCell className="text-foreground/70">
                  {order.sourceHeadquarter?.name ??
                    `Sede #${order.sourceHeadquarterFK}`}
                </TableCell>
                <TableCell>{order.lines?.length ?? 0}</TableCell>
                <TableCell className="text-foreground/70 text-sm">
                  {new Date(order.requestedAt).toLocaleDateString("es-AR")}
                </TableCell>
                <TableCell>
                  <Chip
                    size="sm"
                    color={ORDER_STATUS_COLOR[order.status]}
                    variant="flat"
                  >
                    {ORDER_STATUS_LABELS[order.status]}
                  </Chip>
                </TableCell>
                <TableCell>
                  <div className="flex gap-2 justify-end">
                    <Button
                      as={Link}
                      href={`/insumos/pedidos/${order.id}`}
                      size="sm"
                      variant="flat"
                      radius="lg"
                      startContent={<FaEye />}
                      onPress={() => router.push(`/insumos/pedidos/${order.id}`)}
                    >
                      Ver
                    </Button>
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
    </div>
  );
}
