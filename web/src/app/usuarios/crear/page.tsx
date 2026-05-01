"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
  Button,
  Card,
  CardBody,
  Divider,
  Input,
  Select,
  SelectItem,
} from "@heroui/react";
import PageHeader from "@/components/PageHeader";
import { getRoles } from "@/services/roles";
import { createUserWithRole } from "@/services/users";
import { Role } from "@/types/role";

const ROLE_LABELS: Record<string, string> = {
  admin: "Administrador",
  volunteer: "Voluntario",
  volunteer_in_training: "Voluntario en formación",
  volunteer_admin: "Admin de Voluntarios",
  inventory_admin: "Admin de Inventario",
  event_admin: "Admin de Eventos",
  emergency_admin: "Admin de Emergencias",
};

export default function NuevoUsuarioPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [roles, setRoles] = React.useState<Role[]>([]);

  const [name, setName] = React.useState("");
  const [lastName, setLastName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [selectedRoleIds, setSelectedRoleIds] = React.useState<Set<string>>(new Set());
  const [volunteerNumber, setVolunteerNumber] = React.useState("");
  const [entryDate, setEntryDate] = React.useState("");

  React.useEffect(() => {
    getRoles().then(setRoles).catch(() => setError("No se pudieron cargar los roles."));
  }, []);

  const selectedRoles = roles.filter((r) => selectedRoleIds.has(String(r.id)));
  const isVolunteer = selectedRoles.some((r) => r.name === "volunteer");
  const isVolunteerInTraining = selectedRoles.some((r) => r.name === "volunteer_in_training");
  const needsVolunteerFields = isVolunteer || isVolunteerInTraining;

  const isValid =
    name.trim().length > 1 &&
    lastName.trim().length > 1 &&
    /.+@.+\..+/.test(email) &&
    password.length >= 6 &&
    selectedRoleIds.size > 0 &&
    (!needsVolunteerFields || (volunteerNumber.trim().length > 0 && !!entryDate));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isValid) return;

    setSubmitting(true);
    setError(null);

    try {
      await createUserWithRole({
        email,
        password,
        name,
        lastName,
        roleIds: Array.from(selectedRoleIds).map(Number),
        ...(needsVolunteerFields && {
          volunteerNumber: volunteerNumber.trim(),
          entryDate: new Date(entryDate).toISOString(),
          isInTraining: isVolunteerInTraining && !isVolunteer,
        }),
      });
      router.push("/voluntarios?created=1");
    } catch (err: unknown) {
      const apiError = err as { response?: { data?: { error?: string } } };
      setError(
        apiError.response?.data?.error ||
          "Error al crear el usuario. Inténtalo de nuevo."
      );
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Registrar usuario"
        description="Cargá la información del nuevo usuario y asigná sus roles."
        breadcrumb={[
          { label: "Usuarios", href: "/voluntarios" },
          { label: "Nuevo usuario" },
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
                placeholder="María"
                value={name}
                onValueChange={setName}
                isRequired
                radius="lg"
              />
              <Input
                label="Apellido"
                placeholder="García"
                value={lastName}
                onValueChange={setLastName}
                isRequired
                radius="lg"
              />
              <Input
                type="email"
                label="Email"
                placeholder="nombre.apellido@hatzalah.org"
                value={email}
                onValueChange={setEmail}
                isRequired
                radius="lg"
              />
              <Input
                type="password"
                label="Contraseña"
                placeholder="Mínimo 6 caracteres"
                value={password}
                onValueChange={setPassword}
                isRequired
                radius="lg"
                description="Mínimo 6 caracteres"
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
                {roles.map((role) => (
                  <SelectItem key={String(role.id)}>
                    {ROLE_LABELS[role.name] ?? role.name}
                  </SelectItem>
                ))}
              </Select>
            </div>

            {needsVolunteerFields && (
              <>
                <Divider />
                <p className="text-sm font-medium text-foreground/70">
                  {isVolunteerInTraining && !isVolunteer
                    ? "Datos del aspirante"
                    : "Datos de voluntario"}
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
                Guardar usuario
              </Button>
            </div>
          </CardBody>
        </Card>
      </form>
    </div>
  );
}
