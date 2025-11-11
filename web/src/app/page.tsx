"use client";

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
} from "@heroui/react";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import StatCard from "@/components/StatCard";
import SectionCard from "@/components/SectionCard";

export default function Home() {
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
        actions={
          <div className="flex gap-2">
            <Button
              as={Link}
              href="/voluntarios"
              color="primary"
              size="md"
              radius="lg"
            >
              Comenzar
            </Button>
            <Button
              as={Link}
              href="/insumos"
              variant="flat"
              size="md"
              radius="lg"
            >
              Ver Insumos
            </Button>
          </div>
        }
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

      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Voluntarios Activos" value="150+" accent="primary" />
        <StatCard label="Insumos Gestionados" value="500+" accent="secondary" />
        <StatCard label="Disponibilidad" value="24/7" accent="success" />
        <StatCard label="Eficiencia" value="99%" accent="warning" />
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
          <Table removeWrapper aria-label="Voluntarios recientes">
            <TableHeader>
              <TableColumn>Número</TableColumn>
              <TableColumn>Nombre</TableColumn>
              <TableColumn>Ingreso</TableColumn>
            </TableHeader>
            <TableBody>
              {[
                { n: "HZ-006", nombre: "Carla Díaz", ingreso: "2024-07-01" },
                { n: "HZ-007", nombre: "Diego Ramos", ingreso: "2024-07-15" },
                { n: "HZ-008", nombre: "Ana Silva", ingreso: "2024-08-02" },
              ].map((r, i) => (
                <TableRow key={i}>
                  <TableCell className="font-medium">{r.n}</TableCell>
                  <TableCell>{r.nombre}</TableCell>
                  <TableCell>
                    {new Date(r.ingreso).toLocaleDateString()}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </SectionCard>

        <SectionCard title="Accesos rápidos" subtitle="Tareas frecuentes">
          <div className="grid grid-cols-2 gap-3">
            <Button
              as={Link}
              href="/voluntarios/nuevo"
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

