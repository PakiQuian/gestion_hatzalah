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
import { FaTrash } from "react-icons/fa";
import PageHeader from "@/components/PageHeader";
import { getHeadquarterById, updateHeadquarters } from "@/services/headquarters";
import { getUsers } from "@/services/users";
import {
  getHeadquarterResponsibles,
  addHeadquarterResponsible,
  removeHeadquarterResponsible,
} from "@/api/responsibles";
import { Headquarters } from "@/types/headquarters";
import { UserWithRoles } from "@/types/user";
import { ResponsibleHeadquarter } from "@/types/responsible";

export default function EditarSedePage() {
  const router = useRouter();
  const params = useParams();
  const id = Number(params.id);

  const [hq, setHq] = React.useState<Headquarters | null>(null);
  const [name, setName] = React.useState("");
  const [address, setAddress] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  const [users, setUsers] = React.useState<UserWithRoles[]>([]);
  const [responsibles, setResponsibles] = React.useState<ResponsibleHeadquarter[]>([]);
  const [selectedUserId, setSelectedUserId] = React.useState<string>("");
  const [addingResponsible, setAddingResponsible] = React.useState(false);

  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    async function load() {
      try {
        const [hqData, usersData, responsiblesData] = await Promise.all([
          getHeadquarterById(id),
          getUsers(),
          getHeadquarterResponsibles(id),
        ]);
        setHq(hqData);
        setName(hqData.name);
        setAddress(hqData.address);
        setUsers(usersData);
        setResponsibles(responsiblesData);
      } catch (err) {
        setError("Error al cargar los datos.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  const isValid = name.trim().length > 0 && address.trim().length > 0;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isValid) return;
    setSubmitting(true);
    setError(null);
    try {
      await updateHeadquarters(id, { name: name.trim(), address: address.trim() });
      router.push("/sedes");
    } catch (err: unknown) {
      const apiError = err as { response?: { data?: { error?: string } } };
      setError(apiError.response?.data?.error ?? "Error al guardar.");
      setSubmitting(false);
    }
  }

  async function handleAddResponsible() {
    if (!selectedUserId) return;
    setAddingResponsible(true);
    setError(null);
    try {
      const added = await addHeadquarterResponsible(id, Number(selectedUserId));
      const user = users.find((u) => u.id === Number(selectedUserId));
      setResponsibles((prev) => [...prev, { ...added, user }]);
      setSelectedUserId("");
    } catch (err: unknown) {
      const apiError = err as { response?: { data?: { error?: string } } };
      setError(apiError.response?.data?.error ?? "Error al agregar responsable.");
    } finally {
      setAddingResponsible(false);
    }
  }

  async function handleRemoveResponsible(userFK: number) {
    try {
      await removeHeadquarterResponsible(id, userFK);
      setResponsibles((prev) => prev.filter((r) => r.userFK !== userFK));
    } catch (err) {
      setError("Error al quitar responsable.");
      console.error(err);
    }
  }

  const responsibleUserIds = new Set(responsibles.map((r) => r.userFK));
  const availableUsers = users.filter((u) => !responsibleUserIds.has(u.id));

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!hq) {
    return (
      <Card className="bg-danger-50 border border-danger-200">
        <CardBody className="text-danger-700">Sede no encontrada.</CardBody>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Editar sede"
        description={`Editando: ${hq.name}`}
        breadcrumb={[
          { label: "Sedes", href: "/sedes" },
          { label: "Editar sede" },
        ]}
      />

      {error && (
        <Card className="bg-danger-50 border border-danger-200">
          <CardBody className="text-danger-700">{error}</CardBody>
        </Card>
      )}

      <form onSubmit={onSubmit}>
        <Card className="border border-foreground/10">
          <CardBody className="space-y-4">
            <Input
              label="Nombre"
              value={name}
              onValueChange={setName}
              isRequired
              radius="lg"
            />
            <Input
              label="Dirección"
              value={address}
              onValueChange={setAddress}
              isRequired
              radius="lg"
            />
            <Divider />
            <div className="flex justify-between">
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

      <Card className="border border-foreground/10">
        <CardBody className="space-y-4">
          <p className="font-semibold text-foreground">Responsables</p>
          <Divider />

          {responsibles.length === 0 ? (
            <p className="text-sm text-foreground/50">Sin responsables asignados.</p>
          ) : (
            <div className="space-y-2">
              {responsibles.map((r) => (
                <div
                  key={r.userFK}
                  className="flex items-center justify-between rounded-lg border border-foreground/10 px-3 py-2"
                >
                  <span className="text-sm text-foreground">
                    {r.user
                      ? `${r.user.name} ${r.user.lastName} — ${r.user.email}`
                      : `Usuario #${r.userFK}`}
                  </span>
                  <Button
                    size="sm"
                    variant="flat"
                    color="danger"
                    radius="lg"
                    isIconOnly
                    onPress={() => handleRemoveResponsible(r.userFK)}
                  >
                    <FaTrash />
                  </Button>
                </div>
              ))}
            </div>
          )}

          <Divider />

          <div className="flex gap-2 items-end">
            <Select
              label="Agregar responsable"
              placeholder="Seleccioná un usuario"
              selectedKeys={selectedUserId ? new Set([selectedUserId]) : new Set()}
              onSelectionChange={(keys) => {
                const val = Array.from(keys)[0];
                setSelectedUserId(val ? String(val) : "");
              }}
              radius="lg"
              className="flex-1"
            >
              {availableUsers.map((u) => (
                <SelectItem key={String(u.id)}>
                  {`${u.name} ${u.lastName} — ${u.email}`}
                </SelectItem>
              ))}
            </Select>
            <Button
              color="primary"
              radius="lg"
              isDisabled={!selectedUserId}
              isLoading={addingResponsible}
              onPress={handleAddResponsible}
            >
              Agregar
            </Button>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
