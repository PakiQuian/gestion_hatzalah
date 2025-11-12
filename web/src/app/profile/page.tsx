"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Avatar,
  Button,
  Card,
  CardBody,
  Chip,
  Divider,
  Input,
} from "@heroui/react";
import PageHeader from "@/components/PageHeader";
import { useAuthStore } from "@/stores/authStore";
import { updateUser } from "@/api/users";
import { FaUserMd } from "react-icons/fa";

export default function ProfilePage() {
  const router = useRouter();
  const { user, setAuth, accessToken, refreshToken } = useAuthStore();

  const [name, setName] = useState(user?.name || "");
  const [lastName, setLastName] = useState(user?.lastName || "");
  const [email, setEmail] = useState(user?.email || "");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <p className="text-foreground/60">Cargando perfil...</p>
        </div>
      </div>
    );
  }

  const handleSave = async () => {
    setError("");
    setSuccess(false);
    setIsLoading(true);

    try {
      const updatedUser = await updateUser(user.id, {
        name,
        lastName,
        email,
      });

      // Update user in store (keep the same tokens)
      if (accessToken && refreshToken) {
        setAuth(accessToken, refreshToken, updatedUser);
      }

      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err.response?.data?.error || "Error al actualizar el perfil");
    } finally {
      setIsLoading(false);
    }
  };

  const getInitials = () => {
    return `${name.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("es-AR", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Perfil"
        description="Gestiona tu información y preferencias."
      />

      <Card className="border border-foreground/10">
        <CardBody className="space-y-6">
          <div className="flex items-center gap-4">
            <Avatar
              isBordered
              size="lg"
              name={getInitials()}
              color="primary"
              fallback={<FaUserMd size={24} />}
            />
            <div className="space-y-1">
              <div className="text-lg font-semibold">
                {user.name} {user.lastName}
              </div>
              <div className="text-foreground/60 text-sm">{user.email}</div>
              <div className="flex gap-2">
                <Chip size="sm" color="success" variant="flat">
                  Activo
                </Chip>
                <Chip size="sm" variant="flat">
                  Desde {formatDate(user.createdAt)}
                </Chip>
              </div>
            </div>
          </div>

          <Divider />

          {error && (
            <div className="text-danger text-sm bg-danger-50 p-3 rounded-lg">
              {error}
            </div>
          )}

          {success && (
            <div className="text-success text-sm bg-success-50 p-3 rounded-lg">
              Perfil actualizado correctamente
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Nombre"
              value={name}
              onValueChange={setName}
              radius="lg"
              isRequired
            />
            <Input
              label="Apellido"
              value={lastName}
              onValueChange={setLastName}
              radius="lg"
              isRequired
            />
            <Input
              label="Email"
              type="email"
              value={email}
              onValueChange={setEmail}
              radius="lg"
              isRequired
              className="md:col-span-2"
            />
          </div>

          <div className="flex justify-end gap-3">
            <Button variant="flat" radius="lg" onPress={() => router.back()}>
              Cancelar
            </Button>
            <Button
              color="primary"
              radius="lg"
              onPress={handleSave}
              isLoading={isLoading}
            >
              Guardar cambios
            </Button>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
