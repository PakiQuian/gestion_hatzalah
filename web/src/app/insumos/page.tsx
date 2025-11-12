"use client";

import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import {
  Button,
  Card,
  CardBody,
  Input,
  Select,
  SelectItem,
} from "@heroui/react";
import Link from "next/link";
import { FaSearch, FaStethoscope } from "react-icons/fa";

export default function InsumosPage() {
  const categories = [
    { key: "medicacion", label: "Medicación" },
    { key: "vendajes", label: "Vendajes y Curación" },
    { key: "equipo", label: "Equipamiento" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Insumos"
        description="Inventario y gestión de insumos."
        actions={
          <Button as={Link} href="#" color="primary" radius="lg">
            Nuevo pedido
          </Button>
        }
      />

      <Card className="border border-foreground/10">
        <CardBody className="flex flex-col gap-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <Input
              placeholder="Buscar insumo..."
              radius="lg"
              startContent={<FaSearch />}
            />
            <Select radius="lg" label="Categoría" placeholder="Todas">
              {categories.map((c) => (
                <SelectItem key={c.key}>{c.label}</SelectItem>
              ))}
            </Select>
            <Select radius="lg" label="Estado" placeholder="Todos">
              <SelectItem key="ok">Disponible</SelectItem>
              <SelectItem key="low">Stock bajo</SelectItem>
              <SelectItem key="out">Sin stock</SelectItem>
            </Select>
          </div>

          <EmptyState
            title="Aún no hay insumos cargados"
            description="Crea tu primer pedido o agrega inventario para comenzar a gestionar."
            action={{ label: "Agregar insumo", href: "#" }}
            icon={FaStethoscope}
          />
        </CardBody>
      </Card>
    </div>
  );
}
