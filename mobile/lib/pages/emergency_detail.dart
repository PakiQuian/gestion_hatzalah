// Flutter imports:
import 'package:flutter/material.dart';

// Package imports:
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

// Project imports:
import 'package:mobile/data/services/connectivity_service.dart';
import 'package:mobile/data/services/sync_service.dart';
import 'package:mobile/pages/report_steps/apgar_step.dart';
import 'package:mobile/pages/report_steps/general_info_step.dart';
import 'package:mobile/pages/report_steps/glasgow_step.dart';
import 'package:mobile/pages/report_steps/injuries_step.dart';
import 'package:mobile/pages/report_steps/observations_step.dart';
import 'package:mobile/pages/report_steps/patient_history_step.dart';
import 'package:mobile/pages/report_steps/refusal_step.dart';
import 'package:mobile/pages/report_steps/signature_step.dart';
import 'package:mobile/pages/report_steps/transfer_info_step.dart';
import 'package:mobile/pages/report_steps/treatments_step.dart';
import 'package:mobile/pages/report_steps/vital_signs_step.dart';
import 'package:mobile/providers/report_provider.dart';

class EmergencyDetailPage extends StatelessWidget {
  final String emergencyId;

  const EmergencyDetailPage({super.key, required this.emergencyId});

  @override
  Widget build(BuildContext context) {
    return ChangeNotifierProvider(
      create: (ctx) {
        final emergencyIdInt = int.tryParse(emergencyId);
        if (emergencyIdInt == null) {
          throw Exception('Invalid emergency ID: $emergencyId');
        }
        final provider = ReportProvider(
          connectivityService: ctx.read<ConnectivityService>(),
          syncService: ctx.read<SyncService>(),
        );
        provider.setEmergencyId(emergencyIdInt);
        return provider;
      },
      child: _EmergencyDetailContent(emergencyId: emergencyId),
    );
  }
}

class _EmergencyDetailContent extends StatefulWidget {
  final String emergencyId;

  const _EmergencyDetailContent({required this.emergencyId});

  @override
  State<_EmergencyDetailContent> createState() =>
      _EmergencyDetailContentState();
}

