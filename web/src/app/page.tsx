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
import PageHeader from "@/components/PageHeader";
import SectionCard from "@/components/SectionCard";
import { getVolunteers } from "@/services/volunteers";
import { Volunteer } from "@/types/volunteer";

export default function Home() {
  const [recentVolunteers, setRecentVolunteers] = React.useState<Volunteer[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const fetchRecentVolunteers = async () => {
      try {
        setIsLoading(true);
        const volunteers = await getVolunteers();
        // Sort by entryDate descending (most recent first) and take first 3
        const sorted = [...volunteers]
          .sort((a, b) => new Date(b.entryDate).getTime() - new Date(a.entryDate).getTime())
          .slice(0, 3);
        setRecentVolunteers(sorted);
        setError(null);
      } catch (err) {
        setError("No se pudieron cargar los voluntarios recientes.");
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchRecentVolunteers();
  }, []);
  const features = [
    {
      title: "Gestión de Voluntarios",
      description:
        "Administra información de voluntarios, horarios y disponibilidad",
      href: "/voluntarios",
      color: "primary" as const,
    },
    {
      title: "Control de Insumos",
      description: "Gestiona inventario y suministros médicos",
      href: "/insumos",
      color: "secondary" as const,
    },
    {
      title: "Reportes y Análisis",
      description: "Genera reportes y visualiza métricas importantes",
      href: "/reportes",
      color: "success" as const,
    },
  ];

  return (
    <div className="space-y-10">
      <PageHeader
        title="Gestión Hatzalah"
        description="Centraliza la gestión de voluntarios, insumos y reportes en una plataforma moderna y eficiente"
      />

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {features.map((feature, index) => (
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
                <Button
                  color={feature.color}
                  variant="flat"
                  size="sm"
                  className="mt-2"
                >
                  Acceder
                </Button>
              </div>
            </CardBody>
          </Card>
        ))}
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SectionCard
          title="Voluntarios recientes"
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
          ) : error ? (
            <Card className="bg-danger-50 border border-danger-200">
              <CardBody className="text-danger-700 text-sm">{error}</CardBody>
            </Card>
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

        <SectionCard title="Accesos rápidos" subtitle="Tareas frecuentes">
          <div className="grid grid-cols-2 gap-3">
            <Button
              as={Link}
              href="/voluntarios/crear"
              color="primary"
              radius="lg"
            >
              Registrar voluntario
            </Button>
            <Button as={Link} href="/insumos" variant="flat" radius="lg">
              Ver insumos
            </Button>
            <Button as={Link} href="/reportes" variant="flat" radius="lg">
              Ver reportes
            </Button>
            <Button as={Link} href="/profile" variant="flat" radius="lg">
              Mi perfil
            </Button>
          </div>
        </SectionCard>
      </section>
    </div>
  );
}
