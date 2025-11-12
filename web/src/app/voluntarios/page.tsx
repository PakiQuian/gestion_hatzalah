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
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownTrigger,
  Input,
  Kbd,
  Pagination,
  Select,
  SelectItem,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
  Tooltip,
} from "@heroui/react";
import PageHeader from "@/components/PageHeader";
import SectionCard from "@/components/SectionCard";
import ConfirmDialog from "@/components/ConfirmDialog";
import { FaSearch, FaEdit, FaTrash } from "react-icons/fa";

import { getVolunteers, deleteVolunteer } from "@/services/volunteers";
import { Volunteer } from "@/types/volunteer";

type VolunteerListItem = Volunteer;

export default function VoluntariosPage() {
  const [volunteers, setVolunteers] = React.useState<VolunteerListItem[]>([]);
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

  const created = searchParams.get("created") === "1";

  React.useEffect(() => {
    const fetchVolunteers = async () => {
      try {
        setIsLoading(true);
        const data = await getVolunteers();
        setVolunteers(data);
        setError(null);
      } catch (err) {
        setError(
          "No se pudieron cargar los voluntarios. Inténtalo de nuevo más tarde."
        );
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchVolunteers();
  }, []);

  const handleDelete = async () => {
    const toDelete = new Set(
      selectedKeys === "all"
        ? volunteers.map((v) => v.id)
        : Array.from(selectedKeys).map(Number)
    );

    if (itemToDelete !== null) {
      toDelete.add(itemToDelete);
    }

    if (toDelete.size === 0) return;

    try {
      await Promise.all(Array.from(toDelete).map((id) => deleteVolunteer(id)));
      setVolunteers(volunteers.filter((v) => !toDelete.has(v.id)));
      setSelectedKeys(new Set());
      setIsDeleteOpen(false);
      setItemToDelete(null);
    } catch (err) {
      setError("Error al eliminar voluntarios.");
      console.error(err);
    }
  };

  const openDeleteModal = (id: number) => {
    setItemToDelete(id);
    setIsDeleteOpen(true);
  };

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return (volunteers || []).filter((v) => {
      const matchesQuery =
        !q ||
        v.volunteerNumber.toLowerCase().includes(q) ||
        (v.user?.name || "").toLowerCase().includes(q) ||
        (v.user?.lastName || "").toLowerCase().includes(q) ||
        (v.user?.email || "").toLowerCase().includes(q);
      return matchesQuery;
    });
  }, [query, volunteers]);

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
        title="Voluntarios"
        description="Registro y control inicial de los voluntarios."
        actions={
          <Button
            as={Link}
            href="/voluntarios/crear"
            color="primary"
            radius="lg"
          >
            Registrar voluntario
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
            Voluntario creado correctamente.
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
              placeholder="Buscar por nombre, email o número..."
              aria-label="Buscar voluntarios"
              radius="lg"
            />
          </div>
        </div>

        <Divider className="my-4" />

        <Tabs
          aria-label="Vistas"
          variant="underlined"
          color="primary"
          className="-mx-2"
        >
          <Tab key="todos" title={`Todos (${filtered.length})`}>
            <div className="flex justify-between items-center pb-3">
              <p className="text-sm text-foreground/60">
                Mostrando {pageItems.length} de {filtered.length} voluntarios
              </p>
            </div>

            <Table
              aria-label="Listado de voluntarios"
              removeWrapper
              selectionMode="multiple"
              selectedKeys={selectedKeys}
              onSelectionChange={(k) =>
                setSelectedKeys(k as Set<string> | "all")
              }
            >
              <TableHeader>
                <TableColumn>Número</TableColumn>
                <TableColumn>Nombre</TableColumn>
                <TableColumn>Email</TableColumn>
                <TableColumn>Ingreso</TableColumn>
                <TableColumn className="text-right">Acciones</TableColumn>
              </TableHeader>
              <TableBody
                emptyContent={
                  isLoading ? "Cargando..." : "No se encontraron voluntarios"
                }
                isLoading={isLoading}
              >
                {pageItems.map((v) => (
                  <TableRow key={String(v.id)}>
                    <TableCell className="font-medium">
                      {v.volunteerNumber}
                    </TableCell>
                    <TableCell className="text-foreground">
                      {v.user?.lastName || ""}, {v.user?.name || ""}
                    </TableCell>
                    <TableCell className="opacity-70">
                      {v.user?.email || ""}
                    </TableCell>
                    <TableCell>
                      {new Date(v.entryDate).toLocaleDateString()}
                    </TableCell>

                    <TableCell>
                      <div className="flex gap-2 justify-end">
                        <Tooltip content="Editar">
                          <Button
                            size="sm"
                            variant="flat"
                            radius="lg"
                            onPress={() => router.push(`/voluntarios/${v.id}`)}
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
                            onPress={() => openDeleteModal(v.id)}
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
          </Tab>
        </Tabs>
      </SectionCard>

      <ConfirmDialog
        isOpen={isDeleteOpen}
        onOpenChange={(isOpen) => {
          if (!isOpen) setItemToDelete(null);
          setIsDeleteOpen(isOpen);
        }}
        title="Eliminar voluntarios"
        description="Esta acción es irreversible. ¿Deseas eliminar la selección?"
        confirmColor="danger"
        confirmLabel="Eliminar"
        onConfirm={handleDelete}
      />
    </div>
  );
}