class _EmergencyDetailContentState extends State<_EmergencyDetailContent>
    with SingleTickerProviderStateMixin {
  int _previousStep = 0;
  bool _isMovingForward = true;
  late AnimationController _animationController;
  late Animation<double> _animation;

  @override
  void initState() {
    super.initState();
    _animationController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 300),
    );
    _animation = CurvedAnimation(
      parent: _animationController,
      curve: Curves.easeInOut,
    );
    // Initialize animation to completed state so first view appears immediately
    _animationController.value = 1.0;
  }

  @override
  void dispose() {
    _animationController.dispose();
    super.dispose();
  }

  List<Widget> _getSteps() {
    return [
      const GeneralInfoStep(),
      const PatientHistoryStep(),
      const VitalSignsStep(),
      const InjuriesStep(),
      const TreatmentsStep(),
      const GlasgowStep(),
      const ApgarStep(),
      const TransferInfoStep(),
      const RefusalStep(),
      const ObservationsStep(),
      const SignatureStep(),
    ];
  }

  @override
  Widget build(BuildContext context) {
    final reportProvider = context.watch<ReportProvider>();
    final steps = _getSteps();
    final currentStep = reportProvider.currentStep;

    // Update direction and trigger animation when step changes
    if (currentStep != _previousStep) {
      _isMovingForward = currentStep > _previousStep;
      _previousStep = currentStep;
      _animationController.forward(from: 0.0);
    }

    return Scaffold(
      appBar: AppBar(
        leading: IconButton(
          icon: const Icon(Icons.close),
          onPressed: () {
            _showExitDialog(context);
          },
        ),
        title: Text(
          'Reporte ${reportProvider.currentStep + 1} de ${reportProvider.totalSteps}',
          style: const TextStyle(fontWeight: FontWeight.bold),
        ),
        centerTitle: true,
        bottom: PreferredSize(
          preferredSize: const Size.fromHeight(4),
          child: LinearProgressIndicator(
            value: (reportProvider.currentStep + 1) / reportProvider.totalSteps,
            backgroundColor: Colors.grey[300],
            valueColor: const AlwaysStoppedAnimation<Color>(Colors.deepPurple),
          ),
        ),
      ),
      body: Column(
        children: [
          Expanded(
            child: _SlideTransitionSwitcher(
              animation: _animation,
              isMovingForward: _isMovingForward,
              child: Container(
                key: ValueKey<int>(currentStep),
                child: steps[currentStep],
              ),
            ),
          ),
          _buildNavigationButtons(context, reportProvider),
        ],
      ),
    );
  }

  Widget _buildNavigationButtons(
    BuildContext context,
    ReportProvider reportProvider,
  ) {
    final isLastStep =
        reportProvider.currentStep >= reportProvider.totalSteps - 1;

    return Container(
      padding: const EdgeInsets.all(16.0),
      decoration: BoxDecoration(
        color: Colors.white,
        boxShadow: [
          BoxShadow(
            color: Colors.grey.withValues(alpha: 0.2),
            spreadRadius: 1,
            blurRadius: 5,
            offset: const Offset(0, -3),
          ),
        ],
      ),
      child: SafeArea(
        child: Row(
          children: [
            if (reportProvider.currentStep > 0)
              Expanded(
                child: OutlinedButton.icon(
                  onPressed: reportProvider.previousStep,
                  icon: const Icon(Icons.arrow_back),
                  label: const Text('Anterior'),
                  style: OutlinedButton.styleFrom(
                    padding: const EdgeInsets.symmetric(vertical: 16),
                  ),
                ),
              ),
            if (reportProvider.currentStep > 0) const SizedBox(width: 12),
            Expanded(
              flex: reportProvider.currentStep == 0 ? 1 : 1,
              child: ElevatedButton.icon(
                onPressed: () async {
                  if (isLastStep) {
                    await _submitReport(context, reportProvider);
                  } else {
                    reportProvider.nextStep();
                  }
                },
                icon: Icon(isLastStep ? Icons.check : Icons.arrow_forward),
                label: Text(isLastStep ? 'Finalizar' : 'Siguiente'),
                style: ElevatedButton.styleFrom(
                  backgroundColor: Colors.deepPurple,
                  foregroundColor: Colors.white,
                  padding: const EdgeInsets.symmetric(vertical: 16),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Future<void> _submitReport(
    BuildContext context,
    ReportProvider reportProvider,
  ) async {
    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (context) => const _LoadingDialog(),
    );

    final result = await reportProvider.submitReport();

    if (context.mounted) {
      Navigator.of(context).pop(); // Close loading dialog

      switch (result) {
        case SubmitResult.sentOnline:
          showDialog(
            context: context,
            builder: (context) => const _SuccessDialog(savedOffline: false),
          );
        case SubmitResult.savedOffline:
          showDialog(
            context: context,
            builder: (context) => const _SuccessDialog(savedOffline: true),
          );
        case SubmitResult.failed:
          showDialog(
            context: context,
            builder: (context) => _ErrorDialog(
              message: reportProvider.lastSubmitError,
            ),
          );
      }
    }
  }

  void _showExitDialog(BuildContext context) {
    showGeneralDialog(
      context: context,
      barrierDismissible: false,
      barrierColor: Colors.black54,
      transitionDuration: const Duration(milliseconds: 200),
      pageBuilder: (context, animation, secondaryAnimation) => _ExitDialog(),
      transitionBuilder: (context, animation, secondaryAnimation, child) {
        return FadeTransition(opacity: animation, child: child);
      },
    );
  }
}

class _LoadingDialog extends StatelessWidget {
  const _LoadingDialog();

  @override
  Widget build(BuildContext context) {
    final screenWidth = MediaQuery.of(context).size.width;
    final dialogWidth = (screenWidth * 0.85).clamp(280.0, 400.0);

    return Dialog(
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
      child: Container(
        width: dialogWidth,
        padding: const EdgeInsets.symmetric(vertical: 32, horizontal: 24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const CircularProgressIndicator(
              valueColor: AlwaysStoppedAnimation<Color>(Colors.deepPurple),
              strokeWidth: 3,
            ),
            const SizedBox(height: 24),
            Text(
              'Enviando reporte...',
              style: TextStyle(
                fontSize: 16,
                fontWeight: FontWeight.w500,
                color: Colors.grey[700],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _SuccessDialog extends StatelessWidget {
  final bool savedOffline;

  const _SuccessDialog({required this.savedOffline});

  @override
  Widget build(BuildContext context) {
    final screenWidth = MediaQuery.of(context).size.width;
    final dialogWidth = (screenWidth * 0.85).clamp(320.0, 450.0);

    final color = savedOffline ? Colors.orange[700]! : Colors.green[600]!;
    final bgColor = savedOffline ? Colors.orange[50]! : Colors.green[50]!;
    final icon = savedOffline ? Icons.cloud_off_rounded : Icons.check_circle_rounded;
    final title = savedOffline ? 'Guardado localmente' : '¡Éxito!';
    final message = savedOffline
        ? 'Sin conexión a internet. El reporte fue guardado en el dispositivo y se enviará automáticamente cuando se restablezca la conexión.'
        : 'El reporte ha sido enviado correctamente.';

    return Dialog(
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
      child: Container(
        width: dialogWidth,
        padding: const EdgeInsets.all(32),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Container(
              width: 80,
              height: 80,
              decoration: BoxDecoration(
                color: bgColor,
                shape: BoxShape.circle,
              ),
              child: Icon(icon, size: 48, color: color),
            ),
            const SizedBox(height: 24),
            Text(
              title,
              style: const TextStyle(fontSize: 24, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 12),
            Text(
              message,
              textAlign: TextAlign.center,
              style: TextStyle(
                fontSize: 16,
                color: Colors.grey[700],
                height: 1.5,
              ),
            ),
            const SizedBox(height: 32),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: () {
                  Navigator.of(context).pop();
                  context.go('/home');
                },
                style: ElevatedButton.styleFrom(
                  backgroundColor: color,
                  foregroundColor: Colors.white,
                  padding: const EdgeInsets.symmetric(vertical: 16),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(12),
                  ),
                  elevation: 0,
                ),
                child: const Text(
                  'Aceptar',
                  style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _ErrorDialog extends StatelessWidget {
  final String? message;
  const _ErrorDialog({this.message});

  @override
  Widget build(BuildContext context) {
    final screenWidth = MediaQuery.of(context).size.width;
    final dialogWidth = (screenWidth * 0.85).clamp(320.0, 450.0);

    return Dialog(
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
      child: Container(
        width: dialogWidth,
        padding: const EdgeInsets.all(32),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Container(
              width: 80,
              height: 80,
              decoration: BoxDecoration(
                color: Colors.red[50],
                shape: BoxShape.circle,
              ),
              child: Icon(
                Icons.error_outline_rounded,
                size: 48,
                color: Colors.red[600],
              ),
            ),
            const SizedBox(height: 24),
            const Text(
              'Error',
              style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 12),
            Text(
              message ?? 'Hubo un problema al enviar el reporte. Por favor intenta nuevamente.',
              textAlign: TextAlign.center,
              style: TextStyle(
                fontSize: 16,
                color: Colors.grey[700],
                height: 1.5,
              ),
            ),
            const SizedBox(height: 32),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: () => Navigator.of(context).pop(),
                style: ElevatedButton.styleFrom(
                  backgroundColor: Colors.red[600],
                  foregroundColor: Colors.white,
                  padding: const EdgeInsets.symmetric(vertical: 16),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(12),
                  ),
                  elevation: 0,
                ),
                child: const Text(
                  'Aceptar',
                  style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _ExitDialog extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    final screenWidth = MediaQuery.of(context).size.width;
    final dialogWidth = (screenWidth * 0.85).clamp(320.0, 450.0);

    return Dialog(
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
      child: Container(
        width: dialogWidth,
        padding: const EdgeInsets.all(32),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Container(
              width: 80,
              height: 80,
              decoration: BoxDecoration(
                color: Colors.orange[50],
                shape: BoxShape.circle,
              ),
              child: Icon(
                Icons.warning_amber_rounded,
                size: 48,
                color: Colors.orange[700],
              ),
            ),
            const SizedBox(height: 24),
            const Text(
              '¿Salir del reporte?',
              style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 12),
            Text(
              'Si sales ahora, perderás todo el progreso del reporte. ¿Estás seguro?',
              textAlign: TextAlign.center,
              style: TextStyle(
                fontSize: 16,
                color: Colors.grey[700],
                height: 1.5,
              ),
            ),
            const SizedBox(height: 32),
            Row(
              children: [
                Expanded(
                  child: OutlinedButton(
                    onPressed: () => Navigator.of(context).pop(),
                    style: OutlinedButton.styleFrom(
                      padding: const EdgeInsets.symmetric(vertical: 16),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(12),
                      ),
                      side: BorderSide(color: Colors.grey[300]!, width: 1.5),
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
                      Navigator.of(context).pop(); // Close dialog
                      // Use pop to trigger reverse animation, fallback to go if can't pop
                      if (context.canPop()) {
                        context.pop();
                      } else {
                        context.go('/home');
                      }
                    },
                    style: ElevatedButton.styleFrom(
                      backgroundColor: Colors.orange[600],
                      foregroundColor: Colors.white,
                      padding: const EdgeInsets.symmetric(vertical: 16),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(12),
                      ),
                      elevation: 0,
                    ),
                    child: const Text(
                      'Salir',
                      style: TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

/// Custom widget that animates both the old and new children simultaneously
/// When moving forward: old slides left, new slides in from right
/// When moving backward: old slides right, new slides in from left
class _SlideTransitionSwitcher extends StatefulWidget {
  final Widget child;
  final Animation<double> animation;
  final bool isMovingForward;

  const _SlideTransitionSwitcher({
    required this.child,
    required this.animation,
    required this.isMovingForward,
  });

  @override
  State<_SlideTransitionSwitcher> createState() =>
      _SlideTransitionSwitcherState();
}

class _SlideTransitionSwitcherState extends State<_SlideTransitionSwitcher> {
  Widget? _previousChild;
  Key? _previousKey;

  @override
  void initState() {
    super.initState();
    _previousChild = widget.child;
    _previousKey = widget.child.key;
  }

  @override
  void didUpdateWidget(_SlideTransitionSwitcher oldWidget) {
    super.didUpdateWidget(oldWidget);

    // Check if the child actually changed
    if (widget.child.key != oldWidget.child.key) {
      _previousChild = oldWidget.child;
      _previousKey = oldWidget.child.key;

      // Clear previous child when animation completes
      widget.animation.addStatusListener(_animationStatusListener);
    }
  }

  void _animationStatusListener(AnimationStatus status) {
    if (status == AnimationStatus.completed && mounted) {
      widget.animation.removeStatusListener(_animationStatusListener);
      setState(() {
        _previousChild = null;
        _previousKey = null;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final hasPrevious =
        _previousChild != null &&
        _previousKey != null &&
        _previousKey != widget.child.key;

    return AnimatedBuilder(
      animation: widget.animation,
      builder: (context, _) {
        return Stack(
          children: [
            // Previous child (if exists and different from current)
            if (hasPrevious)
              Positioned.fill(
                child: _buildSlideTransition(
                  child: _previousChild!,
                  isCurrent: false,
                ),
              ),
            // Current child
            Positioned.fill(
              child: _buildSlideTransition(
                child: widget.child,
                isCurrent: true,
              ),
            ),
          ],
        );
      },
    );
  }

  Widget _buildSlideTransition({
    required Widget child,
    required bool isCurrent,
  }) {
    double offsetX;
    if (isCurrent) {
      // New widget: slides in from the side
      if (widget.isMovingForward) {
        // Coming from right
        offsetX = 1.0 - widget.animation.value;
      } else {
        // Coming from left
        offsetX = -1.0 + widget.animation.value;
      }
    } else {
      // Old widget: slides out to the side
      if (widget.isMovingForward) {
        // Exiting to left
        offsetX = -widget.animation.value;
      } else {
        // Exiting to right
        offsetX = widget.animation.value;
      }
    }

    return SlideTransition(
      position: AlwaysStoppedAnimation(Offset(offsetX, 0.0)),
      child: child,
    );
  }
}
