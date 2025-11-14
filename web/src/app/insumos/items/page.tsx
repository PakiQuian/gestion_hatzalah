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
  Chip,
} from "@heroui/react";
import PageHeader from "@/components/PageHeader";
import SectionCard from "@/components/SectionCard";
import ConfirmDialog from "@/components/ConfirmDialog";
import { FaSearch, FaEdit, FaTrash, FaPlus } from "react-icons/fa";

import { getItems, deleteItem } from "@/services/items";
import { Item } from "@/types/item";

export default function ItemsPage() {
  const [items, setItems] = React.useState<Item[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [query, setQuery] = React.useState("");
  const [page, setPage] = React.useState(1);
  const rowsPerPage = 10;
  const router = useRouter();
  const searchParams = useSearchParams();
  const [selectedKeys, setSelectedKeys] = React.useState<Set<string> | "all">(
    new Set()
  );
  const [isDeleteOpen, setIsDeleteOpen] = React.useState(false);
  const [itemToDelete, setItemToDelete] = React.useState<number | null>(null);

  const created = searchParams.get("created") === "1";

  const fetchItems = React.useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await getItems();
      setItems(data);
      setError(null);
    } catch (err) {
      setError(
        "No se pudieron cargar los items. Inténtalo de nuevo más tarde."
      );
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const handleDelete = async () => {
    const toDelete = new Set(
      selectedKeys === "all"
        ? items.map((i) => i.id)
        : Array.from(selectedKeys).map(Number)
    );

    if (itemToDelete !== null) {
      toDelete.add(itemToDelete);
    }

    if (toDelete.size === 0) return;

    try {
      await Promise.all(Array.from(toDelete).map((id) => deleteItem(id)));
      await fetchItems();
      setSelectedKeys(new Set());
      setIsDeleteOpen(false);
      setItemToDelete(null);
    } catch (err) {
      setError("Error al eliminar items.");
      console.error(err);
    }
  };

  const openDeleteModal = (id: number) => {
    setItemToDelete(id);
    setIsDeleteOpen(true);
  };

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return (items || []).filter((item) => {
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.itemCategory?.name.toLowerCase().includes(q);
      return matchesQuery;
    });
  }, [query, items]);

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
        title="Items"
        description="Gestión de items del inventario."
        breadcrumb={[
          { label: "Insumos", href: "/insumos" },
          { label: "Items" },
        ]}
        actions={
          <Button
            as={Link}
            href="/insumos/items/crear"
            color="primary"
            radius="lg"
            startContent={<FaPlus />}
          >
            Nuevo item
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
            Item creado correctamente.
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
              placeholder="Buscar item..."
              aria-label="Buscar items"
              radius="lg"
            />
          </div>
        </div>

        <Divider className="my-4" />

        <div className="flex justify-between items-center pb-3">
          <p className="text-sm text-foreground/60">
            Mostrando {pageItems.length} de {filtered.length} items
          </p>
        </div>

        <Table
          aria-label="Listado de items"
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
            <TableColumn>Descripción</TableColumn>
            <TableColumn>Categoría</TableColumn>
            <TableColumn>Rastreable</TableColumn>
            <TableColumn>Mantenimiento</TableColumn>
            <TableColumn className="text-right">Acciones</TableColumn>
          </TableHeader>
          <TableBody
            emptyContent={
              isLoading ? "Cargando..." : "No se encontraron items"
            }
            isLoading={isLoading}
          >
            {pageItems.map((item) => (
              <TableRow key={String(item.id)}>
                <TableCell className="font-medium">
                  {item.id}
                </TableCell>
                <TableCell className="text-foreground font-medium">
                  {item.name}
                </TableCell>
                <TableCell className="text-foreground/70">
                  {item.description.length > 50
                    ? `${item.description.substring(0, 50)}...`
                    : item.description}
                </TableCell>
                <TableCell>
                  <Chip size="sm" variant="flat">
                    {item.itemCategory?.name || "Sin categoría"}
                  </Chip>
                </TableCell>
                <TableCell>
                  {item.isTraceable ? (
                    <Chip size="sm" color="success" variant="flat">
                      Sí
                    </Chip>
                  ) : (
                    <Chip size="sm" variant="flat">
                      No
                    </Chip>
                  )}
                </TableCell>
                <TableCell>
                  {item.requiresMaintenance ? (
                    <Chip size="sm" color="warning" variant="flat">
                      {item.maintenanceIntervalDays} días
                    </Chip>
                  ) : (
                    <Chip size="sm" variant="flat">
                      No
                    </Chip>
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex gap-2 justify-end">
                    <Tooltip content="Editar">
                      <Button
                        size="sm"
                        variant="flat"
                        radius="lg"
                        onPress={() => router.push(`/insumos/items/${item.id}`)}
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
                        onPress={() => openDeleteModal(item.id)}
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
        title="Eliminar items"
        description="Esta acción es irreversible. ¿Deseas eliminar la selección?"
        confirmColor="danger"
        confirmLabel="Eliminar"
        onConfirm={handleDelete}
      />
    </div>
  );
}

