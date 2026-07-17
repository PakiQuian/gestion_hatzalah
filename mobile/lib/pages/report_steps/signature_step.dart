// Flutter imports:
import 'package:flutter/material.dart';

// Package imports:
import 'package:provider/provider.dart';
import 'package:signature/signature.dart';

// Project imports:
import 'package:mobile/providers/report_provider.dart';

class SignatureStep extends StatelessWidget {
  const SignatureStep({super.key});

  @override
  Widget build(BuildContext context) {
    final reportProvider = context.watch<ReportProvider>();
    final controller = reportProvider.signatureController;

    return SingleChildScrollView(
      padding: const EdgeInsets.all(16.0),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'Firma de validación',
            style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 8),
          Text(
            'El paciente o un familiar debe firmar con el dedo para validar el reporte de la emergencia.',
            style: TextStyle(fontSize: 14, color: Colors.grey[600]),
          ),
          const SizedBox(height: 20),
          Container(
            decoration: BoxDecoration(
              color: Colors.grey[200],
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: Colors.grey[400]!),
            ),
            child: ClipRRect(
              borderRadius: BorderRadius.circular(12),
              child: Stack(
                children: [
                  Signature(
                    key: const ValueKey<String>('report_signature_pad'),
                    controller: controller,
                    height: 220,
                    backgroundColor: Colors.white,
                  ),
                  // Indicativo visual: invita a firmar con el dedo y
                  // desaparece apenas comienza el primer trazo.
                  Positioned.fill(
                    child: IgnorePointer(
                      child: AnimatedBuilder(
                        animation: controller,
                        builder: (context, _) {
                          if (controller.isNotEmpty) {
                            return const SizedBox.shrink();
                          }
                          return Center(
                            child: Column(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                Icon(
                                  Icons.touch_app,
                                  size: 44,
                                  color: Colors.deepPurple.shade200,
                                ),
                                const SizedBox(height: 8),
                                Padding(
                                  padding: const EdgeInsets.symmetric(
                                    horizontal: 24,
                                  ),
                                  child: Text(
                                    'Solicite al paciente que firme aquí con el dedo',
                                    textAlign: TextAlign.center,
                                    style: TextStyle(
                                      fontSize: 16,
                                      fontWeight: FontWeight.w600,
                                      color: Colors.grey[500],
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          );
                        },
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 12),
          Align(
            alignment: Alignment.centerRight,
            child: TextButton.icon(
              onPressed: () => reportProvider.clearSignatureCanvas(),
              icon: const Icon(Icons.restart_alt),
              label: const Text('Borrar firma'),
            ),
          ),
          const SizedBox(height: 16),
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: Colors.deepPurple.shade50,
              borderRadius: BorderRadius.circular(8),
              border: Border.all(color: Colors.deepPurple.shade100),
            ),
            child: Row(
              children: [
                Icon(Icons.info_outline, color: Colors.deepPurple[700]),
                const SizedBox(width: 12),
                Expanded(
                  child: Text(
                    'La firma es obligatoria. Presiona Finalizar para enviar el reporte y la imagen de la firma.',
                    style: TextStyle(
                      fontSize: 14,
                      color: Colors.deepPurple.shade900,
                    ),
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
