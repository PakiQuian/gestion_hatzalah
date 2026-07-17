// Flutter imports:
import 'package:flutter/material.dart';

// Package imports:
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

// Project imports:
import 'package:mobile/data/models/emergency_model.dart';
import 'package:mobile/providers/emergency_provider.dart';

class EmergencyInfoPage extends StatelessWidget {
  final String emergencyId;

  const EmergencyInfoPage({super.key, required this.emergencyId});

  Color _getTriageColor(int level) {
    switch (level) {
      case 1:
        return Colors.red;
      case 2:
        return Colors.orange;
      case 3:
        return Colors.amber[700]!;
      case 4:
        return Colors.green;
      case 5:
        return Colors.blue;
      default:
        return Colors.grey;
    }
  }

  String _getTriageLabel(int level) {
    switch (level) {
      case 1:
        return 'N1 · Resucitación';
      case 2:
        return 'N2 · Emergencia';
      case 3:
        return 'N3 · Urgencia';
      case 4:
        return 'N4 · Urgencia menor';
      case 5:
        return 'N5 · Sin urgencia';
      default:
        return level > 0 ? 'N$level' : 'Sin triage';
    }
  }

  String _formatDateTime(DateTime dateTime) {
    final local = dateTime.toLocal();
    return '${local.day.toString().padLeft(2, '0')}/${local.month.toString().padLeft(2, '0')}/${local.year} ${local.hour.toString().padLeft(2, '0')}:${local.minute.toString().padLeft(2, '0')}';
  }

