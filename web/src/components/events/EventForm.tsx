"use client";

import React from "react";
import {
  Button,
  Card,
  CardBody,
  Checkbox,
  Divider,
  Input,
  Select,
  SelectItem,
  Spinner,
} from "@heroui/react";
import { CreateEventRequest, Event } from "@/types/event";
import { EventType } from "@/types/eventType";
import { Institution } from "@/types/institution";
import { Headquarters } from "@/types/headquarters";
import { getEventTypes } from "@/services/eventTypes";
import { getInstitutions } from "@/services/institutions";
import { getHeadquarters } from "@/services/headquarters";
import { fromDisplayDateTime, toDisplayDateTime } from "@/utils/dateHelpers";

type EventFormProps = {
  initialEvent?: Event;
  submitLabel: string;
  submitting?: boolean;
  onSubmit: (payload: CreateEventRequest) => Promise<void>;
};

type LocationMode = "none" | "institution" | "headquarter";

function firstSelectionValue(selection: "all" | Set<React.Key>): string {
  if (selection === "all") return "";
  const value = Array.from(selection)[0];
  return typeof value === "string" ? value : String(value ?? "");
}

export default function EventForm({
  initialEvent,
  submitLabel,
  submitting = false,
  onSubmit,
}: EventFormProps) {
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const [eventTypes, setEventTypes] = React.useState<EventType[]>([]);
  const [institutions, setInstitutions] = React.useState<Institution[]>([]);
  const [headquarters, setHeadquarters] = React.useState<Headquarters[]>([]);

  const [name, setName] = React.useState(initialEvent?.name ?? "");
  const [eventDateTime, setEventDateTime] = React.useState(
    initialEvent ? toDisplayDateTime(initialEvent.eventDateTime) : ""
  );
  const [location, setLocation] = React.useState(initialEvent?.location ?? "");
  const [maxParticipants, setMaxParticipants] = React.useState(
    String(initialEvent?.maxParticipants ?? "")
  );
  const [isMandatory, setIsMandatory] = React.useState(
    initialEvent?.isMandatory ?? false
  );
  const [eventTypeFK, setEventTypeFK] = React.useState(
    initialEvent?.eventTypeFK ? String(initialEvent.eventTypeFK) : ""
  );

  const initialLocationMode: LocationMode = React.useMemo(() => {
    if (initialEvent?.institutionLocationFK) return "institution";
    if (initialEvent?.headquarterLocationFK) return "headquarter";
    return "none";
  }, [initialEvent?.headquarterLocationFK, initialEvent?.institutionLocationFK]);

  const [locationMode, setLocationMode] =
    React.useState<LocationMode>(initialLocationMode);
  const [institutionLocationFK, setInstitutionLocationFK] = React.useState(
    initialEvent?.institutionLocationFK
      ? String(initialEvent.institutionLocationFK)
      : ""
  );
  const [headquarterLocationFK, setHeadquarterLocationFK] = React.useState(
    initialEvent?.headquarterLocationFK
      ? String(initialEvent.headquarterLocationFK)
      : ""
  );

  const [touched, setTouched] = React.useState({
    name: false,
    eventDateTime: false,
    maxParticipants: false,
    eventTypeFK: false,
    locationMode: false,
  });

  React.useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [typesData, institutionsData, headquartersData] = await Promise.all(
          [getEventTypes(), getInstitutions(), getHeadquarters()]
        );
        setEventTypes(typesData);
        setInstitutions(institutionsData);
        setHeadquarters(headquartersData);
      } catch (err) {
        setError("No se pudieron cargar los datos del formulario.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const validations = {
    name: name.trim().length >= 3,
    eventDateTime: fromDisplayDateTime(eventDateTime).length > 0,
    maxParticipants:
      maxParticipants.trim().length > 0 && Number(maxParticipants) > 0,
    eventTypeFK: Number(eventTypeFK) > 0,
    locationMode:
      locationMode === "none" ||
      (locationMode === "institution" && Number(institutionLocationFK) > 0) ||
      (locationMode === "headquarter" && Number(headquarterLocationFK) > 0),
  };

  const isValid = Object.values(validations).every(Boolean);

  const getErrorMessage = (field: keyof typeof validations): string | undefined => {
    if (!touched[field]) return undefined;

    switch (field) {
      case "name":
        return validations.name
          ? undefined
          : "El nombre debe tener al menos 3 caracteres";
      case "eventDateTime":
        return validations.eventDateTime
          ? undefined
          : "La fecha y hora son requeridas";
      case "maxParticipants":
        return validations.maxParticipants
          ? undefined
          : "El cupo debe ser un número mayor a 0";
      case "eventTypeFK":
        return validations.eventTypeFK
          ? undefined
          : "Debe seleccionar un tipo de evento";
      case "locationMode":
        return validations.locationMode
          ? undefined
          : "Debe seleccionar una institución o sede válida";
      default:
        return undefined;
    }
  };

  const markAllTouched = () => {
    setTouched({
      name: true,
      eventDateTime: true,
      maxParticipants: true,
      eventTypeFK: true,
      locationMode: true,
    });
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!isValid) {
      markAllTouched();
      setError("Revisá los campos marcados y volvé a intentar.");
      return;
    }

    const payload: CreateEventRequest = {
      name: name.trim(),
      eventDateTime: fromDisplayDateTime(eventDateTime),
      location: location.trim() || undefined,
      maxParticipants: Number(maxParticipants),
      isMandatory,
      eventTypeFK: Number(eventTypeFK),
      institutionLocationFK:
        locationMode === "institution" ? Number(institutionLocationFK) : undefined,
      headquarterLocationFK:
        locationMode === "headquarter" ? Number(headquarterLocationFK) : undefined,
    };

    await onSubmit(payload);
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[240px]">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <Card className="bg-danger-50 border border-danger-200">
          <CardBody className="text-danger-700">{error}</CardBody>
        </Card>
      )}

      <Card className="border border-foreground/10">
        <CardBody className="space-y-5">
          <h3 className="text-lg font-semibold">Datos del evento</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Nombre"
              placeholder="Capacitación de RCP"
              value={name}
              onValueChange={setName}
              onBlur={() => setTouched((prev) => ({ ...prev, name: true }))}
              isInvalid={touched.name && !validations.name}
              errorMessage={getErrorMessage("name")}
              isRequired
              radius="lg"
            />

            <Input
              type="text"
              label="Fecha y hora"
              placeholder="dd/mm/yyyy --:--:--"
              value={eventDateTime}
              onValueChange={setEventDateTime}
              onBlur={() =>
                setTouched((prev) => ({ ...prev, eventDateTime: true }))
              }
              isInvalid={touched.eventDateTime && !validations.eventDateTime}
              errorMessage={getErrorMessage("eventDateTime")}
              isRequired
              radius="lg"
            />

            <Input
              type="number"
              label="Cupo máximo"
              placeholder="30"
              value={maxParticipants}
              onValueChange={setMaxParticipants}
              onBlur={() =>
                setTouched((prev) => ({ ...prev, maxParticipants: true }))
              }
              isInvalid={touched.maxParticipants && !validations.maxParticipants}
              errorMessage={getErrorMessage("maxParticipants")}
              isRequired
              radius="lg"
              min="1"
            />

            <Select
              label="Tipo de evento"
              placeholder="Seleccionar"
              selectedKeys={eventTypeFK ? [eventTypeFK] : []}
              onSelectionChange={(keys) => {
                setEventTypeFK(firstSelectionValue(keys as "all" | Set<React.Key>));
                setTouched((prev) => ({ ...prev, eventTypeFK: true }));
              }}
              isInvalid={touched.eventTypeFK && !validations.eventTypeFK}
              errorMessage={getErrorMessage("eventTypeFK")}
              isRequired
              radius="lg"
              items={eventTypes}
            >
              {(type) => (
                <SelectItem key={String(type.id)}>{type.eventTypeName}</SelectItem>
              )}
            </Select>

            <Input
              label="Ubicación (texto libre)"
              placeholder="Salón principal"
              value={location}
              onValueChange={setLocation}
              radius="lg"
              className="md:col-span-2"
            />
          </div>

          <Checkbox isSelected={isMandatory} onValueChange={setIsMandatory}>
            Evento obligatorio
          </Checkbox>
        </CardBody>
      </Card>

      <Card className="border border-foreground/10">
        <CardBody className="space-y-5">
          <h3 className="text-lg font-semibold">Ubicación institucional (opcional)</h3>
          <p className="text-sm text-foreground/70">
            Podés dejarlo sin ubicación, o elegir institución o sede. Nunca ambas.
          </p>

          <Select
            label="Tipo de ubicación"
            selectedKeys={[locationMode]}
            onSelectionChange={(keys) => {
              const nextMode = firstSelectionValue(
                keys as "all" | Set<React.Key>
              ) as LocationMode;
              setLocationMode(nextMode);
              setTouched((prev) => ({ ...prev, locationMode: true }));
              if (nextMode !== "institution") {
                setInstitutionLocationFK("");
              }
              if (nextMode !== "headquarter") {
                setHeadquarterLocationFK("");
              }
            }}
            radius="lg"
          >
            <SelectItem key="none">Sin ubicación institucional</SelectItem>
            <SelectItem key="institution">Institución</SelectItem>
            <SelectItem key="headquarter">Sede</SelectItem>
          </Select>

          {locationMode === "institution" && (
            <Select
              label="Institución"
              placeholder="Seleccionar institución"
              selectedKeys={institutionLocationFK ? [institutionLocationFK] : []}
              onSelectionChange={(keys) => {
                setInstitutionLocationFK(
                  firstSelectionValue(keys as "all" | Set<React.Key>)
                );
                setTouched((prev) => ({ ...prev, locationMode: true }));
              }}
              isInvalid={touched.locationMode && !validations.locationMode}
              errorMessage={getErrorMessage("locationMode")}
              radius="lg"
              items={institutions}
            >
              {(institution) => (
                <SelectItem key={String(institution.id)}>
                  {institution.name}
                </SelectItem>
              )}
            </Select>
          )}

          {locationMode === "headquarter" && (
            <Select
              label="Sede"
              placeholder="Seleccionar sede"
              selectedKeys={headquarterLocationFK ? [headquarterLocationFK] : []}
              onSelectionChange={(keys) => {
                setHeadquarterLocationFK(
                  firstSelectionValue(keys as "all" | Set<React.Key>)
                );
                setTouched((prev) => ({ ...prev, locationMode: true }));
              }}
              isInvalid={touched.locationMode && !validations.locationMode}
              errorMessage={getErrorMessage("locationMode")}
              radius="lg"
              items={headquarters}
            >
              {(headquarter) => (
                <SelectItem key={String(headquarter.id)}>
                  {headquarter.name}
                </SelectItem>
              )}
            </Select>
          )}
        </CardBody>
      </Card>

      <Divider />

      <div className="flex justify-end gap-2">
        <Button type="submit" color="primary" radius="lg" isLoading={submitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
