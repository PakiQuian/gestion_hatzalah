"use client";

import { Button, Card, CardBody } from "@heroui/react";
import Link from "next/link";

export default function Home() {
  const features = [
    {
      title: "Gestión de Voluntarios",
      description: "Administra información de voluntarios, horarios y disponibilidad",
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
    <div className="space-y-8">
      {/* Hero Section */}
      <section className="text-center space-y-6 py-8">
        <div className="space-y-4">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
            Gestión Hatzalah
          </h1>
          <p className="text-xl text-foreground/70 max-w-2xl mx-auto leading-relaxed">
            Centraliza la gestión de voluntarios, insumos y reportes en una plataforma moderna y eficiente
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-4 pt-4">
          <Button as={Link} href="/voluntarios" color="primary" size="lg" radius="lg">
            Comenzar
          </Button>
          <Button as={Link} href="/insumos" variant="flat" size="lg" radius="lg">
            Ver Insumos
          </Button>
        </div>
      </section>

      {/* Features Grid */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 py-8">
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

      {/* Stats Section */}
      <section className="bg-foreground/5 rounded-2xl p-8 border border-foreground/10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div>
            <div className="text-2xl font-bold text-primary">150+</div>
            <div className="text-foreground/70 text-sm">Voluntarios Activos</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-secondary">500+</div>
            <div className="text-foreground/70 text-sm">Insumos Gestionados</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-success">24/7</div>
            <div className="text-foreground/70 text-sm">Disponibilidad</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-warning">99%</div>
            <div className="text-foreground/70 text-sm">Eficiencia</div>
          </div>
        </div>
      </section>
    </div>
  );
}