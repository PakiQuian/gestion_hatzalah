"use client";

import React from "react";
import { useRouter } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import ItemForm from "@/components/ItemForm";

export default function CrearItemPage() {
  const router = useRouter();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Crear Item"
        description="Agrega un nuevo item al inventario."
        breadcrumb={[
          { label: "Insumos", href: "/insumos" },
          { label: "Nuevo Item" },
        ]}
      />

      <ItemForm
        onCreated={() => router.push("/insumos/items?created=1")}
        onCancel={() => router.back()}
      />
    </div>
  );
}
