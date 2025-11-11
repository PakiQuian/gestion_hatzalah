"use client";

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

export default function ProfilePage() {
  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Perfil"
        description="Gestiona tu información y preferencias."
      />

      <Card className="border border-foreground/10">
        <CardBody className="space-y-6">
          <div className="flex items-center gap-4">
            <Avatar isBordered size="lg" name="Juan Pérez" />
            <div className="space-y-1">
              <div className="text-lg font-semibold">Juan Pérez</div>
              <div className="text-foreground/60 text-sm">Administrador</div>
              <div className="flex gap-2">
                <Chip size="sm" color="success" variant="flat">
                  Activo
                </Chip>
                <Chip size="sm" variant="flat">
                  Desde 2022
                </Chip>
              </div>
            </div>
          </div>

          <Divider />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Nombre" defaultValue="Juan" radius="lg" />
            <Input label="Apellido" defaultValue="Pérez" radius="lg" />
            <Input
              label="Email"
              type="email"
              defaultValue="juan.perez@hatzalah.org"
              radius="lg"
            />
            <Input
              label="Rol"
              defaultValue="Administrador"
              isReadOnly
              radius="lg"
            />
          </div>

          <div className="flex justify-end">
            <Button color="primary" radius="lg">
              Guardar cambios
            </Button>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
