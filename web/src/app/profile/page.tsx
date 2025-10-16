"use client";

import { Avatar, Card, CardBody } from "@heroui/react";

export default function ProfilePage() {
  return (
    <div className="max-w-xl space-y-4">
      <h1 className="text-2xl font-semibold">Perfil</h1>

      <Card>
        <CardBody>
          <div className="flex items-center gap-4">
            <Avatar isBordered size="md" name="Juan Pérez" />
            <div>
              <div className="font-medium">Juan Pérez</div>
              <div className="text-foreground/60 text-sm">Admin</div>
            </div>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
