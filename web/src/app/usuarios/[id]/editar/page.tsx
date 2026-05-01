"use client";

import React from "react";
import { useRouter, useParams } from "next/navigation";
import {
  Button,
  Card,
  CardBody,
  Divider,
  Input,
  Select,
  SelectItem,
  Spinner,
} from "@heroui/react";
import PageHeader from "@/components/PageHeader";
import { getRoles, getUserRoles, assignRole, removeRole } from "@/services/roles";
import { getUserById, updateUser } from "@/services/users";
import { getVolunteerByUserFK, createVolunteerRecord } from "@/api/volunteers";
import { Role } from "@/types/role";
import { Volunteer } from "@/types/volunteer";

const ROLE_LABELS: Record<string, string> = {
  admin: "Administrador",
  volunteer: "Voluntario",
  inventory_admin: "Admin de Inventario",
  event_admin: "Admin de Eventos",
  emergency_admin: "Admin de Emergencias",
};

export default function EditarUsuarioPage() {
  const router = useRouter();
  const params = useParams();
  const userId = Number(params.id);

  const [loading, setLoading] = React.useState(true);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const [allRoles, setAllRoles] = React.useState<Role[]>([]);
  const [originalRoleIds, setOriginalRoleIds] = React.useState<Set<number>>(new Set());
  const [existingVolunteer, setExistingVolunteer] = React.useState<Volunteer | null>(null);

  const [name, setName] = React.useState("");
  const [lastName, setLastName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [selectedRoleIds, setSelectedRoleIds] = React.useState<Set<string>>(new Set());
  const [volunteerNumber, setVolunteerNumber] = React.useState("");
  const [entryDate, setEntryDate] = React.useState("");

  React.useEffect(() => {
    async function load() {
      try {
        const [user, userRoles, roles, volunteer] = await Promise.all([
          getUserById(userId),
          getUserRoles(userId),
          getRoles(),
          getVolunteerByUserFK(userId),
        ]);
        setName(user.name);
        setLastName(user.lastName);
        setEmail(user.email);
        setAllRoles(roles);
        const roleIdSet = new Set(userRoles.map((r) => r.id));
        setOriginalRoleIds(roleIdSet);
        setSelectedRoleIds(new Set(userRoles.map((r) => String(r.id))));
        setExistingVolunteer(volunteer);
      } catch {
        setError("No se pudieron cargar los datos del usuario.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [userId]);

  const selectedRoles = allRoles.filter((r) => selectedRoleIds.has(String(r.id)));
  const isVolunteer = selectedRoles.some((r) => r.name === "volunteer");
  const volunteerRoleId = allRoles.find((r) => r.name === "volunteer")?.id;
  const volunteerRoleNewlyAdded =
    isVolunteer &&
    volunteerRoleId !== undefined &&
    !originalRoleIds.has(volunteerRoleId) &&
    !existingVolunteer;

  const isValid =
    name.trim().length > 1 &&
    lastName.trim().length > 1 &&
    /.+@.+\..+/.test(email) &&
    selectedRoleIds.size > 0 &&
    (!volunteerRoleNewlyAdded || (volunteerNumber.trim().length > 0 && !!entryDate));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isValid) return;

    setSubmitting(true);
    setError(null);

    try {
      await updateUser(userId, { name, lastName, email });

      const newRoleIds = new Set(Array.from(selectedRoleIds).map(Number));
      const toAdd = Array.from(newRoleIds).filter((id) => !originalRoleIds.has(id));
      const toRemove = Array.from(originalRoleIds).filter((id) => !newRoleIds.has(id));

      await Promise.all([
        ...toAdd.map((id) => assignRole(userId, id)),
        ...toRemove.map((id) => removeRole(userId, id)),
      ]);

      if (volunteerRoleNewlyAdded) {
        await createVolunteerRecord({
          userFK: userId,
          volunteerNumber: volunteerNumber.trim(),
          entryDate: new Date(entryDate).toISOString(),
        });
      }

      router.push("/voluntarios");
    } catch (err: unknown) {
      const apiError = err as { response?: { data?: { error?: string } } };
      setError(apiError.response?.data?.error || "Error al actualizar el usuario.");
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center py-24">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Editar usuario"
        description="Modificá la información y los roles del usuario."
        breadcrumb={[
          { label: "Usuarios", href: "/voluntarios" },
          { label: "Editar" },
        ]}
      />

      {error && (
        <Card className="bg-danger-50 border border-danger-200">
          <CardBody className="text-danger-700">{error}</CardBody>
        </Card>
      )}

      <form onSubmit={onSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="md:col-span-2 border border-foreground/10">
          <CardBody className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Nombre"
                value={name}
                onValueChange={setName}
                isRequired
                radius="lg"
              />
              <Input
                label="Apellido"
                value={lastName}
                onValueChange={setLastName}
                isRequired
                radius="lg"
              />
              <Input
                type="email"
                label="Email"
                value={email}
                onValueChange={setEmail}
                isRequired
                radius="lg"
                className="md:col-span-2"
              />
              <Select
                label="Roles"
                placeholder="Seleccioná uno o más roles"
                selectionMode="multiple"
                selectedKeys={selectedRoleIds}
                onSelectionChange={(keys) =>
                  setSelectedRoleIds(new Set(Array.from(keys).map(String)))
                }
                isRequired
                radius="lg"
                className="md:col-span-2"
              >
                {allRoles.map((role) => (
                  <SelectItem key={String(role.id)}>
                    {ROLE_LABELS[role.name] ?? role.name}
                  </SelectItem>
                ))}
              </Select>
            </div>

            {volunteerRoleNewlyAdded && (
              <>
                <Divider />
                <p className="text-sm font-medium text-foreground/70">
                  Datos de voluntario
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Número de voluntario"
                    placeholder="HZ-001"
                    value={volunteerNumber}
                    onValueChange={setVolunteerNumber}
                    isRequired
                    radius="lg"
                  />
                  <Input
                    type="date"
                    label="Fecha de ingreso"
                    value={entryDate}
                    onValueChange={setEntryDate}
                    isRequired
                    radius="lg"
                  />
                </div>
              </>
            )}

            <Divider />

            <div className="flex items-center justify-between">
              <Button variant="light" radius="lg" onPress={() => router.back()}>
                Cancelar
              </Button>
              <Button
                color="primary"
                type="submit"
                isDisabled={!isValid}
                isLoading={submitting}
                radius="lg"
              >
                Guardar cambios
              </Button>
            </div>
          </CardBody>
        </Card>
      </form>
    </div>
  );
}
