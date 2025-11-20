"use client";

import React from "react";
import { Button, Card, CardBody } from "@heroui/react";
import { IconType } from "react-icons";
import { FaStar } from "react-icons/fa";

type EmptyStateProps = {
  title: string;
  description?: string;
  action?: { label: string; onPress?: () => void; href?: string };
  icon?: IconType;
};

export default function EmptyState({
  title,
  description,
  action,
  icon: Icon = FaStar,
}: EmptyStateProps) {
  const Content = (
    <Card className="border border-foreground/10 bg-foreground/5">
      <CardBody className="flex flex-col items-center text-center gap-3 py-12">
        <div className="text-foreground/60">
          <Icon size={48} />
        </div>
        <h3 className="text-lg font-semibold">{title}</h3>
        {description && (
          <p className="text-foreground/70 max-w-md">{description}</p>
        )}
        {action && (
          <Button
            color="primary"
            radius="lg"
            as={action.href ? ("a" as const) : undefined}
            href={action.href}
            onPress={action.onPress}
          >
            {action.label}
          </Button>
        )}
      </CardBody>
    </Card>
  );

  return Content;
}
