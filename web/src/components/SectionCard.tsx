"use client";

import React from "react";
import { Card, CardBody, CardHeader } from "@heroui/react";

type SectionCardProps = {
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
};

export default function SectionCard({
  title,
  subtitle,
  actions,
  children,
  className,
}: SectionCardProps) {
  return (
    <Card className={`border border-foreground/10 ${className ?? ""}`}>
      {(title || actions || subtitle) && (
        <CardHeader className="flex flex-col items-start gap-1 sm:flex-row sm:items-center sm:justify-between px-6 py-4">
          <div className="space-y-1">
            {title && <h2 className="text-lg font-semibold">{title}</h2>}
            {subtitle && (
              <p className="text-sm text-foreground/70">{subtitle}</p>
            )}
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </CardHeader>
      )}
      <CardBody className="px-6 py-5">{children}</CardBody>
    </Card>
  );
}
