"use client";

import React from "react";
import {
  Button,
  Chip,
  Input,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  Switch,
  Textarea,
  Tooltip,
} from "@heroui/react";
import ConfirmDialog from "@/components/ConfirmDialog";
import {
  FaArrowUp,
  FaArrowDown,
  FaEdit,
  FaTrash,
  FaPlus,
  FaCheck,
  FaTimes,
} from "react-icons/fa";
import { TrainingPhase } from "@/types/training";
import {
  getTrainingPhases,
  createPhase,
  updatePhase,
  deletePhase,
  reorderPhases,
} from "@/services/training";

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onChanged?: () => void;
};

type FormState = {
  editingId: number | null;
  insertAfterIndex: number;
  name: string;
  description: string;
  required: boolean;
};

export default function PhaseEditorModal({ isOpen, onOpenChange, onChanged }: Props) {
  const [phases, setPhases] = React.useState<TrainingPhase[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [deleteId, setDeleteId] = React.useState<number | null>(null);
  const [form, setForm] = React.useState<FormState | null>(null);

  const loadPhases = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getTrainingPhases();
      setPhases(data);
    } catch {
      setError("No se pudieron cargar los pasos.");
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    if (isOpen) {
      setForm(null);
      setError(null);
      loadPhases();
    }
  }, [isOpen, loadPhases]);

  const openAdd = (insertAfterIndex: number) =>
    setForm({ editingId: null, insertAfterIndex, name: "", description: "", required: false });

  const openEdit = (phase: TrainingPhase) =>
    setForm({
      editingId: phase.id,
      insertAfterIndex: -1,
      name: phase.name,
      description: phase.description,
      required: phase.required,
    });

  const handleSave = async () => {
    if (!form) return;
    if (!form.name.trim()) {
      setError("El nombre es requerido.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      if (form.editingId === null) {
        const created = await createPhase({
          name: form.name.trim(),
          description: form.description.trim(),
          required: form.required,
        });
        const insertAt = form.insertAfterIndex + 1;
        const next = [...phases];
        next.splice(insertAt, 0, created);
        const normalized = next.map((p, i) => ({ ...p, displayOrder: i + 1 }));
        setPhases(normalized);
        await reorderPhases(normalized.map((p) => ({ id: p.id, displayOrder: p.displayOrder })));
      } else {
        await updatePhase(form.editingId, {
          name: form.name.trim(),
          description: form.description.trim(),
          required: form.required,
        });
        setPhases((prev) =>
          prev.map((p) =>
            p.id === form.editingId
              ? { ...p, name: form.name.trim(), description: form.description.trim(), required: form.required }
              : p
          )
        );
      }
      setForm(null);
      onChanged?.();
    } catch {
      setError("Error al guardar el paso.");
    } finally {
      setSaving(false);
    }
  };

  const handleMove = async (index: number, dir: "up" | "down") => {
    const swapIdx = dir === "up" ? index - 1 : index + 1;
    const next = [...phases];
    [next[index], next[swapIdx]] = [next[swapIdx], next[index]];
    const normalized = next.map((p, i) => ({ ...p, displayOrder: i + 1 }));
    setPhases(normalized);
    setSaving(true);
    try {
      await reorderPhases(normalized.map((p) => ({ id: p.id, displayOrder: p.displayOrder })));
      onChanged?.();
    } catch {
      setError("Error al reordenar.");
      loadPhases();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (deleteId === null) return;
    setSaving(true);
    try {
      await deletePhase(deleteId);
      const next = phases.filter((p) => p.id !== deleteId).map((p, i) => ({ ...p, displayOrder: i + 1 }));
      setPhases(next);
      if (next.length > 0) {
        await reorderPhases(next.map((p) => ({ id: p.id, displayOrder: p.displayOrder })));
      }
      setDeleteId(null);
      onChanged?.();
    } catch {
      setError("Error al eliminar el paso.");
    } finally {
      setSaving(false);
    }
  };

  const busy = saving || loading;

  return (
    <>
      <Modal isOpen={isOpen} onOpenChange={onOpenChange} size="2xl" radius="lg" scrollBehavior="inside">
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader>Editar pasos de formación</ModalHeader>
              <ModalBody className="pb-2">
                {error && <p className="text-sm text-danger mb-2">{error}</p>}

                {loading ? (
                  <p className="text-center text-foreground/50 text-sm py-6">Cargando...</p>
                ) : (
                  <div>
                    <AddSlot
                      show={form?.editingId === null && form?.insertAfterIndex === -1}
                      form={form}
                      onOpen={() => openAdd(-1)}
                      onFormChange={setForm}
                      onSave={handleSave}
                      onCancel={() => setForm(null)}
                      saving={saving}
                      disabled={busy || (form !== null && !(form.editingId === null && form.insertAfterIndex === -1))}
                    />

                    {phases.map((phase, idx) => (
                      <React.Fragment key={phase.id}>
                        {form?.editingId === phase.id ? (
                          <InlineForm
                            form={form}
                            onChange={setForm}
                            onSave={handleSave}
                            onCancel={() => setForm(null)}
                            saving={saving}
                          />
                        ) : (
                          <div className="flex items-center gap-2 py-2 px-1 rounded-lg hover:bg-foreground/5 group">
                            <div className="flex flex-col gap-0.5">
                              <Tooltip content="Subir">
                                <Button
                                  size="sm"
                                  variant="light"
                                  isIconOnly
                                  isDisabled={idx === 0 || busy || form !== null}
                                  onPress={() => handleMove(idx, "up")}
                                >
                                  <FaArrowUp size={11} />
                                </Button>
                              </Tooltip>
                              <Tooltip content="Bajar">
                                <Button
                                  size="sm"
                                  variant="light"
                                  isIconOnly
                                  isDisabled={idx === phases.length - 1 || busy || form !== null}
                                  onPress={() => handleMove(idx, "down")}
                                >
                                  <FaArrowDown size={11} />
                                </Button>
                              </Tooltip>
                            </div>

                            <div className="w-7 h-7 rounded-full bg-foreground/10 flex items-center justify-center flex-shrink-0">
                              <span className="text-xs font-bold text-foreground/50">{idx + 1}</span>
                            </div>

                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-medium text-sm">{phase.name}</span>
                                {phase.required && (
                                  <Chip size="sm" variant="flat" color="danger" radius="sm">
                                    Obligatorio
                                  </Chip>
                                )}
                              </div>
                              {phase.description && (
                                <p className="text-xs text-foreground/50 truncate">{phase.description}</p>
                              )}
                            </div>

                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Tooltip content="Editar">
                                <Button
                                  size="sm"
                                  variant="light"
                                  isIconOnly
                                  isDisabled={busy || form !== null}
                                  onPress={() => openEdit(phase)}
                                >
                                  <FaEdit size={13} />
                                </Button>
                              </Tooltip>
                              <Tooltip content="Eliminar">
                                <Button
                                  size="sm"
                                  variant="light"
                                  color="danger"
                                  isIconOnly
                                  isDisabled={busy || form !== null}
                                  onPress={() => setDeleteId(phase.id)}
                                >
                                  <FaTrash size={12} />
                                </Button>
                              </Tooltip>
                            </div>
                          </div>
                        )}

                        <AddSlot
                          show={form?.editingId === null && form?.insertAfterIndex === idx}
                          form={form}
                          onOpen={() => openAdd(idx)}
                          onFormChange={setForm}
                          onSave={handleSave}
                          onCancel={() => setForm(null)}
                          saving={saving}
                          disabled={busy || (form !== null && !(form.editingId === null && form.insertAfterIndex === idx))}
                        />
                      </React.Fragment>
                    ))}

                    {phases.length === 0 && form === null && (
                      <p className="text-center text-foreground/40 text-sm py-6">
                        No hay pasos definidos.
                      </p>
                    )}
                  </div>
                )}
              </ModalBody>
              <ModalFooter>
                <Button variant="light" radius="lg" onPress={onClose} isDisabled={saving}>
                  Cerrar
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>

      <ConfirmDialog
        isOpen={deleteId !== null}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Eliminar paso"
        description="¿Eliminar este paso? Los voluntarios que lo hayan completado perderán ese registro."
        confirmLabel="Eliminar"
        confirmColor="danger"
        onConfirm={handleDelete}
      />
    </>
  );
}

