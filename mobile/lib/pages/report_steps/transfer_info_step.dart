// Flutter imports:
import 'package:flutter/material.dart';

// Package imports:
import 'package:provider/provider.dart';

// Project imports:
import 'package:mobile/providers/report_provider.dart';

class TransferInfoStep extends StatefulWidget {
  const TransferInfoStep({super.key});

  @override
  State<TransferInfoStep> createState() => _TransferInfoStepState();
}

class _TransferInfoStepState extends State<TransferInfoStep> {
  final _destinationController = TextEditingController();
  String _transferMade = 'No';
  String _ambulancePresent = 'No';

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      final reportProvider = context.read<ReportProvider>();
      final transferMade = reportProvider.reportData.transferMade;
      _transferMade = transferMade == true ? 'Sí' : 'No';
      _ambulancePresent = reportProvider.reportData.ambulancePresent ?? 'No';
      _destinationController.text =
          reportProvider.reportData.transferDestination ?? '';
      setState(() {});
    });
  }

  @override
  void dispose() {
    _destinationController.dispose();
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
            'Información de Transferencia',
            style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 8),
          Text(
            'Detalles sobre la transferencia del paciente.',
            style: TextStyle(fontSize: 14, color: Colors.grey[600]),
          ),
          const SizedBox(height: 24),
          const Text(
            '¿Se realizó transferencia?',
            style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
          ),
          const SizedBox(height: 8),
          SegmentedButton<String>(
            segments: const [
              ButtonSegment(value: 'Sí', label: Text('Sí')),
              ButtonSegment(value: 'No', label: Text('No')),
            ],
            selected: {_transferMade},
            onSelectionChanged: (Set<String> selection) {
              setState(() {
                _transferMade = selection.first;
                context.read<ReportProvider>().updateTransferInfo(
                  transferMade: _transferMade == 'Sí',
                );
              });
            },
          ),
          const SizedBox(height: 24),
          if (_transferMade == 'Sí') ...[
            TextField(
              controller: _destinationController,
              decoration: const InputDecoration(
                labelText: 'Destino de Transferencia',
                hintText: 'Ej: Hospital Italiano',
                border: OutlineInputBorder(),
                prefixIcon: Icon(Icons.local_hospital),
              ),
              onChanged: (value) {
                context.read<ReportProvider>().updateTransferInfo(
                  transferDestination: value,
                );
              },
            ),
            const SizedBox(height: 24),
          ],
          const Text(
            '¿Ambulancia presente?',
            style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
          ),
          const SizedBox(height: 8),
          SegmentedButton<String>(
            segments: const [
              ButtonSegment(value: 'Sí', label: Text('Sí')),
              ButtonSegment(value: 'No', label: Text('No')),
            ],
            selected: {_ambulancePresent},
            onSelectionChanged: (Set<String> selection) {
              setState(() {
                _ambulancePresent = selection.first;
                context.read<ReportProvider>().updateTransferInfo(
                  ambulancePresent: _ambulancePresent,
                );
              });
            },
          ),
        ],
      ),
    );
  }
}
