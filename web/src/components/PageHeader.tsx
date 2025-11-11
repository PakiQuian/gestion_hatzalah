"use client";

import React from "react";
import { Button, Breadcrumbs, BreadcrumbItem } from "@heroui/react";
import Link from "next/link";

type PageHeaderProps = {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  breadcrumb?: Array<{ label: string; href?: string }>;
};

export default function PageHeader({
  title,
  description,
  actions,
  breadcrumb,
}: PageHeaderProps) {
  return (
    <div className="space-y-3">
      {breadcrumb && breadcrumb.length > 0 && (
        <Breadcrumbs underline="hover" className="text-sm">
          {breadcrumb.map((b, i) => (
            <BreadcrumbItem key={i} href={b.href}>
              {b.label}
            </BreadcrumbItem>
          ))}
        </Breadcrumbs>
      )}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
          {description && (
            <p className="text-foreground/70 max-w-2xl">{description}</p>
          )}
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
}