type AddSlotProps = {
  show: boolean | null | undefined;
  form: FormState | null;
  onOpen: () => void;
  onFormChange: (f: FormState | null) => void;
  onSave: () => void;
  onCancel: () => void;
  saving: boolean;
  disabled: boolean;
};

function AddSlot({ show, form, onOpen, onFormChange, onSave, onCancel, saving, disabled }: AddSlotProps) {
  if (show) {
    return (
      <InlineForm
        form={form!}
        onChange={onFormChange}
        onSave={onSave}
        onCancel={onCancel}
        saving={saving}
      />
    );
  }
  return (
    <button
      onClick={onOpen}
      disabled={disabled}
      className="group flex items-center gap-2 w-full py-1 px-1 disabled:opacity-40 disabled:cursor-not-allowed"
      aria-label="Insertar paso aquí"
    >
      <div className="flex-1 h-px bg-foreground/10 group-hover:bg-primary/40 transition-colors" />
      <span className="flex items-center gap-1 text-xs text-foreground/30 group-hover:text-primary transition-colors whitespace-nowrap">
        <FaPlus size={9} />
        insertar paso
      </span>
      <div className="flex-1 h-px bg-foreground/10 group-hover:bg-primary/40 transition-colors" />
    </button>
  );
}

type InlineFormProps = {
  form: FormState;
  onChange: (f: FormState | null) => void;
  onSave: () => void;
  onCancel: () => void;
  saving: boolean;
};

function InlineForm({ form, onChange, onSave, onCancel, saving }: InlineFormProps) {
  const set = (partial: Partial<FormState>) => onChange({ ...form, ...partial });

  return (
    <div className="border border-primary/30 rounded-xl p-3 my-2 space-y-2 bg-primary/5">
      <Input
        label="Nombre del paso"
        size="sm"
        radius="lg"
        value={form.name}
        onValueChange={(v) => set({ name: v })}
        isRequired
        autoFocus
      />
      <Textarea
        label="Descripción (opcional)"
        size="sm"
        radius="lg"
        value={form.description}
        onValueChange={(v) => set({ description: v })}
        minRows={2}
      />
      <div className="flex items-center justify-between">
        <Switch
          size="sm"
          isSelected={form.required}
          onValueChange={(v) => set({ required: v })}
        >
          <span className="text-sm">Obligatorio</span>
        </Switch>
        <div className="flex gap-2">
          <Button size="sm" variant="light" radius="lg" onPress={onCancel} isDisabled={saving}>
            <FaTimes size={12} />
            Cancelar
          </Button>
          <Button size="sm" color="primary" radius="lg" onPress={onSave} isLoading={saving}>
            <FaCheck size={12} />
            Guardar
          </Button>
        </div>
      </div>
    </div>
  );
}
