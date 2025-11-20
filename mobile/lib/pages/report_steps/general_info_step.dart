// Flutter imports:
import 'package:flutter/material.dart';

// Package imports:
import 'package:provider/provider.dart';

// Project imports:
import 'package:mobile/providers/report_provider.dart';

class GeneralInfoStep extends StatefulWidget {
  const GeneralInfoStep({super.key});

  @override
  State<GeneralInfoStep> createState() => _GeneralInfoStepState();
}

class _GeneralInfoStepState extends State<GeneralInfoStep> {
  final _impressionController = TextEditingController();
  final _complaintController = TextEditingController();

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      final reportProvider = context.read<ReportProvider>();
      _impressionController.text =
          reportProvider.reportData.generalImpression ?? '';
      _complaintController.text = reportProvider.reportData.mainComplaint ?? '';
    });
  }

  @override
  void dispose() {
    _impressionController.dispose();
    _complaintController.dispose();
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
            'Información General',
            style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 8),
          Text(
            'Proporciona una impresión general y el motivo principal de la consulta.',
            style: TextStyle(fontSize: 14, color: Colors.grey[600]),
          ),
          const SizedBox(height: 24),
          TextField(
            controller: _impressionController,
            decoration: const InputDecoration(
              labelText: 'Impresión General',
              hintText: 'Ej: Paciente consciente, con dolor torácico',
              border: OutlineInputBorder(),
              prefixIcon: Icon(Icons.visibility),
            ),
            maxLines: 3,
            onChanged: (value) {
              context.read<ReportProvider>().updateGeneralInfo(
                impression: value,
              );
            },
          ),
          const SizedBox(height: 16),
          TextField(
            controller: _complaintController,
            decoration: const InputDecoration(
              labelText: 'Queja Principal',
              hintText: 'Ej: Dolor en el pecho desde hace 30 minutos',
              border: OutlineInputBorder(),
              prefixIcon: Icon(Icons.medical_services),
            ),
            maxLines: 3,
            onChanged: (value) {
              context.read<ReportProvider>().updateGeneralInfo(
                complaint: value,
              );
            },
          ),
          const SizedBox(height: 24),
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: Colors.blue[50],
              borderRadius: BorderRadius.circular(8),
              border: Border.all(color: Colors.blue[200]!),
            ),
            child: Row(
              children: [
                Icon(Icons.info_outline, color: Colors.blue[700]),
                const SizedBox(width: 12),
                Expanded(
                  child: Text(
                    'Esta información ayuda a establecer el contexto inicial de la emergencia.',
                    style: TextStyle(fontSize: 13, color: Colors.blue[900]),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