  @override
  Widget build(BuildContext context) {
    final emergencyProvider = context.watch<EmergencyProvider>();
    final emergencyIdInt = int.tryParse(emergencyId);

    if (emergencyIdInt == null) {
      return Scaffold(
        appBar: AppBar(title: const Text('Error')),
        body: const Center(child: Text('ID de emergencia inválido')),
      );
    }

    // Find the emergency from the provider
    final emergencyIndex = emergencyProvider.activeEmergencies.indexWhere(
      (e) => e.id == emergencyIdInt,
    );

    if (emergencyIndex == -1) {
      return Scaffold(
        appBar: AppBar(title: const Text('Emergencia')),
        body: Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              const Icon(Icons.error_outline, size: 64, color: Colors.orange),
              const SizedBox(height: 16),
              const Text(
                'Emergencia no encontrada',
                style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 8),
              const Text('Esta emergencia ya no está activa o no existe'),
              const SizedBox(height: 24),
              ElevatedButton.icon(
                onPressed: () => context.go('/home'),
                icon: const Icon(Icons.home),
                label: const Text('Volver al inicio'),
              ),
            ],
          ),
        ),
      );
    }

    final emergency = emergencyProvider.activeEmergencies[emergencyIndex];

    return Scaffold(
      body: CustomScrollView(
        slivers: [
          _buildAppBar(context, emergency),
          SliverToBoxAdapter(
            child: Padding(
              padding: const EdgeInsets.all(16.0),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  _buildStatusCard(context, emergency),
                  const SizedBox(height: 16),
                  _buildPatientInfoCard(context, emergency),
                  const SizedBox(height: 16),
                  _buildEmergencyDetailsCard(context, emergency),
                  const SizedBox(height: 16),
                  _buildLocationCard(context, emergency),
                  const SizedBox(height: 100), // Space for floating button
                ],
              ),
            ),
          ),
        ],
      ),
      floatingActionButton: _buildCreateReportButton(context, emergency),
      floatingActionButtonLocation: FloatingActionButtonLocation.centerFloat,
    );
  }

  Widget _buildAppBar(BuildContext context, Emergency emergency) {
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;

    return SliverAppBar(
      expandedHeight: 200,
      pinned: true,
      leading: IconButton(
        icon: const Icon(Icons.arrow_back, color: Colors.white),
        onPressed: () => context.pop(),
      ),
      flexibleSpace: FlexibleSpaceBar(
        title: Text(
          'Emergencia #${emergency.id}',
          style: const TextStyle(
            color: Colors.white,
            fontWeight: FontWeight.bold,
            shadows: [
              Shadow(
                offset: Offset(0, 1),
                blurRadius: 3,
                color: Colors.black45,
              ),
            ],
          ),
        ),
        background: Container(
          decoration: BoxDecoration(
            gradient: LinearGradient(
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
              colors: [
                colorScheme.error,
                colorScheme.error.withValues(alpha: 0.8),
              ],
            ),
          ),
          child: Center(
            child: Icon(
              Icons.local_hospital,
              size: 80,
              color: Colors.white.withValues(alpha: 0.3),
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildStatusCard(BuildContext context, Emergency emergency) {
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;

    return Card(
      elevation: 2,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      child: Container(
        width: double.infinity,
        padding: const EdgeInsets.all(20),
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(16),
          gradient: LinearGradient(
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
            colors: [
              colorScheme.errorContainer,
              colorScheme.errorContainer.withValues(alpha: 0.7),
            ],
          ),
        ),
        child: Column(
          children: [
            Icon(Icons.emergency, size: 48, color: colorScheme.error),
            const SizedBox(height: 12),
            Text(
              'EMERGENCIA ACTIVA',
              style: TextStyle(
                fontSize: 20,
                fontWeight: FontWeight.bold,
                color: colorScheme.onErrorContainer,
                letterSpacing: 1.2,
              ),
            ),
            const SizedBox(height: 8),
            Text(
              emergency.callReason,
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.w600,
                color: colorScheme.onErrorContainer.withValues(alpha: 0.9),
              ),
              textAlign: TextAlign.center,
            ),
            if (emergency.triageLevel > 0) ...[
              const SizedBox(height: 12),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                decoration: BoxDecoration(
                  color: _getTriageColor(emergency.triageLevel).withValues(alpha: 0.15),
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(
                    color: _getTriageColor(emergency.triageLevel).withValues(alpha: 0.5),
                  ),
                ),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Container(
                      width: 10,
                      height: 10,
                      decoration: BoxDecoration(
                        color: _getTriageColor(emergency.triageLevel),
                        shape: BoxShape.circle,
                      ),
                    ),
                    const SizedBox(width: 8),
                    Text(
                      _getTriageLabel(emergency.triageLevel),
                      style: TextStyle(
                        color: _getTriageColor(emergency.triageLevel),
                        fontSize: 14,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }

  Widget _buildPatientInfoCard(BuildContext context, Emergency emergency) {
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;

    return Card(
      elevation: 2,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(Icons.person, color: colorScheme.primary, size: 28),
                const SizedBox(width: 12),
                Flexible(
                  child: Text(
                    'Información del Paciente',
                    style: TextStyle(
                      fontSize: 20,
                      fontWeight: FontWeight.bold,
                      color: colorScheme.onSurface,
                    ),
                  ),
                ),
              ],
            ),
            const Divider(height: 24),
            _buildInfoRow(
              context,
              Icons.badge,
              'Nombre Completo',
              '${emergency.patientName} ${emergency.patientLastname}',
            ),
            const SizedBox(height: 16),
            Row(
              children: [
                Expanded(
                  child: _buildInfoRow(
                    context,
                    Icons.cake,
                    'Edad',
                    '${emergency.patientAge} años',
                  ),
                ),
                const SizedBox(width: 16),
                Expanded(
                  child: _buildInfoRow(
                    context,
                    Icons.wc,
                    'Sexo',
                    emergency.patientSex.toUpperCase(),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 16),
            Row(
              children: [
                Expanded(
                  child: _buildInfoRow(
                    context,
                    Icons.credit_card,
                    'DNI',
                    emergency.patientDNI,
                  ),
                ),
                const SizedBox(height: 16),
                Expanded(
                  child: _buildInfoRow(
                    context,
                    Icons.phone,
                    'Teléfono',
                    emergency.patientPhone.isEmpty
                        ? 'No disponible'
                        : emergency.patientPhone,
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildEmergencyDetailsCard(BuildContext context, Emergency emergency) {
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;

    return Card(
      elevation: 2,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(Icons.info_outline, color: colorScheme.primary, size: 28),
                const SizedBox(width: 12),
                Flexible(
                  child: Text(
                    'Detalles de la Emergencia',
                    style: TextStyle(
                      fontSize: 20,
                      fontWeight: FontWeight.bold,
                      color: colorScheme.onSurface,
                    ),
                  ),
                ),
              ],
            ),
            const Divider(height: 24),
            _buildInfoRow(
              context,
              Icons.access_time,
              'Fecha y Hora de Llamada',
              _formatDateTime(emergency.dateTime),
            ),
            if (emergency.arrivalDateTime != null) ...[
              const SizedBox(height: 16),
              _buildInfoRow(
                context,
                Icons.local_shipping,
                'Hora de Llegada',
                _formatDateTime(emergency.arrivalDateTime!),
              ),
            ],
            if (emergency.endServiceDateTime != null) ...[
              const SizedBox(height: 16),
              _buildInfoRow(
                context,
                Icons.check_circle_outline,
                'Hora de Finalización',
                _formatDateTime(emergency.endServiceDateTime!),
              ),
            ],
          ],
        ),
      ),
    );
  }

  Widget _buildLocationCard(BuildContext context, Emergency emergency) {
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;

    return Card(
      elevation: 2,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(Icons.location_on, color: colorScheme.primary, size: 28),
                const SizedBox(width: 12),
                Text(
                  'Ubicación',
                  style: TextStyle(
                    fontSize: 20,
                    fontWeight: FontWeight.bold,
                    color: colorScheme.onSurface,
                  ),
                ),
              ],
            ),
            const Divider(height: 24),
            Text(
              emergency.address,
              style: TextStyle(
                fontSize: 16,
                color: colorScheme.onSurface.withValues(alpha: 0.8),
                height: 1.5,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildInfoRow(
    BuildContext context,
    IconData icon,
    String label,
    String value,
  ) {
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;

    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Icon(icon, size: 20, color: colorScheme.primary.withValues(alpha: 0.7)),
        const SizedBox(width: 12),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                label,
                style: TextStyle(
                  fontSize: 12,
                  color: colorScheme.onSurface.withValues(alpha: 0.6),
                  fontWeight: FontWeight.w500,
                  letterSpacing: 0.5,
                ),
              ),
              const SizedBox(height: 4),
              Text(
                value,
                style: TextStyle(
                  fontSize: 14,
                  color: colorScheme.onSurface,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildCreateReportButton(BuildContext context, Emergency emergency) {
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;

    return FloatingActionButton.extended(
      onPressed: () {
        context.push('/emergency/${emergency.id}/report');
      },
      backgroundColor: colorScheme.primary,
      foregroundColor: colorScheme.onPrimary,
      icon: const Icon(Icons.assignment_add, size: 28),
      label: const Text(
        'Crear Reporte',
        style: TextStyle(
          fontSize: 18,
          fontWeight: FontWeight.bold,
          letterSpacing: 0.5,
        ),
      ),
      elevation: 6,
    );
  }
}

