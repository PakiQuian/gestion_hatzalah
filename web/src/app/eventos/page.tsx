"use client";

import React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Button,
  Card,
  CardBody,
  Chip,
  Divider,
  Input,
  Select,
  SelectItem,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
  Tabs,
  Tooltip,
} from "@heroui/react";
import {
  FaCalendarAlt,
  FaEdit,
  FaEye,
  FaList,
  FaPlus,
  FaSearch,
  FaTags,
  FaTrash,
} from "react-icons/fa";
import PageHeader from "@/components/PageHeader";
import SectionCard from "@/components/SectionCard";
import ConfirmDialog from "@/components/ConfirmDialog";
import { deleteEvent, getEvents } from "@/services/events";
import { getEventTypes } from "@/services/eventTypes";
import { Event } from "@/types/event";
import { EventType } from "@/types/eventType";
import { formatDate, formatMonthLabel, toDateKey } from "@/utils/dateHelpers";

type ViewMode = "calendar" | "list";
type MandatoryFilter = "all" | "mandatory" | "optional";


function firstSelectionValue(selection: "all" | Set<React.Key>): string {
  if (selection === "all") return "";
  const value = Array.from(selection)[0];
  return typeof value === "string" ? value : String(value ?? "");
}

function getMonthMatrix(anchorDate: Date): Date[] {
  const start = new Date(anchorDate.getFullYear(), anchorDate.getMonth(), 1);
  const startWeekDay = start.getDay();
  const matrixStart = new Date(start);
  matrixStart.setDate(start.getDate() - startWeekDay);

  const cells: Date[] = [];
  for (let i = 0; i < 42; i += 1) {
    const d = new Date(matrixStart);
    d.setDate(matrixStart.getDate() + i);
    cells.push(d);
  }
  return cells;
}

