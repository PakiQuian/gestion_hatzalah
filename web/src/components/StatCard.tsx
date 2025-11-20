"use client";

import React from "react";
import { Card, CardBody } from "@heroui/react";

type StatCardProps = {
  label: string;
  value: string;
  accent?: "primary" | "secondary" | "success" | "warning" | "danger";
};

export default function StatCard({
  label,
  value,
  accent = "primary",
}: StatCardProps) {
  return (
    <Card className="border border-foreground/10">
      <CardBody className="space-y-1 text-center py-6">
        <div className={`text-2xl font-bold text-${accent}`}>{value}</div>
        <div className="text-foreground/70 text-sm">{label}</div>
      </CardBody>
    </Card>
  );
}
