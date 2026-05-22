"use client";

import React from "react";
import {
  Button,
  Card,
  CardBody,
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  Spinner,
} from "@heroui/react";
import Link from "next/link";
import { FaLock } from "react-icons/fa";
import PageHeader from "@/components/PageHeader";
import SectionCard from "@/components/SectionCard";
import { getVolunteers } from "@/services/volunteers";
import { Volunteer } from "@/types/volunteer";
import { useAuthStore } from "@/stores/authStore";
import { getLowStock } from "@/api/inventoryInstances";
import { LowStockResponse } from "@/types/inventoryInstance";
import { FaExclamationTriangle } from "react-icons/fa";

export default function Home() {
  const { roles } = useAuthStore();
  const [recentVolunteers, setRecentVolunteers] = React.useState<Volunteer[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);

  const isAdmin = roles.includes("admin");
  const canSeeLowStock =
    roles.includes("admin") || roles.includes("inventory_admin");

  const [lowStock, setLowStock] = React.useState<LowStockResponse | null>(null);
  const [lowStockLoading, setLowStockLoading] = React.useState(false);

  React.useEffect(() => {
    if (!isAdmin) {
      setIsLoading(false);
      return;
    }
    getVolunteers()
      .then((volunteers) => {
        const sorted = [...volunteers]
          .sort((a, b) => new Date(b.entryDate).getTime() - new Date(a.entryDate).getTime())
          .slice(0, 3);
        setRecentVolunteers(sorted);
      })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, [isAdmin]);

  React.useEffect(() => {
    if (!canSeeLowStock) return;
    setLowStockLoading(true);
    getLowStock()
      .then(setLowStock)
      .catch(() => {})
      .finally(() => setLowStockLoading(false));
  }, [canSeeLowStock]);

  const allFeatures = [
    {
      title: "Gestión de Usuarios",
      description: "Administra usuarios y roles del sistema",
      href: "/voluntarios",
      color: "primary" as const,
      allowedRoles: ["admin"],
    },
    {
      title: "Emergencias",
      description: "Gestiona emergencias y despacho de voluntarios",
      href: "/emergencias",
      color: "danger" as const,
      allowedRoles: ["admin", "emergency_admin"],
    },
    {
      title: "Eventos",
      description: "Administra eventos y capacitaciones",
      href: "/eventos",
      color: "secondary" as const,
      allowedRoles: ["admin", "event_admin", "volunteer"],
    },
    {
      title: "Control de Insumos",
      description: "Gestiona inventario y suministros médicos",
      href: "/insumos",
      color: "warning" as const,
      allowedRoles: ["admin", "inventory_admin"],
    },
    {
      title: "Sedes",
      description: "Administra las sedes de la organización",
      href: "/sedes",
      color: "default" as const,
      allowedRoles: ["admin"],
    },
    {
      title: "Reportes y Análisis",
      description: "Genera reportes y visualiza métricas importantes",
      href: "/reportes",
      color: "success" as const,
      allowedRoles: ["admin", "emergency_admin", "volunteer"],
    },
  ];

  const features = allFeatures.map((f) => ({
    ...f,
    hasAccess: f.allowedRoles.some((r) => roles.includes(r)),
  }));

  const allQuickActions = [
    {
      label: "Registrar usuario",
      href: "/usuarios/crear",
      color: "primary" as const,
      variant: "solid" as const,
      allowedRoles: ["admin"],
    },
    {
      label: "Ver insumos",
      href: "/insumos",
      color: "default" as const,
      variant: "flat" as const,
      allowedRoles: ["admin", "inventory_admin"],
    },
    {
      label: "Ver eventos",
      href: "/eventos",
      color: "default" as const,
      variant: "flat" as const,
      allowedRoles: ["admin", "event_admin", "volunteer"],
    },
    {
      label: "Ver reportes",
      href: "/reportes",
      color: "default" as const,
      variant: "flat" as const,
      allowedRoles: ["admin", "emergency_admin", "volunteer"],
    },
    {
      label: "Ver emergencias",
      href: "/emergencias",
      color: "default" as const,
      variant: "flat" as const,
      allowedRoles: ["admin", "emergency_admin"],
    },
    {
      label: "Mi perfil",
      href: "/profile",
      color: "default" as const,
      variant: "flat" as const,
      allowedRoles: ["admin", "volunteer", "emergency_admin", "event_admin", "inventory_admin"],
    },
  ];

  const quickActions = allQuickActions.filter((a) =>
    a.allowedRoles.some((r) => roles.includes(r))
  );

  return (
    <div className="space-y-10">
      <PageHeader
        title="Gestión Hatzalah"
        description="Centraliza la gestión de voluntarios, insumos y reportes en una plataforma moderna y eficiente"
      />

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {isAdmin && (
          <SectionCard
            title="Usuarios recientes"
            subtitle="Últimos voluntarios registrados"
            actions={
              <Button as={Link} href="/voluntarios" size="sm" radius="lg">
                Ver todos
              </Button>
            }
          >
            {isLoading ? (
              <div className="flex justify-center items-center py-8">
                <Spinner size="lg" />
              </div>
            ) : recentVolunteers.length === 0 ? (
              <p className="text-foreground/60 text-center py-8">
                No hay voluntarios registrados aún.
              </p>
            ) : (
              <Table removeWrapper aria-label="Voluntarios recientes">
                <TableHeader>
                  <TableColumn>Número</TableColumn>
                  <TableColumn>Nombre</TableColumn>
                  <TableColumn>Ingreso</TableColumn>
                </TableHeader>
                <TableBody>
                  {recentVolunteers.map((volunteer) => (
                    <TableRow key={volunteer.id}>
                      <TableCell className="font-medium">
                        {volunteer.volunteerNumber}
                      </TableCell>
                      <TableCell>
                        {volunteer.user
                          ? `${volunteer.user.name} ${volunteer.user.lastName}`
                          : "N/A"}
                      </TableCell>
                      <TableCell>
                        {new Date(volunteer.entryDate).toLocaleDateString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </SectionCard>
        )}

        <SectionCard title="Accesos rápidos" subtitle="Tareas frecuentes">
          <div className="grid grid-cols-2 gap-3">
            {quickActions.map((action) => (
              <Button
                key={action.href}
                as={Link}
                href={action.href}
                color={action.color}
                variant={action.variant}
                radius="lg"
              >
                {action.label}
              </Button>
            ))}
          </div>
        </SectionCard>
      </section>

      {canSeeLowStock && (
        <SectionCard
          title="Stock bajo"
          subtitle="Items que requieren reposición"
          actions={
            <Button as={Link} href="/insumos" size="sm" radius="lg" variant="flat">
              Ver inventario
            </Button>
          }
        >
          {lowStockLoading ? (
            <div className="flex justify-center items-center py-8">
              <Spinner size="lg" />
            </div>
          ) : !lowStock ||
            ((lowStock.headquarterStock?.length ?? 0) === 0 &&
              (lowStock.backpackInstances?.length ?? 0) === 0) ? (
            <p className="text-foreground/60 text-center py-6">
              No hay items en stock bajo. Buen trabajo.
            </p>
          ) : (
            <Table removeWrapper aria-label="Stock bajo">
              <TableHeader>
                <TableColumn>Sede</TableColumn>
                <TableColumn>Item</TableColumn>
                <TableColumn>Restante</TableColumn>
                <TableColumn>Umbral</TableColumn>
              </TableHeader>
              <TableBody emptyContent="—">
                {(lowStock.headquarterStock ?? []).map((row) => (
                  <TableRow key={`${row.headquarterFK}-${row.itemFK}`}>
                    <TableCell className="font-medium">
                      {row.headquarterName}
                    </TableCell>
                    <TableCell>{row.itemName}</TableCell>
                    <TableCell>
                      <span className="inline-flex items-center gap-2 text-danger-600 font-semibold">
                        <FaExclamationTriangle size={12} />
                        {row.totalRemaining} {row.unitOfMeasure}
                      </span>
                    </TableCell>
                    <TableCell>
                      {row.lowStockThreshold} {row.unitOfMeasure}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </SectionCard>
      )}

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {features.map((feature, index) =>
          feature.hasAccess ? (
            <Card
              key={index}
              className="border border-foreground/10 hover:shadow-lg transition-shadow"
              isHoverable
              isPressable
              as={Link}
              href={feature.href}
            >
              <CardBody className="p-6">
                <div className="space-y-3">
                  <h3 className="text-xl font-semibold">{feature.title}</h3>
                  <p className="text-foreground/70">{feature.description}</p>
                  <Button color={feature.color} variant="flat" size="sm" className="mt-2">
                    Acceder
                  </Button>
                </div>
              </CardBody>
            </Card>
          ) : (
            <Card
              key={index}
              className="border border-foreground/10 opacity-50 cursor-not-allowed"
            >
              <CardBody className="p-6">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <h3 className="text-xl font-semibold">{feature.title}</h3>
                    <FaLock className="text-foreground/40" size={14} />
                  </div>
                  <p className="text-foreground/50">{feature.description}</p>
                  <Button variant="flat" size="sm" className="mt-2" isDisabled>
                    Sin acceso
                  </Button>
                </div>
              </CardBody>
            </Card>
          )
        )}
      </section>

    </div>
  );
}
