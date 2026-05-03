// Flutter imports:
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

// Package imports:
import 'package:provider/provider.dart';

// Project imports:
import 'package:mobile/data/models/report/vital_sign_model.dart';
import 'package:mobile/providers/report_provider.dart';

class VitalSignsStep extends StatelessWidget {
  const VitalSignsStep({super.key});

  @override
  Widget build(BuildContext context) {
    final reportProvider = context.watch<ReportProvider>();
    final vitalSigns = reportProvider.reportData.vitalSigns;

    return Column(
      children: [
        Expanded(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(16.0),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  'Signos Vitales',
                  style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold),
                ),
                const SizedBox(height: 8),
                Text(
                  'Registra los signos vitales del paciente.',
                  style: TextStyle(fontSize: 14, color: Colors.grey[600]),
                ),
                const SizedBox(height: 24),
                if (vitalSigns.isEmpty)
                  Container(
                    padding: const EdgeInsets.all(32),
                    decoration: BoxDecoration(
                      color: Colors.grey[100],
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(color: Colors.grey[300]!),
                    ),
                    child: Center(
                      child: Column(
                        children: [
                          Icon(
                            Icons.favorite_border,
                            size: 64,
                            color: Colors.grey[400],
                          ),
                          const SizedBox(height: 16),
                          Text(
                            'No hay signos vitales registrados',
                            style: TextStyle(
                              fontSize: 16,
                              color: Colors.grey[600],
                            ),
                          ),
                        ],
                      ),
                    ),
                  )
                else
                  ...vitalSigns.asMap().entries.map((entry) {
                    final index = entry.key;
                    final vital = entry.value;
                    return Card(
                      margin: const EdgeInsets.only(bottom: 12),
                      child: ListTile(
                        leading: CircleAvatar(
                          backgroundColor: Colors.red[100],
                          child: Icon(Icons.favorite, color: Colors.red[700]),
                        ),
                        title: Text('Registro ${index + 1}'),
                        subtitle: Text(
                          'Pulso: ${vital.pulse ?? "N/A"} | Temp: ${vital.temperature ?? "N/A"}°C',
                        ),
                        trailing: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Text(
                              '${vital.recordTime.hour}:${vital.recordTime.minute.toString().padLeft(2, '0')}',
                              style: const TextStyle(fontWeight: FontWeight.bold),
                            ),
                            IconButton(
                              onPressed: () => _showAddVitalSignDialog(
                                context,
                                reportProvider,
                                existingVitalSign: vital,
                                editIndex: index,
                              ),
                              icon: const Icon(Icons.edit_outlined),
                              tooltip: 'Editar',
                            ),
                            IconButton(
                              onPressed: () => _confirmDeleteVitalSign(
                                context,
                                reportProvider,
                                index,
                              ),
                              icon: const Icon(Icons.delete_outline),
                              tooltip: 'Eliminar',
                            ),
                          ],
                        ),
                      ),
                    );
                  }),
              ],
            ),
          ),
        ),
        Padding(
          padding: const EdgeInsets.all(16.0),
          child: SizedBox(
            width: double.infinity,
            child: ElevatedButton.icon(
              onPressed: () => _showAddVitalSignDialog(context, reportProvider),
              icon: const Icon(Icons.add),
              label: const Text('Agregar Signos Vitales'),
              style: ElevatedButton.styleFrom(
                backgroundColor: Colors.deepPurple,
                foregroundColor: Colors.white,
                padding: const EdgeInsets.symmetric(vertical: 16),
              ),
            ),
          ),
        ),
      ],
    );
  }

  void _showAddVitalSignDialog(
    BuildContext context,
    ReportProvider reportProvider, {
    VitalSign? existingVitalSign,
    int? editIndex,
  }) {
    final pulseController = TextEditingController(
      text: existingVitalSign?.pulse?.toString() ?? '',
    );
    final ventilationController = TextEditingController(
      text: existingVitalSign?.ventilation?.toString() ?? '',
    );
    final glucoseController = TextEditingController(
      text: existingVitalSign?.glucose?.toString() ?? '',
    );
    final temperatureController = TextEditingController(
      text: existingVitalSign?.temperature?.toString() ?? '',
    );
    final skinController = TextEditingController(
      text: existingVitalSign?.skinCondition ?? '',
    );
    final pupilsController = TextEditingController(
      text: existingVitalSign?.pupilsCondition ?? '',
    );
    String avpuScale = existingVitalSign?.avpuScale ?? 'Alert';
    final isEditing = editIndex != null;

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (context) {
        return ConstrainedBox(
          constraints: BoxConstraints(
            maxHeight: MediaQuery.of(context).size.height * 0.9,
          ),
          child: Container(
            decoration: const BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.vertical(
                top: Radius.circular(24),
              ),
            ),
            child: SafeArea(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // Drag handle
                  Center(
                    child: Container(
                      margin: const EdgeInsets.only(top: 12, bottom: 8),
                      width: 40,
                      height: 4,
                      decoration: BoxDecoration(
                        color: Colors.grey[300],
                        borderRadius: BorderRadius.circular(2),
                      ),
                    ),
                  ),
                  // Title
                  Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 24),
                    child: Text(
                      isEditing ? 'Editar Signos Vitales' : 'Agregar Signos Vitales',
                      style: TextStyle(
                        fontSize: 24,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ),
                  const SizedBox(height: 24),
                  // Scrollable content
                  Flexible(
                    child: SingleChildScrollView(
                      padding: const EdgeInsets.symmetric(horizontal: 24),
                      child: Column(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                        TextField(
                          controller: pulseController,
                          decoration: InputDecoration(
                            labelText: 'Pulso (lpm)',
                            border: OutlineInputBorder(
                              borderRadius: BorderRadius.circular(12),
                            ),
                            filled: true,
                            fillColor: Colors.grey[50],
                          ),
                          keyboardType: TextInputType.number,
                          inputFormatters: [FilteringTextInputFormatter.digitsOnly],
                        ),
                        const SizedBox(height: 16),
                        TextField(
                          controller: ventilationController,
                          decoration: InputDecoration(
                            labelText: 'Ventilación (rpm)',
                            border: OutlineInputBorder(
                              borderRadius: BorderRadius.circular(12),
                            ),
                            filled: true,
                            fillColor: Colors.grey[50],
                          ),
                          keyboardType: TextInputType.number,
                          inputFormatters: [FilteringTextInputFormatter.digitsOnly],
                        ),
                        const SizedBox(height: 16),
                        TextField(
                          controller: glucoseController,
                          decoration: InputDecoration(
                            labelText: 'Glucosa (mg/dL)',
                            border: OutlineInputBorder(
                              borderRadius: BorderRadius.circular(12),
                            ),
                            filled: true,
                            fillColor: Colors.grey[50],
                          ),
                          keyboardType: TextInputType.number,
                          inputFormatters: [FilteringTextInputFormatter.digitsOnly],
                        ),
                        const SizedBox(height: 16),
                        TextField(
                          controller: temperatureController,
                          decoration: InputDecoration(
                            labelText: 'Temperatura (°C)',
                            border: OutlineInputBorder(
                              borderRadius: BorderRadius.circular(12),
                            ),
                            filled: true,
                            fillColor: Colors.grey[50],
                          ),
                          keyboardType: const TextInputType.numberWithOptions(
                            decimal: true,
                          ),
                          inputFormatters: [
                            FilteringTextInputFormatter.allow(RegExp(r'^\d+\.?\d{0,2}')),
                          ],
                        ),
                        const SizedBox(height: 16),
                        DropdownButtonFormField<String>(
                          value: avpuScale,
                          decoration: InputDecoration(
                            labelText: 'Escala AVPU',
                            border: OutlineInputBorder(
                              borderRadius: BorderRadius.circular(12),
                            ),
                            filled: true,
                            fillColor: Colors.grey[50],
                          ),
                          items: const [
                            DropdownMenuItem(value: 'Alert', child: Text('Alerta')),
                            DropdownMenuItem(value: 'Verbal', child: Text('Verbal')),
                            DropdownMenuItem(value: 'Pain', child: Text('Dolor')),
                            DropdownMenuItem(value: 'Unresponsive', child: Text('Inconsciente')),
                          ],
                          onChanged: (value) {
                            if (value != null) avpuScale = value;
                          },
                        ),
                        const SizedBox(height: 16),
                        TextField(
                          controller: skinController,
                          decoration: InputDecoration(
                            labelText: 'Condición de Piel',
                            hintText: 'Ej: Pálida, húmeda',
                            border: OutlineInputBorder(
                              borderRadius: BorderRadius.circular(12),
                            ),
                            filled: true,
                            fillColor: Colors.grey[50],
                          ),
                        ),
                        const SizedBox(height: 16),
                        TextField(
                          controller: pupilsController,
                          decoration: InputDecoration(
                            labelText: 'Condición de Pupilas',
                            hintText: 'Ej: PERRL',
                            border: OutlineInputBorder(
                              borderRadius: BorderRadius.circular(12),
                            ),
                            filled: true,
                            fillColor: Colors.grey[50],
                          ),
                        ),
                          const SizedBox(height: 24),
                        ],
                      ),
                    ),
                  ),
                  // Fixed buttons at bottom
                  Padding(
                    padding: EdgeInsets.only(
                      left: 24,
                      right: 24,
                      bottom: MediaQuery.of(context).viewInsets.bottom + 16,
                      top: 16,
                    ),
                    child: Row(
                      children: [
                        Expanded(
                          child: OutlinedButton(
                            onPressed: () => Navigator.of(context).pop(),
                            style: OutlinedButton.styleFrom(
                              padding: const EdgeInsets.symmetric(vertical: 16),
                              shape: RoundedRectangleBorder(
                                borderRadius: BorderRadius.circular(12),
                              ),
                              side: BorderSide(
                                color: Colors.grey[300]!,
                                width: 1.5,
                              ),
                            ),
                            child: Text(
                              'Cancelar',
                              style: TextStyle(
                                fontSize: 16,
                                fontWeight: FontWeight.w600,
                                color: Colors.grey[700],
                              ),
                            ),
                          ),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: ElevatedButton(
                            onPressed: () {
                              final vitalSign = VitalSign(
                                recordTime: existingVitalSign?.recordTime ?? DateTime.now(),
                                pulse: pulseController.text.isNotEmpty
                                    ? int.tryParse(pulseController.text)
                                    : null,
                                ventilation: ventilationController.text.isNotEmpty
                                    ? int.tryParse(ventilationController.text)
                                    : null,
                                glucose: glucoseController.text.isNotEmpty
                                    ? double.tryParse(glucoseController.text)
                                    : null,
                                temperature: temperatureController.text.isNotEmpty
                                    ? double.tryParse(temperatureController.text)
                                    : null,
                                avpuScale: avpuScale,
                                skinCondition: skinController.text,
                                pupilsCondition: pupilsController.text,
                              );
                              if (isEditing) {
                                reportProvider.updateVitalSign(editIndex!, vitalSign);
                              } else {
                                reportProvider.addVitalSign(vitalSign);
                              }
                              Navigator.of(context).pop();
                            },
                            style: ElevatedButton.styleFrom(
                              backgroundColor: Colors.deepPurple,
                              foregroundColor: Colors.white,
                              padding: const EdgeInsets.symmetric(vertical: 16),
                              shape: RoundedRectangleBorder(
                                borderRadius: BorderRadius.circular(12),
                              ),
                              elevation: 0,
                            ),
                            child: Text(
                              isEditing ? 'Guardar' : 'Agregar',
                              style: TextStyle(
                                fontSize: 16,
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),
        );
      },
    );
  }

  Future<void> _confirmDeleteVitalSign(
    BuildContext context,
    ReportProvider reportProvider,
    int index,
  ) async {
    final shouldDelete = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Eliminar signos vitales'),
        content: const Text(
          'Esta acción quitará el registro seleccionado.',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(context).pop(false),
            child: const Text('Cancelar'),
          ),
          FilledButton(
            onPressed: () => Navigator.of(context).pop(true),
            child: const Text('Eliminar'),
          ),
        ],
      ),
    );

    if (shouldDelete == true) {
      reportProvider.removeVitalSign(index);
    }
  }
}
