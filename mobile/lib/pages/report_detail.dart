// Dart imports:
import 'dart:typed_data';

// Flutter imports:
import 'package:flutter/material.dart';

// Package imports:
import 'package:go_router/go_router.dart';

// Project imports:
import '../data/models/consumption_log_model.dart';
import '../data/models/emergency_model.dart';
import '../data/models/report_model.dart';
import '../data/api/report_api.dart';
import '../data/services/auth_service.dart';
import '../data/services/emergency_service.dart';
import '../data/services/report_service.dart';

class ReportDetailPage extends StatefulWidget {
  final String reportId;

  const ReportDetailPage({
    super.key,
    required this.reportId,
  });

  @override
  State<ReportDetailPage> createState() => _ReportDetailPageState();
}

class _ReportDetailPageState extends State<ReportDetailPage> {
  Report? _report;
  Emergency? _emergency;
  List<ConsumptionLog> _consumptionLogs = [];
  Uint8List? _signatureImageBytes;
  bool _isLoading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _loadReport();
  }

  Future<void> _loadReport() async {
    setState(() {
      _isLoading = true;
      _error = null;
      _signatureImageBytes = null;
    });

    try {
      final authService = AuthService();
      final reportService = ReportService();
      final emergencyService = EmergencyService();
      final id = int.parse(widget.reportId);

      // Get access token
      final token = await authService.getAccessToken();

      // Get report
      final report = await reportService.getReportById(id, token: token);

      Uint8List? signatureBytes;
      if (report.signatureImagePath != null &&
          report.signatureImagePath!.isNotEmpty) {
        try {
          signatureBytes = await ReportApi().getReportSignatureBytes(
            id,
            token: token,
          );
        } catch (e) {
          debugPrint('Error loading signature: $e');
        }
      }

      // Get emergency for this report
      Emergency? emergency;
      try {
        final emergencies = await emergencyService.getEmergenciesByReport(report.id ?? 0, token: token);
        if (emergencies.isNotEmpty) {
          emergency = emergencies.first;
        }
      } catch (e) {
        debugPrint('Error loading emergency: $e');
      }

      List<ConsumptionLog> consumptionLogs = [];
      try {
        consumptionLogs =
            await reportService.getConsumptionLogs(id, token: token);
      } catch (e) {
        debugPrint('Error loading consumption logs: $e');
      }

      if (mounted) {
        setState(() {
          _report = report;
          _emergency = emergency;
          _consumptionLogs = consumptionLogs;
          _signatureImageBytes = signatureBytes;
          _isLoading = false;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _error = 'Error al cargar el reporte: ${e.toString()}';
          _isLoading = false;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_isLoading) {
      return Scaffold(
        appBar: AppBar(
          title: const Text('Detalle del Reporte'),
        ),
        body: const Center(
          child: CircularProgressIndicator(),
        ),
      );
    }

    if (_error != null || _report == null) {
      return Scaffold(
        appBar: AppBar(
          title: const Text('Detalle del Reporte'),
        ),
        body: Center(
          child: Padding(
            padding: const EdgeInsets.all(32.0),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Icon(Icons.error_outline, size: 64, color: Colors.red[300]),
                const SizedBox(height: 16),
                Text(
                  'Error',
                  style: TextStyle(
                    fontSize: 20,
                    fontWeight: FontWeight.bold,
                    color: Colors.red[700],
                  ),
                ),
                const SizedBox(height: 8),
                Text(
                  _error ?? 'No se pudo cargar el reporte',
                  style: TextStyle(color: Colors.red[600]),
                  textAlign: TextAlign.center,
                ),
                const SizedBox(height: 24),
                ElevatedButton.icon(
                  onPressed: () {
                    context.pop();
                  },
                  icon: const Icon(Icons.arrow_back),
                  label: const Text('Volver'),
                ),
              ],
            ),
          ),
        ),
      );
    }

    return Scaffold(
      appBar: AppBar(
        title: const Text('Detalle del Reporte'),
      ),
      body: RefreshIndicator(
        onRefresh: _loadReport,
        child: SingleChildScrollView(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: const EdgeInsets.all(16.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              _buildReportNumberCard(_report!),
              if (_report!.insumosCompletionStatus != 'completed') ...[
                const SizedBox(height: 16),
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 16,
                    vertical: 12,
                  ),
                  decoration: BoxDecoration(
                    color: Colors.orange.shade50,
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: Colors.orange.shade300),
                  ),
                  child: Row(
                    children: [
                      Icon(Icons.warning_amber_rounded,
                          color: Colors.orange.shade700, size: 20),
                      const SizedBox(width: 10),
                      const Expanded(
                        child: Text(
                          'Los insumos utilizados en esta atención aún no fueron registrados.',
                          style: TextStyle(fontSize: 13),
                        ),
                      ),
                    ],
                  ),
                ),
              ],
              const SizedBox(height: 16),
              if (_emergency != null) ...[
                _buildEmergencyInfoCard(_emergency!),
                const SizedBox(height: 16),
              ],
              _buildGeneralInfoCard(_report!),
              const SizedBox(height: 16),
              _buildPatientHistoryCard(_report!),
              if (_report!.vitalSigns.isNotEmpty) ...[
                const SizedBox(height: 16),
                _buildVitalSignsCard(_report!),
              ],
              if (_report!.injuries.isNotEmpty) ...[
                const SizedBox(height: 16),
                _buildInjuriesCard(_report!),
              ],
              if (_report!.treatments.isNotEmpty) ...[
                const SizedBox(height: 16),
                _buildTreatmentsCard(_report!),
              ],
              if (_report!.glasgowScales.isNotEmpty) ...[
                const SizedBox(height: 16),
                _buildGlasgowCard(_report!),
              ],
              if (_report!.apgarScores.isNotEmpty) ...[
                const SizedBox(height: 16),
                _buildApgarCard(_report!),
              ],
              const SizedBox(height: 16),
              _buildTransferInfoCard(_report!),
              if (_report!.generalObservations != null && _report!.generalObservations!.isNotEmpty) ...[
                const SizedBox(height: 16),
                _buildObservationsCard(_report!),
              ],
              const SizedBox(height: 16),
              _buildConsumptionLogsCard(),
              if (_signatureImageBytes != null && _signatureImageBytes!.isNotEmpty) ...[
                const SizedBox(height: 16),
                _buildSignatureCard(),
              ],
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildConsumptionLogsCard() {
    final isCompleted = _report?.insumosCompletionStatus == 'completed';
    return Card(
      elevation: 2,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(Icons.medical_services_outlined,
                    color: Colors.teal[700]),
                const SizedBox(width: 8),
                const Expanded(
                  child: Text(
                    'Insumos utilizados',
                    style: TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
                Container(
                  padding: const EdgeInsets.symmetric(
                      horizontal: 8, vertical: 3),
                  decoration: BoxDecoration(
                    color: isCompleted
                        ? Colors.green.shade100
                        : Colors.orange.shade100,
                    borderRadius: BorderRadius.circular(20),
                  ),
                  child: Text(
                    isCompleted ? 'Completado' : 'Pendiente',
                    style: TextStyle(
                      fontSize: 11,
                      fontWeight: FontWeight.bold,
                      color: isCompleted
                          ? Colors.green.shade800
                          : Colors.orange.shade800,
                    ),
                  ),
                ),
              ],
            ),
            const Divider(height: 24),
            if (_consumptionLogs.isEmpty)
              Text(
                isCompleted
                    ? 'No se registraron insumos para esta atención.'
                    : 'El voluntario aún no completó el registro de insumos.',
                style: TextStyle(
                  fontSize: 14,
                  color: Colors.grey[600],
                  fontStyle: FontStyle.italic,
                ),
              )
            else
              ..._consumptionLogs.map((log) => Padding(
                    padding: const EdgeInsets.only(bottom: 10),
                    child: Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Icon(Icons.circle,
                            size: 8, color: Colors.grey),
                        const SizedBox(width: 10),
                        Expanded(
                          child: Column(
                            crossAxisAlignment:
                                CrossAxisAlignment.start,
                            children: [
                              Text(
                                log.instance?.item?.name ??
                                    'Instancia #${log.instanceFK}',
                                style: const TextStyle(
                                  fontWeight: FontWeight.w600,
                                  fontSize: 14,
                                ),
                              ),
                              Text(
                                'Serie: ${log.instance?.serialNumber ?? '—'} · Lote: ${log.instance?.lotNumber ?? '—'}',
                                style: TextStyle(
                                  fontSize: 12,
                                  color: Colors.grey[600],
                                ),
                              ),
                            ],
                          ),
                        ),
                        if (log.quantityConsumed != null)
                          Text(
                            '${log.quantityConsumed!.toStringAsFixed(log.quantityConsumed! == log.quantityConsumed!.roundToDouble() ? 0 : 2)} ${log.quantityUnit ?? 'u'}',
                            style: const TextStyle(
                              fontWeight: FontWeight.bold,
                              fontSize: 14,
                            ),
                          )
                        else
                          const Text(
                            '1 u',
                            style: TextStyle(
                              fontWeight: FontWeight.bold,
                              fontSize: 14,
                            ),
                          ),
                      ],
                    ),
                  )),
          ],
        ),
      ),
    );
  }

  Widget _buildSignatureCard() {
    return Card(
      elevation: 2,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(Icons.draw, color: Colors.deepPurple[700]),
                const SizedBox(width: 8),
                Flexible(
                  child:   const Text(
                    'Firma de validación',
                    style: TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
              ],
            ),
            const Divider(height: 24),
            Center(
              child: ClipRRect(
                borderRadius: BorderRadius.circular(8),
                child: Image.memory(
                  _signatureImageBytes!,
                  fit: BoxFit.contain,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildReportNumberCard(Report report) {
    return Card(
      elevation: 2,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: Colors.blue.withValues(alpha: 0.1),
                borderRadius: BorderRadius.circular(8),
              ),
              child: const Icon(
                Icons.description,
                color: Colors.blue,
                size: 32,
              ),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Número de Reporte',
                    style: TextStyle(
                      fontSize: 14,
                      color: Colors.grey[600],
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    report.reportNumber ?? 'Sin número',
                    style: const TextStyle(
                      fontSize: 20,
                      fontWeight: FontWeight.bold,
                      color: Colors.blue,
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildEmergencyInfoCard(Emergency emergency) {
    return Card(
      elevation: 2,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(Icons.emergency, color: Colors.red[700]),
                const SizedBox(width: 8),
                Flexible(
                  child:   const Text(
                    'Información de la Emergencia',
                    style: TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
              ],
            ),
            const Divider(height: 24),
            _buildInfoRow(
              'Paciente',
              '${emergency.patientName} ${emergency.patientLastname}',
              Icons.person,
            ),
            const SizedBox(height: 12),
            _buildInfoRow(
              'Dirección',
              emergency.address,
              Icons.location_on,
            ),
            const SizedBox(height: 12),
            _buildInfoRow(
              'Motivo de Llamada',
              emergency.callReason,
              Icons.phone,
            ),
            const SizedBox(height: 12),
            _buildInfoRow(
              'Fecha y Hora',
              _formatFullDate(emergency.dateTime),
              Icons.access_time,
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildGeneralInfoCard(Report report) {
    return Card(
      elevation: 2,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(Icons.info, color: Colors.blue[700]),
                const SizedBox(width: 8),
                Flexible(
                  child:   const Text(
                    'Información General',
                    style: TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
              ],
            ),
            const Divider(height: 24),
            if (report.generalImpression != null && report.generalImpression!.isNotEmpty) ...[
              _buildInfoRow(
                'Impresión General',
                report.generalImpression!,
                Icons.visibility,
              ),
              const SizedBox(height: 12),
            ],
            if (report.mainComplaint != null && report.mainComplaint!.isNotEmpty) ...[
              _buildInfoRow(
                'Queja Principal',
                report.mainComplaint!,
                Icons.warning,
              ),
            ],
          ],
        ),
      ),
    );
  }

  Widget _buildPatientHistoryCard(Report report) {
    return Card(
      elevation: 2,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(Icons.history, color: Colors.purple[700]),
                const SizedBox(width: 8),
                Flexible(
                  child:   const Text(
                    'Historia del Paciente',
                    style: TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
              ],
            ),
            const Divider(height: 24),
            if (report.allergies != null && report.allergies!.isNotEmpty) ...[
              _buildInfoRow(
                'Alergias',
                report.allergies!,
                Icons.warning_amber,
              ),
              const SizedBox(height: 12),
            ],
            if (report.pastHistory != null && report.pastHistory!.isNotEmpty) ...[
              _buildInfoRow(
                'Historial Médico',
                report.pastHistory!,
                Icons.medical_services,
              ),
              const SizedBox(height: 12),
            ],
            if (report.currentMedications != null && report.currentMedications!.isNotEmpty) ...[
              _buildInfoRow(
                'Medicamentos Actuales',
                report.currentMedications!,
                Icons.medication,
              ),
              const SizedBox(height: 12),
            ],
            if (report.lastIntake != null && report.lastIntake!.isNotEmpty) ...[
              _buildInfoRow(
                'Última Ingesta',
                report.lastIntake!,
                Icons.restaurant,
              ),
              const SizedBox(height: 12),
            ],
            if (report.priorEvents != null && report.priorEvents!.isNotEmpty) ...[
              _buildInfoRow(
                'Eventos Previos',
                report.priorEvents!,
                Icons.event_note,
              ),
            ],
          ],
        ),
      ),
    );
  }

  Widget _buildVitalSignsCard(Report report) {
    return Card(
      elevation: 2,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(Icons.favorite, color: Colors.red[700]),
                const SizedBox(width: 8),
                Flexible(
                  child:   const Text(
                    'Signos Vitales',
                    style: TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
              ],
            ),
            const Divider(height: 24),
            ...report.vitalSigns.asMap().entries.map((entry) {
              final index = entry.key;
              final vitalSign = entry.value;
              final items = <String>[];
              if (vitalSign.pulse != null) items.add('Pulso: ${vitalSign.pulse}');
              if (vitalSign.ventilation != null) items.add('Ventilación: ${vitalSign.ventilation}');
              if (vitalSign.temperature != null) items.add('Temp: ${vitalSign.temperature}°C');
              if (vitalSign.glucose != null) items.add('Glucosa: ${vitalSign.glucose}');
              if (vitalSign.avpuScale.isNotEmpty) items.add('AVPU: ${vitalSign.avpuScale}');
              return Padding(
                padding: EdgeInsets.only(bottom: index < report.vitalSigns.length - 1 ? 16 : 0),
                child: _buildVerticalInfoSection(
                  'Registro ${index + 1} - ${_formatDateTime(vitalSign.recordTime)}',
                  items,
                  Icons.monitor_heart,
                ),
              );
            }),
          ],
        ),
      ),
    );
  }

  Widget _buildInjuriesCard(Report report) {
    return Card(
      elevation: 2,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(Icons.healing, color: Colors.orange[700]),
                const SizedBox(width: 8),
                Flexible(
                  child:   const Text(
                    'Lesiones',
                    style: TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
              ],
            ),
            const Divider(height: 24),
            ...report.injuries.asMap().entries.map((entry) {
              final index = entry.key;
              final injury = entry.value;
              final items = <String>[];
              if (injury.injuryType.isNotEmpty) items.add('Tipo: ${injury.injuryType}');
              if (injury.location.isNotEmpty) items.add('Ubicación: ${injury.location}');
              if (injury.description.isNotEmpty) items.add('Descripción: ${injury.description}');
              return Padding(
                padding: EdgeInsets.only(bottom: index < report.injuries.length - 1 ? 16 : 0),
                child: _buildVerticalInfoSection(
                  'Lesión ${index + 1}',
                  items,
                  Icons.local_hospital,
                ),
              );
            }),
          ],
        ),
      ),
    );
  }

  Widget _buildTreatmentsCard(Report report) {
    return Card(
      elevation: 2,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(Icons.medical_services, color: Colors.green[700]),
                const SizedBox(width: 8),
                Flexible(
                  child:   const Text(
                    'Tratamientos Aplicados',
                    style: TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
              ],
            ),
            const Divider(height: 24),
            ...report.treatments.asMap().entries.map((entry) {
              final index = entry.key;
              final treatment = entry.value;
              final items = <String>[];
              if (treatment.treatmentType.isNotEmpty) items.add('Tipo: ${treatment.treatmentType}');
              if (treatment.details.isNotEmpty) items.add('Detalles: ${treatment.details}');
              return Padding(
                padding: EdgeInsets.only(bottom: index < report.treatments.length - 1 ? 16 : 0),
                child: _buildVerticalInfoSection(
                  'Tratamiento ${index + 1}',
                  items,
                  Icons.healing,
                ),
              );
            }),
          ],
        ),
      ),
    );
  }

  Widget _buildGlasgowCard(Report report) {
    return Card(
      elevation: 2,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(Icons.psychology, color: Colors.indigo[700]),
                const SizedBox(width: 8),
                Flexible(
                  child:   const Text(
                    'Escala de Glasgow',
                    style: TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
              ],
            ),
            const Divider(height: 24),
            ...report.glasgowScales.asMap().entries.map((entry) {
              final index = entry.key;
              final glasgow = entry.value;
              final items = <String>[];
              items.add('Ojos: ${glasgow.eyeOpening}');
              items.add('Verbal: ${glasgow.verbalResponse}');
              items.add('Motor: ${glasgow.motorResponse}');
              items.add('Total: ${glasgow.totalScore}');
              return Padding(
                padding: EdgeInsets.only(bottom: index < report.glasgowScales.length - 1 ? 16 : 0),
                child: _buildVerticalInfoSection(
                  'Registro ${index + 1} - ${_formatDateTime(glasgow.recordTime)}',
                  items,
                  Icons.assessment,
                ),
              );
            }),
          ],
        ),
      ),
    );
  }

  Widget _buildApgarCard(Report report) {
    return Card(
      elevation: 2,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(Icons.child_care, color: Colors.pink[700]),
                const SizedBox(width: 8),
                Flexible(
                  child:   const Text(
                    'Puntuación APGAR',
                    style: TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
              ],
            ),
            const Divider(height: 24),
            ...report.apgarScores.asMap().entries.map((entry) {
              final index = entry.key;
              final apgar = entry.value;
              final items = <String>[];
              if (apgar.scoreMinute != null) items.add('Minuto: ${apgar.scoreMinute}');
              items.add('Apariencia: ${apgar.appearance}');
              items.add('Pulso: ${apgar.pulse}');
              items.add('Mueca: ${apgar.grimace}');
              items.add('Actividad: ${apgar.activity}');
              items.add('Respiración: ${apgar.respiration}');
              items.add('Total: ${apgar.totalScore}');
              return Padding(
                padding: EdgeInsets.only(bottom: index < report.apgarScores.length - 1 ? 16 : 0),
                child: _buildVerticalInfoSection(
                  'Registro ${index + 1}',
                  items,
                  Icons.baby_changing_station,
                ),
              );
            }),
          ],
        ),
      ),
    );
  }

  Widget _buildTransferInfoCard(Report report) {
    return Card(
      elevation: 2,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(Icons.local_hospital, color: Colors.teal[700]),
                const SizedBox(width: 8),
                Flexible(
                  child:   const Text(
                    'Información de Transferencia',
                    style: TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
              ],
            ),
            const Divider(height: 24),
            _buildInfoRow(
              'Transferencia Realizada',
              report.transferMade == true ? 'Sí' : 'No',
              Icons.transfer_within_a_station,
            ),
            if (report.transferMade == true && report.transferDestination != null && report.transferDestination!.isNotEmpty) ...[
              const SizedBox(height: 12),
              _buildInfoRow(
                'Destino',
                report.transferDestination!,
                Icons.location_city,
              ),
            ],
            if (report.ambulancePresent != null && report.ambulancePresent!.isNotEmpty) ...[
              const SizedBox(height: 12),
              _buildInfoRow(
                'Ambulancia Presente',
                report.ambulancePresent!,
                Icons.airport_shuttle,
              ),
            ],
            if (report.refusalOfCare == true) ...[
              const SizedBox(height: 12),
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: Colors.orange[100],
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Row(
                  children: [
                    Icon(Icons.warning, color: Colors.orange[700]),
                    const SizedBox(width: 8),
                    const Expanded(
                      child: Text(
                        'Paciente rechazó atención',
                        style: TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.w600,
                          color: Colors.orange,
                        ),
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

  Widget _buildObservationsCard(Report report) {
    return Card(
      elevation: 2,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(Icons.note, color: Colors.grey[700]),
                const SizedBox(width: 8),
                Flexible(
                  child:   const Text(
                    'Observaciones Generales',
                    style: TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
              ],
            ),
            const Divider(height: 24),
            Text(
              report.generalObservations!,
              style: const TextStyle(
                fontSize: 16,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildInfoRow(String label, String value, IconData icon) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Icon(icon, size: 20, color: Colors.grey[600]),
        const SizedBox(width: 8),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                label,
                style: TextStyle(
                  fontSize: 12,
                  color: Colors.grey[600],
                ),
              ),
              const SizedBox(height: 4),
              Text(
                value,
                style: const TextStyle(
                  fontSize: 16,
                  fontWeight: FontWeight.w500,
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildVerticalInfoSection(String label, List<String> items, IconData icon) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Icon(icon, size: 20, color: Colors.grey[600]),
        const SizedBox(width: 8),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                label,
                style: TextStyle(
                  fontSize: 12,
                  color: Colors.grey[600],
                ),
              ),
              const SizedBox(height: 6),
              if (items.isEmpty)
                Text(
                  'Sin datos',
                  style: TextStyle(
                    fontSize: 14,
                    color: Colors.grey[500],
                    fontStyle: FontStyle.italic,
                  ),
                )
              else
                ...items.map((item) => Padding(
                      padding: const EdgeInsets.only(bottom: 4),
                      child: Text(
                        item,
                        style: const TextStyle(
                          fontSize: 14,
                          fontWeight: FontWeight.w500,
                        ),
                      ),
                    )),
            ],
          ),
        ),
      ],
    );
  }

  String _formatFullDate(DateTime date) {
    return '${date.day}/${date.month}/${date.year} ${date.hour.toString().padLeft(2, '0')}:${date.minute.toString().padLeft(2, '0')}';
  }

  String _formatDateTime(DateTime dateTime) {
    return '${dateTime.hour.toString().padLeft(2, '0')}:${dateTime.minute.toString().padLeft(2, '0')}';
  }
}

