"use client";

import React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Button,
  Card,
  CardBody,
  Divider,
  Input,
  Pagination,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
  Tooltip,
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure,
} from "@heroui/react";
import PageHeader from "@/components/PageHeader";
import SectionCard from "@/components/SectionCard";
import ConfirmDialog from "@/components/ConfirmDialog";
import { FaSearch, FaEdit, FaTrash, FaPlus } from "react-icons/fa";

import { getItemCategories, deleteItemCategory, createItemCategory, updateItemCategory } from "@/services/itemCategories";
import { ItemCategory } from "@/types/itemCategory";

export default function CategoriasPage() {
  const [categories, setCategories] = React.useState<ItemCategory[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [query, setQuery] = React.useState("");
  const [page, setPage] = React.useState(1);
  const rowsPerPage = 5;
  const router = useRouter();
  const searchParams = useSearchParams();
  const [selectedKeys, setSelectedKeys] = React.useState<Set<string> | "all">(
    new Set()
  );
  const [isDeleteOpen, setIsDeleteOpen] = React.useState(false);
  const [itemToDelete, setItemToDelete] = React.useState<number | null>(null);
  
  // Modal para crear/editar
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const [isEditing, setIsEditing] = React.useState(false);
  const [editingId, setEditingId] = React.useState<number | null>(null);
  const [categoryName, setCategoryName] = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const created = searchParams.get("created") === "1";

  const fetchCategories = React.useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await getItemCategories();
      setCategories(data);
      setError(null);
    } catch (err) {
      setError(
        "No se pudieron cargar las categorías. Inténtalo de nuevo más tarde."
      );
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleDelete = async () => {
    const toDelete = new Set(
      selectedKeys === "all"
        ? categories.map((c) => c.id)
        : Array.from(selectedKeys).map(Number)
    );

    if (itemToDelete !== null) {
      toDelete.add(itemToDelete);
    }

    if (toDelete.size === 0) return;

    try {
      await Promise.all(Array.from(toDelete).map((id) => deleteItemCategory(id)));
      // Recargar todas las categorías desde el servidor
      await fetchCategories();
      setSelectedKeys(new Set());
      setIsDeleteOpen(false);
      setItemToDelete(null);
    } catch (err) {
      setError("Error al eliminar categorías.");
      console.error(err);
    }
  };

  const openDeleteModal = (id: number) => {
    setItemToDelete(id);
    setIsDeleteOpen(true);
  };

  const openCreateModal = () => {
    setIsEditing(false);
    setEditingId(null);
    setCategoryName("");
    onOpen();
  };

  const openEditModal = (category: ItemCategory) => {
    setIsEditing(true);
    setEditingId(category.id);
    setCategoryName(category.name);
    onOpen();
  };

  const handleSubmit = async () => {
    if (!categoryName.trim()) return;

    setIsSubmitting(true);
    setError(null);

    try {
      if (isEditing && editingId) {
        await updateItemCategory(editingId, { name: categoryName.trim() });
      } else {
        await createItemCategory({ name: categoryName.trim() });
      }
      // Recargar todas las categorías desde el servidor
      await fetchCategories();
      onOpenChange();
      setCategoryName("");
      setIsEditing(false);
      setEditingId(null);
    } catch (err: any) {
      setError(
        err.response?.data?.error ||
          "Error al guardar la categoría. Inténtalo de nuevo."
      );
      console.error("Error al guardar categoría:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return (categories || []).filter((c) => {
      const matchesQuery = !q || c.name.toLowerCase().includes(q);
      return matchesQuery;
    });
  }, [query, categories]);

  const pages = Math.max(1, Math.ceil(filtered.length / rowsPerPage));
  const pageItems = filtered.slice(
    (page - 1) * rowsPerPage,
    page * rowsPerPage
  );

  React.useEffect(() => {
    setPage(1);
  }, [query]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Categorías de Insumos"
        description="Gestiona las categorías de insumos del inventario."
        breadcrumb={[
          { label: "Insumos", href: "/insumos" },
          { label: "Categorías" },
        ]}
        actions={
          <Button
            color="primary"
            radius="lg"
            startContent={<FaPlus />}
            onPress={openCreateModal}
          >
            Nueva categoría
          </Button>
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
            Categoría creada correctamente.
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
              placeholder="Buscar categoría..."
              aria-label="Buscar categorías"
              radius="lg"
            />
          </div>
        </div>

        <Divider className="my-4" />

        <div className="flex justify-between items-center pb-3">
          <p className="text-sm text-foreground/60">
            Mostrando {pageItems.length} de {filtered.length} categorías
          </p>
        </div>

        <Table
          aria-label="Listado de categorías"
          removeWrapper
          selectionMode="multiple"
          selectedKeys={selectedKeys}
          onSelectionChange={(k) =>
            setSelectedKeys(k as Set<string> | "all")
          }
        >
          <TableHeader>
            <TableColumn>ID</TableColumn>
            <TableColumn>Nombre</TableColumn>
            <TableColumn className="text-right">Acciones</TableColumn>
          </TableHeader>
          <TableBody
            emptyContent={
              isLoading ? "Cargando..." : "No se encontraron categorías"
            }
            isLoading={isLoading}
          >
            {pageItems.map((category) => (
              <TableRow key={String(category.id)}>
                <TableCell className="font-medium">
                  {category.id}
                </TableCell>
                <TableCell className="text-foreground">
                  {category.name}
                </TableCell>
                <TableCell>
                  <div className="flex gap-2 justify-end">
                    <Tooltip content="Editar">
                      <Button
                        size="sm"
                        variant="flat"
                        radius="lg"
                        onPress={() => openEditModal(category)}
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
                        onPress={() => openDeleteModal(category.id)}
                        isIconOnly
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

      <ConfirmDialog
        isOpen={isDeleteOpen}
        onOpenChange={(isOpen) => {
          if (!isOpen) setItemToDelete(null);
          setIsDeleteOpen(isOpen);
        }}
        title="Eliminar categorías"
        description="Esta acción es irreversible. ¿Deseas eliminar la selección?"
        confirmColor="danger"
        confirmLabel="Eliminar"
        onConfirm={handleDelete}
      />

      <Modal isOpen={isOpen} onOpenChange={onOpenChange} placement="center">
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-col gap-1">
                {isEditing ? "Editar categoría" : "Nueva categoría"}
              </ModalHeader>
              <ModalBody>
                <Input
                  label="Nombre de la categoría"
                  placeholder="Ej: Medicación"
                  value={categoryName}
                  onValueChange={setCategoryName}
                  isRequired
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
                  onPress={handleSubmit}
                  isDisabled={!categoryName.trim()}
                  isLoading={isSubmitting}
                  radius="lg"
                >
                  {isEditing ? "Guardar cambios" : "Crear categoría"}
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </div>
  );
}

