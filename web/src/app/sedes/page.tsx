"use client";

import React from "react";
import Link from "next/link";
import {
  Button,
  Card,
  CardBody,
  Divider,
  Pagination,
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
import { FaEdit, FaPlus, FaTrash } from "react-icons/fa";
import PageHeader from "@/components/PageHeader";
import SectionCard from "@/components/SectionCard";
import ConfirmDialog from "@/components/ConfirmDialog";
import { getHeadquarters, deleteHeadquarters } from "@/services/headquarters";
import { getInstitutions, deleteInstitution } from "@/services/institutions";
import { Headquarters } from "@/types/headquarters";
import { Institution } from "@/types/institution";
import { useSearchParams } from "next/navigation";

export default function SedesPage() {
  const [headquarters, setHeadquarters] = React.useState<Headquarters[]>([]);
  const [institutions, setInstitutions] = React.useState<Institution[]>([]);
  const [isLoadingHQ, setIsLoadingHQ] = React.useState(true);
  const [isLoadingInst, setIsLoadingInst] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [hqPage, setHqPage] = React.useState(1);
  const [instPage, setInstPage] = React.useState(1);
  const rowsPerPage = 10;
  const searchParams = useSearchParams();
  const createdHQ = searchParams.get("created") === "1";
  const createdInst = searchParams.get("createdInstitution") === "1";

  const [isDeleteHQOpen, setIsDeleteHQOpen] = React.useState(false);
  const [toDeleteHQ, setToDeleteHQ] = React.useState<number | null>(null);
  const [isDeleteInstOpen, setIsDeleteInstOpen] = React.useState(false);
  const [toDeleteInst, setToDeleteInst] = React.useState<number | null>(null);

  const fetchHeadquarters = React.useCallback(async () => {
    try {
      setIsLoadingHQ(true);
      const data = await getHeadquarters();
      setHeadquarters(data);
      setError(null);
    } catch (err) {
      setError("No se pudieron cargar las sedes.");
      console.error(err);
    } finally {
      setIsLoadingHQ(false);
    }
  }, []);

  const fetchInstitutions = React.useCallback(async () => {
    try {
      setIsLoadingInst(true);
      const data = await getInstitutions();
      setInstitutions(data);
      setError(null);
    } catch (err) {
      setError("No se pudieron cargar las instituciones.");
      console.error(err);
    } finally {
      setIsLoadingInst(false);
    }
  }, []);

  React.useEffect(() => {
    fetchHeadquarters();
    fetchInstitutions();
  }, [fetchHeadquarters, fetchInstitutions]);

  const hqPages = Math.max(1, Math.ceil(headquarters.length / rowsPerPage));
  const hqItems = headquarters.slice(
    (hqPage - 1) * rowsPerPage,
    hqPage * rowsPerPage
  );

  const instPages = Math.max(1, Math.ceil(institutions.length / rowsPerPage));
  const instItems = institutions.slice(
    (instPage - 1) * rowsPerPage,
    instPage * rowsPerPage
  );

  const handleDeleteHQ = async () => {
    if (toDeleteHQ === null) return;
    try {
      await deleteHeadquarters(toDeleteHQ);
      setHeadquarters((prev) => prev.filter((h) => h.id !== toDeleteHQ));
      setIsDeleteHQOpen(false);
      setToDeleteHQ(null);
    } catch (err) {
      setError("Error al eliminar la sede.");
      console.error(err);
    }
  };

  const handleDeleteInst = async () => {
    if (toDeleteInst === null) return;
    try {
      await deleteInstitution(toDeleteInst);
      setInstitutions((prev) => prev.filter((i) => i.id !== toDeleteInst));
      setIsDeleteInstOpen(false);
      setToDeleteInst(null);
    } catch (err) {
      setError("Error al eliminar la institución.");
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sedes e Instituciones"
        description="Gestión de sedes operativas e instituciones."
      />

      {error && (
        <Card className="bg-danger-50 border border-danger-200">
          <CardBody className="text-danger-700">{error}</CardBody>
        </Card>
      )}

      {createdHQ && (
        <Card className="bg-success-50 border border-success-200">
          <CardBody className="text-success-700">
            Sede creada correctamente.
          </CardBody>
        </Card>
      )}

      {createdInst && (
        <Card className="bg-success-50 border border-success-200">
          <CardBody className="text-success-700">
            Institución creada correctamente.
          </CardBody>
        </Card>
      )}

      <SectionCard>
        <Tabs aria-label="Sedes e Instituciones" radius="lg">
          <Tab key="sedes" title="Sedes">
            <div className="space-y-4 pt-2">
              <div className="flex justify-between items-center">
                <p className="text-sm text-foreground/60">
                  Mostrando {hqItems.length} de {headquarters.length} sedes
                </p>
                <Button
                  as={Link}
                  href="/sedes/crear"
                  color="primary"
                  radius="lg"
                  size="sm"
                  startContent={<FaPlus />}
                >
                  Nueva sede
                </Button>
              </div>

              <Divider />

              <Table aria-label="Listado de sedes" removeWrapper>
                <TableHeader>
                  <TableColumn>ID</TableColumn>
                  <TableColumn>Nombre</TableColumn>
                  <TableColumn>Dirección</TableColumn>
                  <TableColumn className="text-right">Acciones</TableColumn>
                </TableHeader>
                <TableBody
                  emptyContent={
                    isLoadingHQ ? "Cargando..." : "No hay sedes registradas"
                  }
                  isLoading={isLoadingHQ}
                >
                  {hqItems.map((hq) => (
                    <TableRow key={String(hq.id)}>
                      <TableCell className="font-medium">{hq.id}</TableCell>
                      <TableCell className="font-medium text-foreground">
                        {hq.name}
                      </TableCell>
                      <TableCell className="text-foreground/70">
                        {hq.address}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2 justify-end">
                          <Tooltip content="Editar">
                            <Button
                              as={Link}
                              href={`/sedes/${hq.id}/editar`}
                              size="sm"
                              variant="flat"
                              color="default"
                              radius="lg"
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
                              isIconOnly
                              onPress={() => {
                                setToDeleteHQ(hq.id);
                                setIsDeleteHQOpen(true);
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
                  total={hqPages}
                  page={hqPage}
                  onChange={setHqPage}
                  showControls
                  className="justify-center"
                />
              </div>
            </div>
          </Tab>

          <Tab key="instituciones" title="Instituciones">
            <div className="space-y-4 pt-2">
              <div className="flex justify-between items-center">
                <p className="text-sm text-foreground/60">
                  Mostrando {instItems.length} de {institutions.length}{" "}
                  instituciones
                </p>
                <Button
                  as={Link}
                  href="/sedes/instituciones/crear"
                  color="primary"
                  radius="lg"
                  size="sm"
                  startContent={<FaPlus />}
                >
                  Nueva institución
                </Button>
              </div>

              <Divider />

              <Table aria-label="Listado de instituciones" removeWrapper>
                <TableHeader>
                  <TableColumn>ID</TableColumn>
                  <TableColumn>Nombre</TableColumn>
                  <TableColumn>Dirección</TableColumn>
                  <TableColumn>Teléfono</TableColumn>
                  <TableColumn className="text-right">Acciones</TableColumn>
                </TableHeader>
                <TableBody
                  emptyContent={
                    isLoadingInst
                      ? "Cargando..."
                      : "No hay instituciones registradas"
                  }
                  isLoading={isLoadingInst}
                >
                  {instItems.map((inst) => (
                    <TableRow key={String(inst.id)}>
                      <TableCell className="font-medium">{inst.id}</TableCell>
                      <TableCell className="font-medium text-foreground">
                        {inst.name}
                      </TableCell>
                      <TableCell className="text-foreground/70">
                        {inst.address}
                      </TableCell>
                      <TableCell className="text-foreground/70">
                        {inst.phone}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2 justify-end">
                          <Tooltip content="Editar">
                            <Button
                              as={Link}
                              href={`/sedes/instituciones/${inst.id}/editar`}
                              size="sm"
                              variant="flat"
                              color="default"
                              radius="lg"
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
                              isIconOnly
                              onPress={() => {
                                setToDeleteInst(inst.id);
                                setIsDeleteInstOpen(true);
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
                  total={instPages}
                  page={instPage}
                  onChange={setInstPage}
                  showControls
                  className="justify-center"
                />
              </div>
            </div>
          </Tab>
        </Tabs>
      </SectionCard>

      <ConfirmDialog
        isOpen={isDeleteHQOpen}
        onOpenChange={(isOpen) => {
          if (!isOpen) setToDeleteHQ(null);
          setIsDeleteHQOpen(isOpen);
        }}
        title="Eliminar sede"
        description="Esta acción es irreversible. ¿Deseas eliminar la sede seleccionada?"
        confirmColor="danger"
        confirmLabel="Eliminar"
        onConfirm={handleDeleteHQ}
      />

      <ConfirmDialog
        isOpen={isDeleteInstOpen}
        onOpenChange={(isOpen) => {
          if (!isOpen) setToDeleteInst(null);
          setIsDeleteInstOpen(isOpen);
        }}
        title="Eliminar institución"
        description="Esta acción es irreversible. ¿Deseas eliminar la institución seleccionada?"
        confirmColor="danger"
        confirmLabel="Eliminar"
        onConfirm={handleDeleteInst}
      />
    </div>
  );
}
