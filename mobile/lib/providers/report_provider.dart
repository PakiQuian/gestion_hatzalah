// Flutter imports:
import 'package:flutter/material.dart';

// Package imports:
import 'package:signature/signature.dart';

// Project imports:
import 'package:mobile/data/models/report/apgar_model.dart';
import 'package:mobile/data/models/report/glasgow_model.dart';
import 'package:mobile/data/models/report/injury_model.dart';
import 'package:mobile/data/models/report/treatment_model.dart';
import 'package:mobile/data/models/report/vital_sign_model.dart';
import 'package:mobile/data/models/report_model.dart';
import 'package:mobile/data/services/report_service.dart';

class ReportProvider extends ChangeNotifier {
  ReportProvider() {
    signatureController = SignatureController(
      penStrokeWidth: 3,
      penColor: Colors.deepPurple,
      exportBackgroundColor: Colors.white,
    );
  }

  final ReportService _reportService = ReportService();
  Report _reportData = Report();
  int _currentStep = 0;
  String? _token;
  int? _emergencyId;

  late final SignatureController signatureController;

  Report get reportData => _reportData;
  int get currentStep => _currentStep;

  // Total de pasos en el proceso (incluye firma al final)
  int get totalSteps => 11;

  void clearSignatureCanvas() {
    signatureController.clear();
    notifyListeners();
  }

  @override
  void dispose() {
    signatureController.dispose();
    super.dispose();
  }

  // Set token for API calls
  void setToken(String? token) {
    _token = token;
  }

  // Set emergency ID for linking the report (mandatory)
  void setEmergencyId(int emergencyId) {
    _emergencyId = emergencyId;
  }

  void setCurrentStep(int step) {
    _currentStep = step;
    notifyListeners();
  }

  void nextStep() {
    if (_currentStep < totalSteps - 1) {
      _currentStep++;
      notifyListeners();
    }
  }

  void previousStep() {
    if (_currentStep > 0) {
      _currentStep--;
      notifyListeners();
    }
  }

  void updateGeneralInfo({String? impression, String? complaint}) {
    if (impression != null) _reportData.generalImpression = impression;
    if (complaint != null) _reportData.mainComplaint = complaint;
    notifyListeners();
  }

  void updatePatientHistory({
    String? allergies,
    String? pastHistory,
    String? currentMedications,
    String? lastIntake,
    String? priorEvents,
  }) {
    if (allergies != null) _reportData.allergies = allergies;
    if (pastHistory != null) _reportData.pastHistory = pastHistory;
    if (currentMedications != null) {
      _reportData.currentMedications = currentMedications;
    }
    if (lastIntake != null) _reportData.lastIntake = lastIntake;
    if (priorEvents != null) _reportData.priorEvents = priorEvents;
    notifyListeners();
  }

  void addVitalSign(VitalSign vitalSign) {
    _reportData.vitalSigns.add(vitalSign);
    notifyListeners();
  }

  void updateVitalSign(int index, VitalSign vitalSign) {
    if (index < 0 || index >= _reportData.vitalSigns.length) return;
    _reportData.vitalSigns[index] = vitalSign;
    notifyListeners();
  }

  void removeVitalSign(int index) {
    if (index < 0 || index >= _reportData.vitalSigns.length) return;
    _reportData.vitalSigns.removeAt(index);
    notifyListeners();
  }

  void addInjury(Injury injury) {
    _reportData.injuries.add(injury);
    notifyListeners();
  }

  void updateInjury(int index, Injury injury) {
    if (index < 0 || index >= _reportData.injuries.length) return;
    _reportData.injuries[index] = injury;
    notifyListeners();
  }

  void removeInjury(int index) {
    if (index < 0 || index >= _reportData.injuries.length) return;
    _reportData.injuries.removeAt(index);
    notifyListeners();
  }

  void addTreatment(Treatment treatment) {
    _reportData.treatments.add(treatment);
    notifyListeners();
  }

  void updateTreatment(int index, Treatment treatment) {
    if (index < 0 || index >= _reportData.treatments.length) return;
    _reportData.treatments[index] = treatment;
    notifyListeners();
  }

  void removeTreatment(int index) {
    if (index < 0 || index >= _reportData.treatments.length) return;
    _reportData.treatments.removeAt(index);
    notifyListeners();
  }

  void addGlasgowScale(Glasgow glasgow) {
    _reportData.glasgowScales.add(glasgow);
    notifyListeners();
  }

  void updateGlasgowScale(int index, Glasgow glasgow) {
    if (index < 0 || index >= _reportData.glasgowScales.length) return;
    _reportData.glasgowScales[index] = glasgow;
    notifyListeners();
  }

  void removeGlasgowScale(int index) {
    if (index < 0 || index >= _reportData.glasgowScales.length) return;
    _reportData.glasgowScales.removeAt(index);
    notifyListeners();
  }

  void addApgarScore(Apgar apgar) {
    _reportData.apgarScores.add(apgar);
    notifyListeners();
  }

  void updateApgarScore(int index, Apgar apgar) {
    if (index < 0 || index >= _reportData.apgarScores.length) return;
    _reportData.apgarScores[index] = apgar;
    notifyListeners();
  }

  void removeApgarScore(int index) {
    if (index < 0 || index >= _reportData.apgarScores.length) return;
    _reportData.apgarScores.removeAt(index);
    notifyListeners();
  }

  void updateTransferInfo({
    bool? transferMade,
    String? transferDestination,
    String? ambulancePresent,
  }) {
    if (transferMade != null) _reportData.transferMade = transferMade;
    if (transferDestination != null) {
      _reportData.transferDestination = transferDestination;
    }
    if (ambulancePresent != null) {
      _reportData.ambulancePresent = ambulancePresent;
    }
    notifyListeners();
  }

  void updateRefusalOfCare(bool refusal) {
    _reportData.refusalOfCare = refusal;
    notifyListeners();
  }

  void updateGeneralObservations(String observations) {
    _reportData.generalObservations = observations;
    notifyListeners();
  }

  void resetReport() {
    _reportData = Report();
    _currentStep = 0;
    signatureController.clear();
    notifyListeners();
  }

  Future<bool> submitReport() async {
    try {
      // Validate that emergencyId is set
      if (_emergencyId == null) {
        debugPrint('Error: Emergency ID is required to submit report');
        throw Exception('Emergency ID is required');
      }

      if (signatureController.isEmpty) {
        debugPrint('Error: Patient/family signature is required');
        throw Exception('La firma del paciente o familiar es obligatoria');
      }

      // Generate report number if not exists
      if (_reportData.reportNumber == null || _reportData.reportNumber!.isEmpty) {
        _reportData.reportNumber = _generateReportNumber();
      }

      final created = await _reportService.createReport(
        _reportData,
        token: _token,
        emergencyId: _emergencyId!,
      );

      final reportId = created.id;
      if (reportId == null) {
        throw Exception('El servidor no devolvió el id del reporte');
      }

      final png = await signatureController.toPngBytes();
      if (png != null && png.isNotEmpty) {
        await _reportService.uploadReportSignature(
          reportId,
          png,
          token: _token,
        );
      }

      resetReport();

      return true;
    } catch (e) {
      debugPrint('Error submitting report: $e');
      return false;
    }
  }

  /// Generate a unique report number
  String _generateReportNumber() {
    final now = DateTime.now();
    final timestamp = now.millisecondsSinceEpoch;
    return 'RPT-${now.year}${now.month.toString().padLeft(2, '0')}${now.day.toString().padLeft(2, '0')}-$timestamp';
  }
}
