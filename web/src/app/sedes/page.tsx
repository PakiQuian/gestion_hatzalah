"use client";

import React from "react";
import Link from "next/link";
import {
  Button,
  Card,
  CardBody,
  Divider,
  Pagination,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
  Tooltip,
} from "@heroui/react";
import { FaPlus, FaTrash } from "react-icons/fa";
import PageHeader from "@/components/PageHeader";
import SectionCard from "@/components/SectionCard";
import ConfirmDialog from "@/components/ConfirmDialog";
import { getHeadquarters, deleteHeadquarters } from "@/services/headquarters";
import { Headquarters } from "@/types/headquarters";
import { useSearchParams } from "next/navigation";

export default function SedesPage() {
  const [headquarters, setHeadquarters] = React.useState<Headquarters[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [page, setPage] = React.useState(1);
  const rowsPerPage = 10;
  const searchParams = useSearchParams();
  const created = searchParams.get("created") === "1";

  const [isDeleteOpen, setIsDeleteOpen] = React.useState(false);
  const [toDelete, setToDelete] = React.useState<number | null>(null);

  const fetchHeadquarters = React.useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await getHeadquarters();
      setHeadquarters(data);
      setError(null);
    } catch (err) {
      setError("No se pudieron cargar las sedes.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchHeadquarters();
  }, [fetchHeadquarters]);

  const pages = Math.max(1, Math.ceil(headquarters.length / rowsPerPage));
  const pageItems = headquarters.slice(
    (page - 1) * rowsPerPage,
    page * rowsPerPage
  );

  const handleDelete = async () => {
    if (toDelete === null) return;
    try {
      await deleteHeadquarters(toDelete);
      setHeadquarters((prev) => prev.filter((h) => h.id !== toDelete));
      setIsDeleteOpen(false);
      setToDelete(null);
    } catch (err) {
      setError("Error al eliminar la sede.");
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sedes"
        description="Gestión de sedes operativas."
        actions={
          <Button
            as={Link}
            href="/sedes/crear"
            color="primary"
            radius="lg"
            startContent={<FaPlus />}
          >
            Nueva sede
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
            Sede creada correctamente.
          </CardBody>
        </Card>
      )}

      <SectionCard>
        <div className="flex justify-between items-center pb-3">
          <p className="text-sm text-foreground/60">
            Mostrando {pageItems.length} de {headquarters.length} sedes
          </p>
        </div>

        <Divider className="mb-4" />

        <Table aria-label="Listado de sedes" removeWrapper>
          <TableHeader>
            <TableColumn>ID</TableColumn>
            <TableColumn>Nombre</TableColumn>
            <TableColumn>Dirección</TableColumn>
            <TableColumn className="text-right">Acciones</TableColumn>
          </TableHeader>
          <TableBody
            emptyContent={isLoading ? "Cargando..." : "No hay sedes registradas"}
            isLoading={isLoading}
          >
            {pageItems.map((hq) => (
              <TableRow key={String(hq.id)}>
                <TableCell className="font-medium">{hq.id}</TableCell>
                <TableCell className="font-medium text-foreground">
                  {hq.name}
                </TableCell>
                <TableCell className="text-foreground/70">{hq.address}</TableCell>
                <TableCell>
                  <div className="flex gap-2 justify-end">
                    <Tooltip color="danger" content="Eliminar">
                      <Button
                        size="sm"
                        variant="flat"
                        color="danger"
                        radius="lg"
                        isIconOnly
                        onPress={() => {
                          setToDelete(hq.id);
                          setIsDeleteOpen(true);
                        }}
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
          if (!isOpen) setToDelete(null);
          setIsDeleteOpen(isOpen);
        }}
        title="Eliminar sede"
        description="Esta acción es irreversible. ¿Deseas eliminar la sede seleccionada?"
        confirmColor="danger"
        confirmLabel="Eliminar"
        onConfirm={handleDelete}
      />
    </div>
  );
}
