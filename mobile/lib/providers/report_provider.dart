// Flutter imports:
import 'package:flutter/material.dart';

// Project imports:
import 'package:mobile/data/models/report/apgar_model.dart';
import 'package:mobile/data/models/report/glasgow_model.dart';
import 'package:mobile/data/models/report/injury_model.dart';
import 'package:mobile/data/models/report/treatment_model.dart';
import 'package:mobile/data/models/report/vital_sign_model.dart';
import 'package:mobile/data/models/report_model.dart';
import 'package:mobile/data/services/report_service.dart';

class ReportProvider extends ChangeNotifier {
  final ReportService _reportService = ReportService();
  Report _reportData = Report();
  int _currentStep = 0;
  String? _token;
  int? _emergencyId;

  Report get reportData => _reportData;
  int get currentStep => _currentStep;

  // Total de pasos en el proceso
  int get totalSteps => 10;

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

  void addInjury(Injury injury) {
    _reportData.injuries.add(injury);
    notifyListeners();
  }

  void addTreatment(Treatment treatment) {
    _reportData.treatments.add(treatment);
    notifyListeners();
  }

  void addGlasgowScale(Glasgow glasgow) {
    _reportData.glasgowScales.add(glasgow);
    notifyListeners();
  }

  void addApgarScore(Apgar apgar) {
    _reportData.apgarScores.add(apgar);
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
    notifyListeners();
  }

  Future<bool> submitReport() async {
    try {
      // Validate that emergencyId is set
      if (_emergencyId == null) {
        debugPrint('Error: Emergency ID is required to submit report');
        throw Exception('Emergency ID is required');
      }

      // Generate report number if not exists
      if (_reportData.reportNumber == null || _reportData.reportNumber!.isEmpty) {
        _reportData.reportNumber = _generateReportNumber();
      }
      
      // Create report via API and link to emergency
      await _reportService.createReport(
        _reportData, 
        token: _token,
        emergencyId: _emergencyId!,
      );
      
      // Reset the report after successful submission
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
