"use client";

import React from "react";
import Link from "next/link";
import {
  Button,
  Card,
  CardBody,
  Divider,
  Input,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
  Tooltip,
} from "@heroui/react";
import { FaArrowLeft, FaEdit, FaPlus, FaTrash } from "react-icons/fa";
import PageHeader from "@/components/PageHeader";
import SectionCard from "@/components/SectionCard";
import ConfirmDialog from "@/components/ConfirmDialog";
import {
  createEventType,
  deleteEventType,
  getEventTypes,
  updateEventType,
} from "@/services/eventTypes";
import { EventType } from "@/types/eventType";

type ModalMode = "create" | "edit";

export default function EventTypesPage() {
  const [eventTypes, setEventTypes] = React.useState<EventType[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const [modalMode, setModalMode] = React.useState<ModalMode>("create");
  const [formValue, setFormValue] = React.useState("");
  const [selectedType, setSelectedType] = React.useState<EventType | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  const [isDeleteOpen, setIsDeleteOpen] = React.useState(false);
  const [itemToDelete, setItemToDelete] = React.useState<EventType | null>(null);

  const fetchData = React.useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await getEventTypes();
      setEventTypes(data);
      setError(null);
    } catch (err) {
      setError("No se pudieron cargar los tipos de evento.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchData();
  }, [fetchData]);

  const openCreate = () => {
    setModalMode("create");
    setSelectedType(null);
    setFormValue("");
    setIsFormOpen(true);
  };

  const openEdit = (eventType: EventType) => {
    setModalMode("edit");
    setSelectedType(eventType);
    setFormValue(eventType.eventTypeName);
    setIsFormOpen(true);
  };

  const handleSave = async () => {
    if (formValue.trim().length < 2) {
      setError("El nombre del tipo debe tener al menos 2 caracteres.");
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      if (modalMode === "create") {
        await createEventType({ eventTypeName: formValue.trim() });
      } else if (selectedType) {
        await updateEventType(selectedType.id, { eventTypeName: formValue.trim() });
      }

      setIsFormOpen(false);
      setSelectedType(null);
      setFormValue("");
      await fetchData();
    } catch (err: unknown) {
      const apiError = err as { response?: { data?: { error?: string } } };
      setError(
        apiError.response?.data?.error ||
          "No se pudo guardar el tipo de evento."
      );
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const openDelete = (eventType: EventType) => {
    setItemToDelete(eventType);
    setIsDeleteOpen(true);
  };

  const handleDelete = async () => {
    if (!itemToDelete) return;

    try {
      setError(null);
      await deleteEventType(itemToDelete.id);
      setIsDeleteOpen(false);
      setItemToDelete(null);
      await fetchData();
    } catch (err: unknown) {
      const apiError = err as { response?: { data?: { error?: string } } };
      setError(
        apiError.response?.data?.error ||
          "No se pudo eliminar el tipo. Puede estar en uso por eventos existentes."
      );
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tipos de evento"
        description="Administración de categorías institucionales para la agenda."
        breadcrumb={[{ label: "Eventos", href: "/eventos" }, { label: "Tipos" }]}
        actions={
          <>
            <Button
              as={Link}
              href="/eventos"
              variant="flat"
              radius="lg"
              startContent={<FaArrowLeft />}
            >
              Volver
            </Button>
            <Button
              color="primary"
              radius="lg"
              startContent={<FaPlus />}
              onPress={openCreate}
            >
              Nuevo tipo
            </Button>
          </>
        }
      />

      {error && (
        <Card className="bg-danger-50 border border-danger-200">
          <CardBody className="text-danger-700">{error}</CardBody>
        </Card>
      )}

      <SectionCard title="Listado de tipos">
        <p className="text-sm text-foreground/60 mb-4">
          Tipos configurados: {eventTypes.length}
        </p>

        <Divider className="mb-4" />

        <Table aria-label="Listado de tipos de evento" removeWrapper>
          <TableHeader>
            <TableColumn>ID</TableColumn>
            <TableColumn>Nombre</TableColumn>
            <TableColumn>Actualizado</TableColumn>
            <TableColumn className="text-right">Acciones</TableColumn>
          </TableHeader>
          <TableBody
            emptyContent={isLoading ? "Cargando..." : "No hay tipos de evento"}
            isLoading={isLoading}
          >
            {eventTypes.map((eventType) => (
              <TableRow key={String(eventType.id)}>
                <TableCell>{eventType.id}</TableCell>
                <TableCell className="font-medium">{eventType.eventTypeName}</TableCell>
                <TableCell>
                  {eventType.updatedAt
                    ? new Date(eventType.updatedAt).toLocaleString("es-AR")
                    : "-"}
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1">
                    <Tooltip content="Editar tipo">
                      <Button
                        isIconOnly
                        variant="light"
                        radius="lg"
                        onPress={() => openEdit(eventType)}
                      >
                        <FaEdit />
                      </Button>
                    </Tooltip>
                    <Tooltip content="Eliminar tipo">
                      <Button
                        isIconOnly
                        variant="light"
                        color="danger"
                        radius="lg"
                        onPress={() => openDelete(eventType)}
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
      </SectionCard>

      <Modal isOpen={isFormOpen} onOpenChange={setIsFormOpen} placement="center">
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader>
                {modalMode === "create" ? "Nuevo tipo de evento" : "Editar tipo"}
              </ModalHeader>
              <ModalBody>
                <Input
                  label="Nombre"
                  value={formValue}
                  onValueChange={setFormValue}
                  placeholder="Capacitaciones"
                  radius="lg"
                  autoFocus
                />
              </ModalBody>
              <ModalFooter>
                <Button variant="light" onPress={onClose} radius="lg">
                  Cancelar
                </Button>
                <Button
                  color="primary"
                  onPress={handleSave}
                  isLoading={submitting}
                  radius="lg"
                >
                  Guardar
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>

      <ConfirmDialog
        isOpen={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        title="Eliminar tipo de evento"
        description={`Se eliminará "${itemToDelete?.eventTypeName ?? ""}". Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        confirmColor="danger"
        onConfirm={handleDelete}
      />
    </div>
  );
}
