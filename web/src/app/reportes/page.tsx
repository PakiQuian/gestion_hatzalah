"use client";

import PageHeader from "@/components/PageHeader";
import {
  Button,
  Card,
  CardBody,
  Divider,
  Input,
  Select,
  SelectItem,
} from "@heroui/react";

export default function ReportesPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Reportes"
        description="Visualización y exportación de reportes."
        actions={
          <Button color="primary" radius="lg">
            Exportar CSV
          </Button>
        }
      />

      <Card className="border border-foreground/10">
        <CardBody className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <Input type="date" label="Desde" radius="lg" />
            <Input type="date" label="Hasta" radius="lg" />
            <Select label="Tipo de evento" placeholder="Todos" radius="lg">
              <SelectItem key="emergencia">Emergencia</SelectItem>
              <SelectItem key="capacitacion">Capacitación</SelectItem>
              <SelectItem key="otro">Otro</SelectItem>
            </Select>
            <Button color="primary" radius="lg">
              Aplicar filtros
            </Button>
          </div>

          <Divider />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="border border-foreground/10">
              <CardBody className="space-y-1">
                <div className="text-sm text-foreground/60">
                  Atenciones realizadas
                </div>
                <div className="text-3xl font-semibold">1,284</div>
              </CardBody>
            </Card>
            <Card className="border border-foreground/10">
              <CardBody className="space-y-1">
                <div className="text-sm text-foreground/60">
                  Tiempo medio de respuesta
                </div>
                <div className="text-3xl font-semibold">08:12</div>
              </CardBody>
            </Card>
            <Card className="border border-foreground/10">
              <CardBody className="space-y-1">
                <div className="text-sm text-foreground/60">
                  Eventos activos
                </div>
                <div className="text-3xl font-semibold">7</div>
              </CardBody>
            </Card>
          </div>

          <Card className="border border-foreground/10">
            <CardBody>
              <div className="h-48 flex items-center justify-center text-foreground/60">
                Gráfico de ejemplo (placeholder)
              </div>
            </CardBody>
          </Card>
        </CardBody>
      </Card>
    </div>
  );
}
