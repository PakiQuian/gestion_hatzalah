// Flutter imports:
import 'package:flutter/material.dart';

// Package imports:
import 'package:provider/provider.dart';

// Project imports:
import 'package:mobile/providers/report_provider.dart';

class RefusalStep extends StatefulWidget {
  const RefusalStep({super.key});

  @override
  State<RefusalStep> createState() => _RefusalStepState();
}

class _RefusalStepState extends State<RefusalStep> {
  String _hasRefusal = 'No';

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      final reportProvider = context.read<ReportProvider>();
      final refusal = reportProvider.reportData.refusalOfCare;
      _hasRefusal = refusal == true ? 'Sí' : 'No';
      setState(() {});
    });
  }

  @override
  Widget build(BuildContext context) {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16.0),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'Rechazo de Atención',
            style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 8),
          Text(
            'Indica si el paciente rechazó alguna atención.',
            style: TextStyle(fontSize: 14, color: Colors.grey[600]),
          ),
          const SizedBox(height: 24),
          const Text(
            '¿El paciente rechazó atención?',
            style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
          ),
          const SizedBox(height: 8),
          SegmentedButton<String>(
            segments: const [
              ButtonSegment(value: 'Sí', label: Text('Sí')),
              ButtonSegment(value: 'No', label: Text('No')),
            ],
            selected: {_hasRefusal},
            onSelectionChanged: (Set<String> selection) {
              setState(() {
                _hasRefusal = selection.first;
                context.read<ReportProvider>().updateRefusalOfCare(
                  _hasRefusal == 'Sí',
                );
              });
            },
          ),
          const SizedBox(height: 16),
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: Colors.orange[50],
              borderRadius: BorderRadius.circular(8),
              border: Border.all(color: Colors.orange[200]!),
            ),
            child: Row(
              children: [
                Icon(Icons.warning_amber, color: Colors.orange[700]),
                const SizedBox(width: 12),
                Expanded(
                  child: Text(
                    'Marca "Sí" solo si el paciente rechazó explícitamente alguna atención médica.',
                    style: TextStyle(fontSize: 13, color: Colors.orange[900]),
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
