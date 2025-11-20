// Flutter imports:
import 'package:flutter/material.dart';

// Package imports:
import 'package:provider/provider.dart';

// Project imports:
import 'package:mobile/providers/report_provider.dart';

class PatientHistoryStep extends StatefulWidget {
  const PatientHistoryStep({super.key});

  @override
  State<PatientHistoryStep> createState() => _PatientHistoryStepState();
}

class _PatientHistoryStepState extends State<PatientHistoryStep> {
  final _allergiesController = TextEditingController();
  final _pastHistoryController = TextEditingController();
  final _medicationsController = TextEditingController();
  final _lastIntakeController = TextEditingController();
  final _priorEventsController = TextEditingController();

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      final reportProvider = context.read<ReportProvider>();
      _allergiesController.text = reportProvider.reportData.allergies ?? '';
      _pastHistoryController.text = reportProvider.reportData.pastHistory ?? '';
      _medicationsController.text =
          reportProvider.reportData.currentMedications ?? '';
      _lastIntakeController.text = reportProvider.reportData.lastIntake ?? '';
      _priorEventsController.text = reportProvider.reportData.priorEvents ?? '';
    });
  }

  @override
  void dispose() {
    _allergiesController.dispose();
    _pastHistoryController.dispose();
    _medicationsController.dispose();
    _lastIntakeController.dispose();
    _priorEventsController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16.0),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'Historia del Paciente',
            style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 8),
          Text(
            'Información médica relevante del paciente.',
            style: TextStyle(fontSize: 14, color: Colors.grey[600]),
          ),
          const SizedBox(height: 24),
          TextField(
            controller: _allergiesController,
            decoration: const InputDecoration(
              labelText: 'Alergias',
              hintText: 'Ej: Penicilina, Polen',
              border: OutlineInputBorder(),
              prefixIcon: Icon(Icons.warning_amber),
            ),
            onChanged: (value) {
              context.read<ReportProvider>().updatePatientHistory(
                allergies: value,
              );
            },
          ),
          const SizedBox(height: 16),
          TextField(
            controller: _pastHistoryController,
            decoration: const InputDecoration(
              labelText: 'Historial Médico Pasado',
              hintText: 'Ej: Hipertensión, Diabetes',
              border: OutlineInputBorder(),
              prefixIcon: Icon(Icons.history),
            ),
            maxLines: 2,
            onChanged: (value) {
              context.read<ReportProvider>().updatePatientHistory(
                pastHistory: value,
              );
            },
          ),
          const SizedBox(height: 16),
          TextField(
            controller: _medicationsController,
            decoration: const InputDecoration(
              labelText: 'Medicamentos Actuales',
              hintText: 'Ej: Aspirina 100mg, Enalapril 10mg',
              border: OutlineInputBorder(),
              prefixIcon: Icon(Icons.medication),
            ),
            maxLines: 2,
            onChanged: (value) {
              context.read<ReportProvider>().updatePatientHistory(
                currentMedications: value,
              );
            },
          ),
          const SizedBox(height: 16),
          TextField(
            controller: _lastIntakeController,
            decoration: const InputDecoration(
              labelText: 'Última Ingesta',
              hintText: 'Ej: Hace 2 horas, desayuno',
              border: OutlineInputBorder(),
              prefixIcon: Icon(Icons.restaurant),
            ),
            onChanged: (value) {
              context.read<ReportProvider>().updatePatientHistory(
                lastIntake: value,
              );
            },
          ),
          const SizedBox(height: 16),
          TextField(
            controller: _priorEventsController,
            decoration: const InputDecoration(
              labelText: 'Eventos Previos',
              hintText: 'Ej: Desmayo hace 1 hora',
              border: OutlineInputBorder(),
              prefixIcon: Icon(Icons.event_note),
            ),
            maxLines: 2,
            onChanged: (value) {
              context.read<ReportProvider>().updatePatientHistory(
                priorEvents: value,
              );
            },
          ),
        ],
      ),
    );
  }
}