export default function EventsPage() {
  const [mounted, setMounted] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [events, setEvents] = React.useState<Event[]>([]);
  const [eventTypes, setEventTypes] = React.useState<EventType[]>([]);
  const [query, setQuery] = React.useState("");
  const [viewMode, setViewMode] = React.useState<ViewMode>("calendar");
  const [eventTypeFilter, setEventTypeFilter] = React.useState<string>("all");
  const [mandatoryFilter, setMandatoryFilter] =
    React.useState<MandatoryFilter>("all");
  const [isDeleteOpen, setIsDeleteOpen] = React.useState(false);
  const [itemToDelete, setItemToDelete] = React.useState<number | null>(null);
  const [calendarDate, setCalendarDate] = React.useState(new Date());

  const router = useRouter();
  const searchParams = useSearchParams();

  const created = searchParams.get("created") === "1";
  const updated = searchParams.get("updated") === "1";

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const fetchData = React.useCallback(async () => {
    try {
      setIsLoading(true);
      const eventTypeParam =
        eventTypeFilter && eventTypeFilter !== "all" ? eventTypeFilter : undefined;
      const mandatoryParam =
        mandatoryFilter && mandatoryFilter !== "all" ? mandatoryFilter : undefined;
      const nameParam = query.trim().length > 0 ? query.trim() : undefined;

      const [eventsData, typesData] = await Promise.all([
        getEvents(nameParam, eventTypeParam, mandatoryParam),
        getEventTypes(),
      ]);
      setEvents(eventsData);
      setEventTypes(typesData);
      setError(null);
    } catch (err) {
      setError("No se pudieron cargar los eventos.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [query, eventTypeFilter, mandatoryFilter]);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      fetchData();
    }, 300);

    return () => clearTimeout(timer);
  }, [query, eventTypeFilter, mandatoryFilter, fetchData]);

  const eventsByDay = React.useMemo(() => {
    return events.reduce<Record<string, Event[]>>((acc, event) => {
      const key = toDateKey(event.eventDateTime);
      if (!key) return acc;
      if (!acc[key]) {
        acc[key] = [];
      }
      acc[key].push(event);
      return acc;
    }, {});
  }, [events]);

  const monthCells = React.useMemo(() => getMonthMatrix(calendarDate), [calendarDate]);

  const eventTypeOptions = React.useMemo(
    () => [
      { id: "all", eventTypeName: "Todos" },
      ...eventTypes.map((type) => ({
        id: String(type.id),
        eventTypeName: type.eventTypeName,
      })),
    ],
    [eventTypes]
  );

  const handleDelete = async () => {
    if (!itemToDelete) return;
    try {
      await deleteEvent(itemToDelete);
      setIsDeleteOpen(false);
      setItemToDelete(null);
      await fetchData();
    } catch (err) {
      setError("No se pudo eliminar el evento.");
      console.error(err);
    }
  };

  const openDeleteModal = (id: number) => {
    setItemToDelete(id);
    setIsDeleteOpen(true);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Eventos"
        description="Agenda institucional de capacitaciones y eventos."
        actions={
          <>
            <Button
              as={Link}
              href="/eventos/tipos"
              variant="flat"
              radius="lg"
              startContent={<FaTags />}
            >
              Tipos de evento
            </Button>
            <Button
              as={Link}
              href="/eventos/crear"
              color="primary"
              radius="lg"
              startContent={<FaPlus />}
            >
              Nuevo evento
            </Button>
          </>
        }
      />

      {error && (
        <Card className="bg-danger-50 border border-danger-200">
          <CardBody className="text-danger-700">{error}</CardBody>
        </Card>
      )}

      {created && (
        <Card className="bg-success-50 border border-success-200">
          <CardBody className="text-success-700">Evento creado correctamente.</CardBody>
        </Card>
      )}

      {updated && (
        <Card className="bg-success-50 border border-success-200">
          <CardBody className="text-success-700">
            Evento actualizado correctamente.
          </CardBody>
        </Card>
      )}

      <SectionCard>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 items-end">
          <Input
            value={query}
            onValueChange={setQuery}
            startContent={
              <span className="text-foreground/60">
                <FaSearch />
              </span>
            }
            placeholder="Buscar por nombre o ubicación"
            aria-label="Buscar eventos"
            radius="lg"
            size="lg"
            classNames={{
              inputWrapper: "h-14",
            }}
          />

          <Select
            placeholder="Filtrar por tipo de evento"
            aria-label="Filtrar por tipo de evento"
            selectedKeys={[eventTypeFilter]}
            onSelectionChange={(keys) =>
              setEventTypeFilter(firstSelectionValue(keys as "all" | Set<React.Key>))
            }
            radius="lg"
            size="lg"
            items={eventTypeOptions}
            classNames={{
              trigger: "h-14",
            }}
          >
            {(type) => <SelectItem key={type.id}>{type.eventTypeName}</SelectItem>}
          </Select>

          <Select
            placeholder="Filtrar por obligatoriedad"
            aria-label="Filtrar por obligatoriedad"
            selectedKeys={[mandatoryFilter]}
            onSelectionChange={(keys) =>
              setMandatoryFilter(
                firstSelectionValue(keys as "all" | Set<React.Key>) as MandatoryFilter
              )
            }
            radius="lg"
            size="lg"
            classNames={{
              trigger: "h-14",
            }}
          >
            <SelectItem key="all">Todos</SelectItem>
            <SelectItem key="mandatory">Obligatorios</SelectItem>
            <SelectItem key="optional">Opcionales</SelectItem>
          </Select>
        </div>

        <Divider className="my-4" />

        <Tabs
          selectedKey={viewMode}
          onSelectionChange={(key) => setViewMode(key as ViewMode)}
          color="primary"
          variant="underlined"
          aria-label="Vista de eventos"
        >
          <Tab
            key="calendar"
            title={
              <div className="flex items-center gap-2">
                <FaCalendarAlt />
                Calendario
              </div>
            }
          >
            <div className="space-y-4 mt-3">
              <div className="flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-between">
                <h3 className="text-lg font-semibold capitalize">
                  {formatMonthLabel(calendarDate)}
                </h3>
                <div className="flex gap-2">
                  <Button
                    variant="flat"
                    radius="lg"
                    onPress={() =>
                      setCalendarDate(
                        new Date(
                          calendarDate.getFullYear(),
                          calendarDate.getMonth() - 1,
                          1
                        )
                      )
                    }
                  >
                    Mes anterior
                  </Button>
                  <Button
                    variant="flat"
                    radius="lg"
                    onPress={() =>
                      setCalendarDate(
                        new Date(
                          calendarDate.getFullYear(),
                          calendarDate.getMonth() + 1,
                          1
                        )
                      )
                    }
                  >
                    Mes siguiente
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-2 text-center text-xs font-medium text-foreground/60">
                {[
                  "Domingo",
                  "Lunes",
                  "Martes",
                  "Miércoles",
                  "Jueves",
                  "Viernes",
                  "Sábado",
                ].map((d) => (
                  <div key={d} className="py-1">
                    {d.slice(0, 3)}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-2">
                {monthCells.map((cellDate) => {
                  const key = toDateKey(cellDate.toISOString());
                  const dayEvents = eventsByDay[key] ?? [];
                  const isCurrentMonth =
                    cellDate.getMonth() === calendarDate.getMonth();
                  const isToday =
                    toDateKey(new Date().toISOString()) ===
                    toDateKey(cellDate.toISOString());

                  return (
                    <div
                      key={`${key}-${cellDate.getTime()}`}
                      className={`min-h-28 rounded-xl border p-2 space-y-1 ${
                        isCurrentMonth
                          ? "border-foreground/15"
                          : "border-foreground/10 bg-foreground/5"
                      }`}
                    >
                      <div
                        className={`text-xs font-semibold ${
                          isToday ? "text-primary" : "text-foreground/70"
                        }`}
                      >
                        {cellDate.getDate()}
                      </div>

                      <div className="space-y-1">
                        {dayEvents.slice(0, 3).map((event) => (
                          <button
                            type="button"
                            key={event.id}
                            onClick={() => router.push(`/eventos/${event.id}`)}
                            className="w-full text-left rounded-md px-2 py-1 text-[11px] bg-primary/10 hover:bg-primary/20 transition-colors"
                          >
                            <div className="font-medium truncate">{event.name}</div>
                            <div className="text-foreground/60">
                              {new Date(event.eventDateTime).toLocaleTimeString("es-AR", {
                                hour: "2-digit",
                                minute: "2-digit",
                                timeZone: "America/Argentina/Buenos_Aires",
                              })}
                            </div>
                          </button>
                        ))}
                        {dayEvents.length > 3 && (
                          <div className="text-[11px] text-foreground/60 px-1">
                            +{dayEvents.length - 3} más
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </Tab>

          <Tab
            key="list"
            title={
              <div className="flex items-center gap-2">
                <FaList />
                Lista
              </div>
            }
          >
            <div className="mt-3 space-y-3">
              <p className="text-sm text-foreground/60">
                Total de eventos: {events.length}
              </p>

              {mounted && (
                <Table aria-label="Listado de eventos" removeWrapper>
                  <TableHeader>
                    <TableColumn>Nombre</TableColumn>
                    <TableColumn>Fecha</TableColumn>
                    <TableColumn>Tipo</TableColumn>
                    <TableColumn>Cupo</TableColumn>
                    <TableColumn>Obligatorio</TableColumn>
                    <TableColumn>Ubicación</TableColumn>
                    <TableColumn className="text-right">Acciones</TableColumn>
                  </TableHeader>
                  <TableBody
                    emptyContent={isLoading ? "Cargando..." : "No hay eventos"}
                    isLoading={isLoading}
                  >
                    {events.map((event) => (
                      <TableRow key={String(event.id)}>
                        <TableCell className="font-medium">{event.name}</TableCell>
                        <TableCell>{formatDate(event.eventDateTime)}</TableCell>
                        <TableCell>
                          {event.eventType?.eventTypeName ??
                            eventTypes.find((t) => t.id === event.eventTypeFK)
                              ?.eventTypeName ??
                            "Sin tipo"}
                        </TableCell>
                        <TableCell>{event.maxParticipants}</TableCell>
                        <TableCell>
                          <Chip
                            color={event.isMandatory ? "warning" : "default"}
                            variant="flat"
                            size="sm"
                          >
                            {event.isMandatory ? "Sí" : "No"}
                          </Chip>
                        </TableCell>
                        <TableCell className="max-w-52 truncate">
                          {event.location || "-"}
                        </TableCell>
                        <TableCell>
                          <div className="flex justify-end gap-1">
                            <Tooltip content="Ver detalle">
                              <Button
                                isIconOnly
                                variant="light"
                                radius="lg"
                                onPress={() => router.push(`/eventos/${event.id}`)}
                              >
                                <FaEye />
                              </Button>
                            </Tooltip>
                            <Tooltip content="Editar evento">
                              <Button
                                isIconOnly
                                variant="light"
                                radius="lg"
                                onPress={() =>
                                  router.push(`/eventos/${event.id}/editar`)
                                }
                              >
                                <FaEdit />
                              </Button>
                            </Tooltip>
                            <Tooltip content="Eliminar evento">
                              <Button
                                isIconOnly
                                variant="light"
                                color="danger"
                                radius="lg"
                                onPress={() => openDeleteModal(event.id)}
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
              )}


            </div>
          </Tab>
        </Tabs>
      </SectionCard>

      <ConfirmDialog
        isOpen={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        title="Eliminar evento"
        description="Esta acción no se puede deshacer. ¿Deseás continuar?"
        confirmLabel="Eliminar"
        confirmColor="danger"
        onConfirm={handleDelete}
      />
    </div>
  );
}
