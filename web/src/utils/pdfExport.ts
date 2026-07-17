import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { apiClient } from "@/config/apiClient";
import { Report } from "@/types/report";
import { ConsumptionLog } from "@/types/consumptionLog";
import { formatArgentinaDateTime } from "./dateHelpers";

function blobToDataURL(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export const exportReportToPDF = async (report: Report, consumptionLogs: ConsumptionLog[] = []) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  let yPosition = 20;

  // Helper function to format boolean values
  const formatBoolean = (value: string): string => {
    if (value === "1") return "Sí";
    if (value === "0") return "No";
    return "No especificado";
  };

  // Header
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.text("REPORTE MÉDICO DE EMERGENCIA", pageWidth / 2, yPosition, {
    align: "center",
  });
  yPosition += 10;

  doc.setFontSize(12);
  doc.setFont("helvetica", "normal");
  doc.text(`Reporte #${report.reportNumber}`, pageWidth / 2, yPosition, {
    align: "center",
  });
  yPosition += 6;

  doc.setFontSize(10);
  doc.text(
    `Creado: ${formatArgentinaDateTime(report.createdAt)}`,
    pageWidth / 2,
    yPosition,
    { align: "center" }
  );
  yPosition += 15;

  // Información General
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("Información General", 14, yPosition);
  yPosition += 8;

  autoTable(doc, {
    startY: yPosition,
    head: [["Campo", "Valor"]],
    body: [
      ["Impresión General", report.generalImpression || "No especificado"],
      ["Queja Principal", report.mainComplaint || "No especificado"],
    ],
    theme: "grid",
    headStyles: { fillColor: [41, 128, 185] },
    margin: { left: 14, right: 14 },
  });

  yPosition = ((doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? yPosition + 10) + 8;

  // Historial del Paciente
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("Historial del Paciente", 14, yPosition);
  yPosition += 8;

  autoTable(doc, {
    startY: yPosition,
    head: [["Campo", "Valor"]],
    body: [
      ["Alergias", report.allergies || "Ninguna"],
      ["Historial Médico Previo", report.pastHistory || "Sin historial"],
      ["Medicamentos Actuales", report.currentMedications || "Ninguno"],
      ["Última Ingesta", report.lastIntake || "Desconocido"],
      ["Eventos Previos", report.priorEvents || "Ninguno"],
    ],
    theme: "grid",
    headStyles: { fillColor: [41, 128, 185] },
    margin: { left: 14, right: 14 },
  });

  yPosition = ((doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? yPosition + 10) + 8;

  // Traslado y Atención
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("Traslado y Atención", 14, yPosition);
  yPosition += 8;

  const trasladoData: Array<[string, string]> = [
    ["Traslado Realizado", formatBoolean(report.transferMade)],
  ];

  if (report.transferMade === "1") {
    trasladoData.push([
      "Destino del Traslado",
      report.transferDestination || "No especificado",
    ]);
  }

  trasladoData.push(
    ["Ambulancia Presente", formatBoolean(report.ambulancePresent)],
    ["Rechazo de Atención", formatBoolean(report.refusalOfCare)]
  );

  autoTable(doc, {
    startY: yPosition,
    head: [["Campo", "Valor"]],
    body: trasladoData,
    theme: "grid",
    headStyles: { fillColor: [41, 128, 185] },
    margin: { left: 14, right: 14 },
  });

  yPosition = ((doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? yPosition + 10) + 8;

  // Check if new page is needed
  if (yPosition > 250) {
    doc.addPage();
    yPosition = 20;
  }

  // Signos Vitales
  if (report.vitalSigns && report.vitalSigns.length > 0) {
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Signos Vitales", 14, yPosition);
    yPosition += 8;

    const vitalSignsData = report.vitalSigns.map((vs, index) => [
      `Registro #${index + 1}`,
      new Date(vs.recordTime).toLocaleString("es-AR"),
      vs.pulse ? `${vs.pulse} lpm` : "-",
      vs.ventilation ? `${vs.ventilation} rpm` : "-",
      vs.avpuScale || "-",
      vs.glucose ? `${vs.glucose} mg/dL` : "-",
      vs.temperature ? `${vs.temperature}°C` : "-",
      vs.skinCondition || "-",
      vs.pupilsCondition || "-",
    ]);

    autoTable(doc, {
      startY: yPosition,
      head: [
        [
          "#",
          "Hora",
          "Pulso",
          "Ventilación",
          "AVPU",
          "Glucosa",
          "Temp.",
          "Piel",
          "Pupilas",
        ],
      ],
      body: vitalSignsData,
      theme: "grid",
      headStyles: { fillColor: [41, 128, 185], fontSize: 8 },
      bodyStyles: { fontSize: 8 },
      margin: { left: 14, right: 14 },
    });

    yPosition = ((doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? yPosition + 10) + 8;
  }

  // Check if new page is needed
  if (yPosition > 250) {
    doc.addPage();
    yPosition = 20;
  }

  // Lesiones
  if (report.injuries && report.injuries.length > 0) {
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Lesiones", 14, yPosition);
    yPosition += 8;

    const injuriesData = report.injuries.map((injury, index) => [
      `${index + 1}`,
      injury.injuryType,
      injury.location,
      injury.description,
    ]);

    autoTable(doc, {
      startY: yPosition,
      head: [["#", "Tipo", "Ubicación", "Descripción"]],
      body: injuriesData,
      theme: "grid",
      headStyles: { fillColor: [231, 76, 60] },
      margin: { left: 14, right: 14 },
    });

    yPosition = ((doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? yPosition + 10) + 8;
  }

  // Check if new page is needed
  if (yPosition > 250) {
    doc.addPage();
    yPosition = 20;
  }

  // Tratamientos Aplicados
  if (report.appliedTreatments && report.appliedTreatments.length > 0) {
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Tratamientos Aplicados", 14, yPosition);
    yPosition += 8;

    const treatmentsData = report.appliedTreatments.map((treatment, index) => [
      `${index + 1}`,
      treatment.treatmentType,
      treatment.details,
    ]);

    autoTable(doc, {
      startY: yPosition,
      head: [["#", "Tipo", "Detalles"]],
      body: treatmentsData,
      theme: "grid",
      headStyles: { fillColor: [46, 204, 113] },
      margin: { left: 14, right: 14 },
    });

    yPosition = ((doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? yPosition + 10) + 8;
  }

  // Check if new page is needed
  if (yPosition > 250) {
    doc.addPage();
    yPosition = 20;
  }

  // Escala de Glasgow
  if (report.glasgowComaScales && report.glasgowComaScales.length > 0) {
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Escala de Coma de Glasgow", 14, yPosition);
    yPosition += 8;

    const glasgowData = report.glasgowComaScales.map((gcs, index) => [
      `Registro #${index + 1}`,
      new Date(gcs.recordTime).toLocaleString("es-AR"),
      gcs.eyes || "-",
      gcs.verbal || "-",
      gcs.motor || "-",
      gcs.totalScore ? `${gcs.totalScore}/15` : "-",
    ]);

    autoTable(doc, {
      startY: yPosition,
      head: [["#", "Hora", "Ojos", "Verbal", "Motor", "Total"]],
      body: glasgowData,
      theme: "grid",
      headStyles: { fillColor: [41, 128, 185] },
      margin: { left: 14, right: 14 },
    });

    yPosition = ((doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? yPosition + 10) + 8;
  }

  // Check if new page is needed
  if (yPosition > 250) {
    doc.addPage();
    yPosition = 20;
  }

  // Puntaje APGAR
  if (report.apgarScores && report.apgarScores.length > 0) {
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Puntaje APGAR", 14, yPosition);
    yPosition += 8;

    const apgarData = report.apgarScores.map((apgar, index) => [
      apgar.scoreMinute ? `Minuto ${apgar.scoreMinute}` : `#${index + 1}`,
      apgar.appearance !== undefined ? apgar.appearance.toString() : "-",
      apgar.pulse !== undefined ? apgar.pulse.toString() : "-",
      apgar.grimace !== undefined ? apgar.grimace.toString() : "-",
      apgar.activity !== undefined ? apgar.activity.toString() : "-",
      apgar.respiration !== undefined ? apgar.respiration.toString() : "-",
      apgar.totalScore !== undefined ? `${apgar.totalScore}/10` : "-",
    ]);

    autoTable(doc, {
      startY: yPosition,
      head: [
        [
          "Minuto",
          "Apariencia",
          "Pulso",
          "Mueca",
          "Actividad",
          "Resp.",
          "Total",
        ],
      ],
      body: apgarData,
      theme: "grid",
      headStyles: { fillColor: [41, 128, 185], fontSize: 9 },
      bodyStyles: { fontSize: 9 },
      margin: { left: 14, right: 14 },
    });

    yPosition = ((doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? yPosition + 10) + 8;
  }

  // Check if new page is needed
  if (yPosition > 250) {
    doc.addPage();
    yPosition = 20;
  }

  // Observaciones Generales
  if (report.generalObservations) {
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Observaciones Generales", 14, yPosition);
    yPosition += 8;

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");

    const splitObservations = doc.splitTextToSize(
      report.generalObservations,
      pageWidth - 28
    );

    doc.text(splitObservations, 14, yPosition);
    yPosition += splitObservations.length * 5 + 10;
  }

  // Insumos utilizados
  if (consumptionLogs.length > 0) {
    if (yPosition > 250) {
      doc.addPage();
      yPosition = 20;
    }

    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Insumos utilizados", 14, yPosition);
    yPosition += 8;

    const insumosData = consumptionLogs.map((log) => [
      log.instance?.item?.name ?? `Instancia #${log.instanceFK}`,
      log.instance?.serialNumber ?? "—",
      log.instance?.lotNumber ?? "—",
      log.quantityConsumed != null
        ? `${log.quantityConsumed} ${log.quantityUnit ?? "u"}`
        : "1 unidad",
    ]);

    autoTable(doc, {
      startY: yPosition,
      head: [["Insumo", "N° Serie", "Lote", "Cantidad"]],
      body: insumosData,
      theme: "grid",
      headStyles: { fillColor: [142, 68, 173] },
      margin: { left: 14, right: 14 },
    });

    yPosition = ((doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? yPosition + 10) + 8;
  }

  if (report.signatureImagePath) {
    try {
      const res = await apiClient.get<Blob>(
        `/reports/${report.id}/signature`,
        { responseType: "blob" },
      );
      const dataUrl = await blobToDataURL(res.data);
      const mime = res.headers["content-type"] ?? "";
      const fmt = mime.includes("jpeg") ? "JPEG" : "PNG";
      if (yPosition > 220) {
        doc.addPage();
        yPosition = 20;
      }
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text("Firma de validación", 14, yPosition);
      yPosition += 8;
      doc.addImage(dataUrl, fmt, 14, yPosition, 100, 36);
      yPosition += 44;
    } catch {
      // Omit signature if not available
    }
  }

  // Footer
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.text(
      `Página ${i} de ${pageCount}`,
      pageWidth / 2,
      doc.internal.pageSize.getHeight() - 10,
      { align: "center" }
    );
  }

  // Save PDF
  doc.save(`Reporte_${report.reportNumber}.pdf`);
};
