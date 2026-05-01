"use client";

import React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Button,
  Card,
  CardBody,
  Chip,
  Divider,
  Input,
  Pagination,
  Select,
  SelectItem,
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
import { useRouter } from "next/navigation";
import { FaSearch, FaEdit, FaTrash } from "react-icons/fa";

import { getUsers, deleteUser } from "@/services/users";
import { getRoles } from "@/services/roles";
import { UserWithRoles } from "@/types/user";
import { Role } from "@/types/role";

const ROLE_LABELS: Record<string, string> = {
  admin: "Admin",
  volunteer: "Voluntario",
  volunteer_in_training: "En formación",
  volunteer_admin: "Admin Voluntarios",
  inventory_admin: "Inv. Admin",
  event_admin: "Eventos Admin",
  emergency_admin: "Emerg. Admin",
};

const ROLE_COLORS: Record<
  string,
  "primary" | "success" | "warning" | "danger" | "secondary" | "default"
> = {
  admin: "danger",
  volunteer: "primary",
  volunteer_in_training: "warning",
  volunteer_admin: "secondary",
  inventory_admin: "warning",
  event_admin: "success",
  emergency_admin: "secondary",
};

export default function UsuariosPage() {
  const router = useRouter();
  const [users, setUsers] = React.useState<UserWithRoles[]>([]);
  const [roles, setRoles] = React.useState<Role[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [query, setQuery] = React.useState("");
  const [selectedRole, setSelectedRole] = React.useState<string>("all");
  const [page, setPage] = React.useState(1);
  const rowsPerPage = 10;
  const searchParams = useSearchParams();
  const [isDeleteOpen, setIsDeleteOpen] = React.useState(false);
  const [itemToDelete, setItemToDelete] = React.useState<number | null>(null);

  const created = searchParams.get("created") === "1";

  React.useEffect(() => {
    Promise.all([getUsers(), getRoles()])
      .then(([usersData, rolesData]) => {
        setUsers(usersData);
        setRoles(rolesData);
      })
      .catch(() => setError("No se pudieron cargar los usuarios."))
      .finally(() => setIsLoading(false));
  }, []);

  const filtered = React.useMemo(() => {
    let result = users;

    if (selectedRole !== "all") {
      result = result.filter((u) =>
        u.roles.some((r) => String(r.id) === selectedRole)
      );
    }

    if (query.trim()) {
      const q = query.trim().toLowerCase();
      result = result.filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.lastName.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q)
      );
    }

    return result;
  }, [users, selectedRole, query]);

  React.useEffect(() => {
    setPage(1);
  }, [query, selectedRole]);

  const pages = Math.max(1, Math.ceil(filtered.length / rowsPerPage));
  const pageItems = filtered.slice(
    (page - 1) * rowsPerPage,
    page * rowsPerPage
  );

  const openDeleteModal = (id: number) => {
    setItemToDelete(id);
    setIsDeleteOpen(true);
  };

  const handleDelete = async () => {
    if (itemToDelete === null) return;
    try {
      await deleteUser(itemToDelete);
      setUsers((prev) => prev.filter((u) => u.id !== itemToDelete));
      setIsDeleteOpen(false);
      setItemToDelete(null);
    } catch {
      setError("Error al eliminar el usuario.");
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Usuarios"
        description="Gestión de usuarios y roles del sistema."
        actions={
          <Button as={Link} href="/usuarios/crear" color="primary" radius="lg">
            Registrar usuario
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
            Usuario creado correctamente.
          </CardBody>
        </Card>
      )}

      <SectionCard>
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="flex flex-1 gap-3">
            <Input
              value={query}
              onValueChange={setQuery}
              startContent={
                <span className="text-foreground/60">
                  <FaSearch />
                </span>
              }
              placeholder="Buscar por nombre o email..."
              aria-label="Buscar usuarios"
              radius="lg"
              className="flex-1"
            />
            <Select
              aria-label="Filtrar por rol"
              placeholder="Todos los roles"
              selectedKeys={new Set([selectedRole])}
              onSelectionChange={(keys) => {
                const key = Array.from(keys)[0];
                setSelectedRole(key ? String(key) : "all");
              }}
              radius="lg"
              className="w-52"
            >
              <>
                <SelectItem key="all">Todos los roles</SelectItem>
                {roles.map((r) => (
                  <SelectItem key={String(r.id)}>
                    {ROLE_LABELS[r.name] ?? r.name}
                  </SelectItem>
                ))}
              </>
            </Select>
          </div>
        </div>

        <Divider className="my-4" />

        <div className="flex justify-between items-center pb-3">
          <p className="text-sm text-foreground/60">
            Mostrando {pageItems.length} de {filtered.length} usuarios
          </p>
        </div>

        <Table aria-label="Listado de usuarios" removeWrapper>
          <TableHeader>
            <TableColumn>Nombre</TableColumn>
            <TableColumn>Email</TableColumn>
            <TableColumn>Roles</TableColumn>
            <TableColumn className="text-right">Acciones</TableColumn>
          </TableHeader>
          <TableBody
            emptyContent={
              isLoading ? "Cargando..." : "No se encontraron usuarios"
            }
            isLoading={isLoading}
          >
            {pageItems.map((u) => (
              <TableRow key={String(u.id)}>
                <TableCell className="font-medium">
                  {u.lastName}, {u.name}
                </TableCell>
                <TableCell className="opacity-70">{u.email}</TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {u.roles.length === 0 ? (
                      <span className="text-foreground/40 text-sm">
                        Sin rol
                      </span>
                    ) : (
                      u.roles.map((r) => (
                        <Chip
                          key={r.id}
                          size="sm"
                          color={ROLE_COLORS[r.name] ?? "default"}
                          variant="flat"
                          radius="sm"
                        >
                          {ROLE_LABELS[r.name] ?? r.name}
                        </Chip>
                      ))
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex gap-2 justify-end">
                    <Tooltip content="Editar">
                      <Button
                        size="sm"
                        variant="flat"
                        radius="lg"
                        onPress={() => router.push(`/usuarios/${u.id}/editar`)}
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
                        onPress={() => openDeleteModal(u.id)}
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
        title="Eliminar usuario"
        description="Esta acción eliminará al usuario y todos sus datos asociados. ¿Deseas continuar?"
        confirmColor="danger"
        confirmLabel="Eliminar"
        onConfirm={handleDelete}
      />
    </div>
  );
}
